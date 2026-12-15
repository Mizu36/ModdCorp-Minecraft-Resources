console.info("[MODDCORP] npcDuel.js loaded")

// Prototype arena: configured teams use the existing level-50 gauntlet teams.
const NPC_DUEL_KEY = "moddcorp_npc_duel"
const NPC_DUEL_MUSIC = "moddcorp:npc_duel_player_battle"
const NPC_DUEL_MUSIC_LENGTH_MS = 984700
const NPC_DUEL_ROSTER = {
    shino:    { npc: "gym_leader_bug_shino", model: "humanoid", type: "bug", encounter: "bug_leader_gauntlet" },
    ashley:   { npc: "gym_leader_ground_ashley", model: "humanoid_slim", type: "ground", encounter: "ground_leader_gauntlet" },
    kamiya:   { npc: "gym_leader_water_kamiya", model: "humanoid_slim", type: "water", encounter: "water_leader_gauntlet" },
    kinoko:   { npc: "gym_leader_poison_kinoko", model: "humanoid_slim", type: "poison", encounter: "poison_leader_gauntlet" },
    tim:      { npc: "gym_leader_fire_tim", model: "humanoid", type: "fire", encounter: "fire_leader_gauntlet" },
    voltaire: { npc: "gym_leader_electric_voltaire", model: "humanoid", type: "electric", encounter: "electric_leader_gauntlet" },
    glacia:   { npc: "gym_leader_ice_glacia", model: "humanoid_slim", type: "ice", encounter: "ice_leader_gauntlet" },
    maddie:   { npc: "gym_leader_normal_maddie", model: "humanoid_slim", type: "normal", encounter: "normal_leader_gauntlet" },
    chigusa:  { npc: "elite_four_grass_chigusa", model: "humanoid_slim", type: "grass", encounter: "e4_grass_gauntlet" },
    acerola:  { npc: "elite_four_ghost_acerola", model: "humanoid_slim", type: "ghost", encounter: "e4_ghost_gauntlet" },
    silas:    { npc: "elite_four_steel_silas", model: "humanoid", type: "steel", encounter: "e4_steel_gauntlet" },
    ragnar:   { npc: "elite_four_dragon_ragnar", model: "humanoid", type: "dragon", encounter: "e4_dragon_gauntlet" },
    mizu:     { npc: "champion_mizu", model: "humanoid_slim", type: null, encounter: "champion_gauntlet" }
}
const NpcDuelUUID = Java.loadClass("java.util.UUID")
const NpcDuelResource = Java.loadClass("net.minecraft.resources.ResourceLocation")
const NpcDuelRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
const NpcDuelSuccess = Java.loadClass("com.cobblemon.mod.common.battles.SuccessfulBattleStart")
let npcDuelBattle = null
let npcDuelStarting = null
let npcDuelTick = 0
let npcDuelMusic = null

function npcDuelRead(server) {
    let data = server.persistentData
    return data.contains(NPC_DUEL_KEY) ? JSON.parse(String(data.getString(NPC_DUEL_KEY))) : { spots: [null, null], active: null }
}

function npcDuelSave(server, state) {
    server.persistentData.putString(NPC_DUEL_KEY, JSON.stringify(state))
}

function npcDuelLoaded(server, spot) {
    return Number(server.runCommandSilent(`execute in ${spot.dimension} if loaded ${Math.floor(spot.x)} ${Math.floor(spot.y)} ${Math.floor(spot.z)}`)) > 0
}

function npcDuelEntity(server, spot, id) {
    let level = server.getLevel(new NpcDuelResource(spot.dimension))
    return level ? level.getEntity(NpcDuelUUID.fromString(id)) : null
}

function npcDuelStopMusic(server) {
    server.runCommandSilent(`stopsound @a record ${NPC_DUEL_MUSIC}`)
    npcDuelMusic = null
}

function npcDuelUpdateMusic(server) {
    if (!npcDuelMusic) return
    let music = npcDuelMusic
    let now = Date.now()
    let online = {}
    server.getPlayerList().getPlayers().forEach(player => {
        let id = String(player.getUuid())
        online[id] = true
        let point = music.point
        if (String(player.level.dimension) !== point.dimension) return
        let dx = Number(player.x) - point.x, dy = Number(player.y) - point.y, dz = Number(player.z) - point.z
        if (dx * dx + dy * dy + dz * dz > 256) return
        if (music.listeners[id] && now - music.listeners[id] < NPC_DUEL_MUSIC_LENGTH_MS) return
        let result = server.runCommandSilent(`execute in ${point.dimension} run playsound ${NPC_DUEL_MUSIC} record ${player.username} ${point.x} ${point.y} ${point.z} 1 1`)
        music.listeners[id] = now
        if (Number(result) < 1) console.warn("[NPC DUEL] Could not play arena music for " + player.username)
    })
    Object.keys(music.listeners).forEach(id => {
        if (!online[id]) delete music.listeners[id]
    })
}

function npcDuelCleanup(server, state) {
    if (!state.active) return true
    npcDuelStopMusic(server)
    let remaining = []
    state.active.entities.forEach(entry => {
        let entity = npcDuelEntity(server, entry.spot, entry.uuid)
        if (entity) entity.discard()
        else if (!npcDuelLoaded(server, entry.spot)) remaining.push(entry)
    })
    if (remaining.length) state.active.entities = remaining
    else state.active = null
    npcDuelSave(server, state)
    return !remaining.length
}

function npcDuelName(info) {
    let encounter = global.leagueConfig && global.leagueConfig[info.encounter]
    if (!encounter || !encounter.trainerId) throw new Error("Missing league encounter " + info.encounter)
    return encounter.displayName || info.npc
}

function npcDuelTrainer(info, mode) {
    let encounter = global.leagueConfig && global.leagueConfig[info.encounter]
    if (!encounter || !encounter.trainerId) throw new Error("Missing league encounter " + info.encounter)
    if (mode === "existing") {
        let registry = Java.loadClass("com.selfdot.cobblemontrainers.CobblemonTrainers").INSTANCE.getTrainerRegistry()
        let trainer = registry.getTrainer(encounter.trainerId)
        if (!trainer || trainer.getTeamSize() < 1) throw new Error("Missing or empty trainer " + encounter.trainerId)
        return trainer
    }
    let team = global.generateRandomTeam("hard", null, null, null, 6, info.type ? { type: info.type } : null)
    if (!team || team.length !== 6) throw new Error("Could not generate six Pokémon for " + info.npc)
    global.prepareRandomBattleTeam(team, "hard")
    return global.buildRandomBattleTrainer(team, "hard", npcDuelName(info))
}

function npcDuelImport(server, spot, preset, id) {
    let command = `execute in ${spot.dimension} run easy_npc preset import custom ${preset} ${spot.x} ${spot.y} ${spot.z} ${id}`
    if (Number(server.runCommandSilent(command)) < 1) throw new Error("Preset import failed: " + preset)
}

function npcDuelSpawn(server, spot, info, slot, id) {
    npcDuelImport(server, spot, `easy_npc:preset/humanoid/npc_battle_dummy_${slot}.npc.nbt`, id)
    npcDuelImport(server, spot, `easy_npc:preset/${info.model}/${info.npc}.npc.nbt`, id)
    let entity = npcDuelEntity(server, spot, id)
    if (!entity || String(entity.type) !== "easy_npc:" + info.model) throw new Error("Could not find imported NPC " + id)
    let objective = Java.loadClass("de.markusbordihn.easynpc.data.objective.ObjectiveType")
    ;[objective.MOVE_BACK_TO_HOME, objective.LOOK_RANDOM_AROUND, objective.LOOK_AT_RESET].forEach(type => {
        if (entity["hasObjective(de.markusbordihn.easynpc.data.objective.ObjectiveType)"](type) &&
            !entity["removeCustomObjective(de.markusbordihn.easynpc.data.objective.ObjectiveType)"](type)) {
            throw new Error("Could not remove NPC objective " + type)
        }
    })
    return entity
}

function npcDuelFace(server, state) {
    let a = state.active.entities[0]
    let b = state.active.entities[1]
    if (!a || !b) return
    ;[[a, b], [b, a]].forEach(pair => {
        let from = pair[0]
        let to = pair[1]
        let result = server.runCommandSilent(`execute in ${from.spot.dimension} as ${from.uuid} at @s run tp @s ~ ~ ~ facing entity ${to.uuid} eyes`)
        if (Number(result) < 1) throw new Error("Could not face NPC " + from.uuid + " toward " + to.uuid)
    })
}

function npcDuelActor(battle, id) {
    return battle["getActor(java.util.UUID)"](NpcDuelUUID.fromString(id))
}

function npcDuelCreateActor(server, Actor, name, entity, id, team, ai) {
    let actor
    let queued = false
    actor = new JavaAdapter(Actor, {
        onChoiceRequested: () => {
            if (queued) return
            queued = true
            // Both actors must enter the choice state before either submits its response.
            server.scheduleInTicks(1, () => {
                queued = false
                let battle
                try {
                    battle = actor.getBattle()
                    if (battle.getEnded() || !NpcDuelRegistry.getBattle(battle.getBattleId()) ||
                        !actor.getMustChoose() || !actor.getRequest()) return
                    actor.super$onChoiceRequested()
                } catch (error) {
                    console.error("[NPC DUEL] AI could not choose an action; stopping battle: " + error)
                    if (battle && !battle.getEnded()) battle.stop()
                    let state = npcDuelRead(server)
                    let requester = state.active && server.getPlayerList().getPlayer(NpcDuelUUID.fromString(state.active.requester))
                    if (requester) requester.tell("§cNPC battle stopped because an AI action failed. Check the server log.")
                }
            })
        }
    }, name, entity, id, team, ai)
    return actor
}

// Capture the battle before Showdown starts, then position its slots after they are created.
global.captureNpcDuelBattle = battle => {
    if (npcDuelStarting && npcDuelActor(battle, npcDuelStarting.ids[0]) &&
        npcDuelActor(battle, npcDuelStarting.ids[1])) npcDuelStarting.battle = battle
}

global.configureNpcDuelBattle = battle => {
    let pending = npcDuelStarting
    if (!pending || !pending.battle || String(pending.battle.getBattleId()) !== String(battle.getBattleId())) return
    try {
        let Pair = Java.loadClass("kotlin.Pair")
        let Vec3 = Java.loadClass("net.minecraft.world.phys.Vec3")
        for (let i = 0; i < 2; i++) {
            let actor = npcDuelActor(battle, pending.ids[i])
            if (!actor || actor.getActivePokemon().size() !== 1) throw new Error("Missing NPC battle slot " + (i + 1))
            let point = pending.positions[i]
            actor.getActivePokemon().get(0).setPosition(new Pair(pending.level, new Vec3(point.x, point.y, point.z)))
        }
        pending.positioned = true
    } catch (error) {
        pending.error = String(error)
        console.error("[NPC DUEL] Could not position battle: " + error)
    }
}

global.finishNpcDuel = event => {
    if (!npcDuelBattle || String(npcDuelBattle.getBattleId()) !== String(event.battle.getBattleId())) return false
    let server = Utils.server
    npcDuelStopMusic(server)
    let state = npcDuelRead(server)
    let winners = []
    event.winners.forEach(actor => winners.push(String(actor.getName().getString())))
    console.info("[NPC DUEL] Winner: " + (winners.length ? winners.join(", ") : "none"))
    if (state.active) {
        state.active.result = winners.length ? winners.join(", ") : "draw"
        npcDuelSave(server, state)
        let player = server.getPlayerList().getPlayer(NpcDuelUUID.fromString(state.active.requester))
        if (player) player.tell("§6NPC battle result: " + state.active.result)
    }
    server.scheduleInTicks(20, () => {
        let current = npcDuelRead(server)
        if (!current.active || !state.active || current.active.entities[0].uuid !== state.active.entities[0].uuid) return
        if (npcDuelBattle && String(npcDuelBattle.getBattleId()) === String(event.battle.getBattleId())) npcDuelBattle = null
        npcDuelCleanup(server, current)
    })
    return true
}

global.isNpcDuelEntity = (server, entity) => {
    let active = npcDuelRead(server).active
    return !!active && active.entities.some(entry => entry.uuid === String(entity.getUuid()))
}

function npcDuelStart(server, player, first, second, mode) {
    let state = npcDuelRead(server)
    if (state.active || npcDuelBattle) throw new Error("An NPC battle or cleanup is already in progress.")
    let a = NPC_DUEL_ROSTER[first], b = NPC_DUEL_ROSTER[second]
    if (!a || !b) throw new Error("Unknown trainer. Valid names: " + Object.keys(NPC_DUEL_ROSTER).join(", "))
    if (mode !== "existing" && mode !== "random") throw new Error("Team mode must be existing or random.")
    let s = state.spots
    if (!s || !s[0] || !s[1]) throw new Error("Set both arena spots first.")
    if (s[0].dimension !== s[1].dimension) throw new Error("Arena spots must be in the same dimension.")
    let dx = s[1].x - s[0].x, dz = s[1].z - s[0].z
    let distance = Math.sqrt(dx * dx + dz * dz)
    if (distance < 3 || Math.abs(s[0].y - s[1].y) > 0.1) throw new Error("Arena spots must be at least three blocks apart on the same level.")
    let midpoint = { x: (s[0].x + s[1].x) / 2, y: (s[0].y + s[1].y) / 2, z: (s[0].z + s[1].z) / 2, dimension: s[0].dimension }
    if (!npcDuelLoaded(server, s[0]) || !npcDuelLoaded(server, s[1]) || !npcDuelLoaded(server, midpoint)) throw new Error("Load both arena spots and the midpoint before starting.")
    let level = server.getLevel(new NpcDuelResource(s[0].dimension))
    if (!level) throw new Error("Arena dimension is unavailable.")
    let trainers = [npcDuelTrainer(a, mode), npcDuelTrainer(b, mode)]
    let ids = [String(NpcDuelUUID.randomUUID()), String(NpcDuelUUID.randomUUID())]
    state.active = { requester: String(player.getUuid()), entities: [{ uuid: ids[0], spot: s[0] }, { uuid: ids[1], spot: s[1] }] }
    npcDuelSave(server, state)
    try {
        let entities = [npcDuelSpawn(server, s[0], a, 1, ids[0]), npcDuelSpawn(server, s[1], b, 2, ids[1])]
        npcDuelFace(server, state)
        let Actor = Java.loadClass("com.selfdot.cobblemontrainers.trainer.EntityBackerTrainerBattleActor")
        let AI = Java.loadClass("com.selfdot.cobblemontrainers.ai.ScoreBattleAI")
        let Side = Java.loadClass("com.cobblemon.mod.common.battles.BattleSide")
        let actors = trainers.map((trainer, i) => npcDuelCreateActor(server, Actor, npcDuelName(i === 0 ? a : b), entities[i], NpcDuelUUID.fromString(ids[i]), trainer.rollBattleTeam(), new AI(trainer.getAiLevel())))
        if (mode === "existing") {
            global.applyTrainerNicknames([actors[0]], global.leagueConfig[a.encounter].trainerId)
            global.applyTrainerNicknames([actors[1]], global.leagueConfig[b.encounter].trainerId)
        }
        let sides = actors.map(actor => new Side(actor))
        let offset = Math.min(1, distance / 4)
        npcDuelStarting = { ids: ids, level: level, positions: [
            { x: midpoint.x - dx / distance * offset, y: midpoint.y, z: midpoint.z - dz / distance * offset },
            { x: midpoint.x + dx / distance * offset, y: midpoint.y, z: midpoint.z + dz / distance * offset }
        ] }
        let format = Java.loadClass("com.cobblemon.mod.common.battles.BattleFormat").Companion.getGEN_9_SINGLES()
        let result = NpcDuelRegistry.startBattle(format, sides[0], sides[1], false)
        if (!(result instanceof NpcDuelSuccess)) throw new Error("Battle rejected: " + result.getErrors())
        npcDuelBattle = result.getBattle()
        if (npcDuelStarting.error || !npcDuelStarting.positioned || !npcDuelStarting.battle || String(npcDuelStarting.battle.getBattleId()) !== String(npcDuelBattle.getBattleId())) {
            throw new Error(npcDuelStarting.error || "Battle positioning callback did not run.")
        }
        npcDuelMusic = { point: midpoint, listeners: {} }
        npcDuelUpdateMusic(server)
        player.tell("§6NPC battle started: " + npcDuelName(a) + " vs " + npcDuelName(b) + ".")
    } catch (error) {
        let battle = npcDuelBattle || (npcDuelStarting && npcDuelStarting.battle)
        if (battle && NpcDuelRegistry.getBattle(battle.getBattleId())) battle.stop()
        npcDuelBattle = null
        npcDuelCleanup(server, state)
        throw error
    } finally {
        npcDuelStarting = null
    }
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event
    event.register(Commands.literal("moddcorpnpcbattle")
        .then(Commands.literal("setspot").requires(src => src.hasPermission(2))
            .then(Commands.argument("slot", Arguments.INTEGER.create(event)).executes(ctx => {
                let player = ctx.source.player
                if (!player) return 0
                let slot = Number(Arguments.INTEGER.getResult(ctx, "slot"))
                let state = npcDuelRead(ctx.source.server)
                if (state.active || slot < 1 || slot > 2) {
                    player.tell("§cChoose slot 1 or 2 when no NPC battle or cleanup is active.")
                    return 0
                }
                state.spots[slot - 1] = { dimension: String(player.level.dimension), x: Number(player.x), y: Number(player.y), z: Number(player.z) }
                npcDuelSave(ctx.source.server, state)
                player.tell("§aNPC battle spot " + slot + " saved.")
                return 1
            })))
        .then(Commands.literal("start").requires(src => src.hasPermission(2))
            .then(Commands.argument("first", Arguments.STRING.create(event))
                .then(Commands.argument("second", Arguments.STRING.create(event))
                    .then(Commands.argument("teams", Arguments.STRING.create(event)).executes(ctx => {
                        let player = ctx.source.player
                        if (!player) return 0
                        try {
                            npcDuelStart(ctx.source.server, player, String(Arguments.STRING.getResult(ctx, "first")).toLowerCase(), String(Arguments.STRING.getResult(ctx, "second")).toLowerCase(), String(Arguments.STRING.getResult(ctx, "teams")).toLowerCase())
                            return 1
                        } catch (error) {
                            console.error("[NPC DUEL] Could not start battle: " + error)
                            player.tell("§cNPC battle failed: " + error)
                            return 0
                        }
                    })))))
        .then(Commands.literal("stop").requires(src => src.hasPermission(2)).executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            if (npcDuelBattle) npcDuelBattle.stop()
            npcDuelBattle = null
            let cleaned = npcDuelCleanup(ctx.source.server, npcDuelRead(ctx.source.server))
            player.tell(cleaned ? "§aNPC battle stopped and arena cleared." : "§eLoad both arena chunks to finish cleanup.")
            return 1
        }))
        .then(Commands.literal("spectate").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            if (!npcDuelBattle || npcDuelBattle.getEnded()) {
                player.tell("§cThere is no active NPC battle.")
                return 0
            }
            if (!Java.loadClass("com.cobblemon.mod.common.Cobblemon").INSTANCE.getConfig().getAllowSpectating()) {
                player.tell("§cSpectating is disabled in the server's Cobblemon configuration.")
                return 0
            }
            if (NpcDuelRegistry.getBattleByParticipatingPlayerId(player.getUuid())) {
                player.tell("§cYou cannot spectate while participating in a battle.")
                return 0
            }
            let spectators = npcDuelBattle.getSpectators()
            if (spectators.contains(player.getUuid())) return 1
            let initialized = false
            try {
                let Initialize = Java.loadClass("com.cobblemon.mod.common.net.messages.client.battle.BattleInitializePacket")
                let Message = Java.loadClass("com.cobblemon.mod.common.net.messages.client.battle.BattleMessagePacket")
                let network = Java.loadClass("com.cobblemon.mod.common.CobblemonNetwork").INSTANCE
                let initializePacket = new Initialize(npcDuelBattle, null)
                let MessageFromList = Message["(java.util.List)"]
                let messagePacket = new MessageFromList(npcDuelBattle.getChatLog())
                spectators.add(player.getUuid())
                initialized = true
                network.sendPacket(player, initializePacket)
                network.sendPacket(player, messagePacket)
                return 1
            } catch (error) {
                spectators.remove(player.getUuid())
                console.error("[NPC DUEL] Could not start spectating: " + error)
                if (initialized) {
                    try {
                        let End = Java.loadClass("com.cobblemon.mod.common.net.messages.client.battle.BattleEndPacket")
                        Java.loadClass("com.cobblemon.mod.common.CobblemonNetwork").INSTANCE.sendPacket(player, new End())
                    } catch (rollbackError) {
                        console.error("[NPC DUEL] Could not close the spectator interface: " + rollbackError)
                    }
                }
                player.tell("§cCould not spectate the NPC battle. Check the server log.")
                return 0
            }
        })))
})

ServerEvents.tick(event => {
    npcDuelTick++
    if (npcDuelTick % 20 === 0 && npcDuelBattle) {
        if (npcDuelBattle.getEnded() || !NpcDuelRegistry.getBattle(npcDuelBattle.getBattleId())) {
            if (npcDuelMusic) npcDuelStopMusic(event.server)
        } else npcDuelUpdateMusic(event.server)
    }
    if (npcDuelTick % 80 !== 0) return
    let server = event.server
    let state = npcDuelRead(server)
    if (!state.active) return
    if (npcDuelBattle && !npcDuelBattle.getEnded() && NpcDuelRegistry.getBattle(npcDuelBattle.getBattleId())) {
        if (state.active.entities.length !== 2 || state.active.entities.some(entry => !npcDuelEntity(server, entry.spot, entry.uuid))) {
            console.warn("[NPC DUEL] An arena NPC is missing or unloaded; stopping the battle.")
            npcDuelBattle.stop()
            npcDuelBattle = null
            npcDuelCleanup(server, state)
            return
        }
        try {
            npcDuelFace(server, state)
        } catch (error) {
            console.error("[NPC DUEL] Could not update NPC facing: " + error)
            npcDuelBattle.stop()
            npcDuelBattle = null
            npcDuelCleanup(server, state)
        }
    } else if (!npcDuelStarting) {
        if (npcDuelBattle && !state.active.result) console.warn("[NPC DUEL] Battle ended without a victory result.")
        npcDuelBattle = null
        npcDuelCleanup(server, state)
    }
})

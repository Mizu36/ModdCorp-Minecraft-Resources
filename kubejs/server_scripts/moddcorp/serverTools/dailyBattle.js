console.info("[MODDCORP] dailyBattle.js loaded")

// The daily dojo challenger. At 6:00 (in-game clock) a random gym leader / Elite Four member / the
// Champion appears at the spot set with /moddcorpdailybattle setspot. Everyone fights the same team,
// generated when the NPC spawns, once per player per day. At 0:00 the NPC poofs (after any ongoing
// dialog or battle) and, if it is past 6:00 by then, is replaced by a new one right away.
// Day time 0 is 6:00 on the in-game clock, so 0:00 is tick 18000 of the day.

const DAILY_KEY = "moddcorp_daily_battle"
const DAILY_DIFFICULTY = "hard" // BST profile, abilities, moves, items and spreads of the team
const DAILY_TEAM_SIZE = 6
const DAILY_REWARD = 2500
const DAILY_NO_REPEAT = 4 // a trainer can't return within this many spawns
const DAILY_CLOSE_TICK = 18000
const DAILY_DIALOG_TIMEOUT_MS = 120000

// type null = Champion: no type restriction on the team, normal-type TR tablet
const DAILY_TRAINERS = [
    { key: "bug", npcId: "gym_leader_bug_shino", model: "humanoid", type: "bug", encounterKey: "bug_leader_gauntlet" },
    { key: "ground", npcId: "gym_leader_ground_ashley", model: "humanoid_slim", type: "ground", encounterKey: "ground_leader_gauntlet" },
    { key: "water", npcId: "gym_leader_water_kamiya", model: "humanoid_slim", type: "water", encounterKey: "water_leader_gauntlet" },
    { key: "poison", npcId: "gym_leader_poison_kinoko", model: "humanoid_slim", type: "poison", encounterKey: "poison_leader_gauntlet" },
    { key: "fire", npcId: "gym_leader_fire_tim", model: "humanoid", type: "fire", encounterKey: "fire_leader_gauntlet" },
    { key: "electric", npcId: "gym_leader_electric_voltaire", model: "humanoid", type: "electric", encounterKey: "electric_leader_gauntlet" },
    { key: "ice", npcId: "gym_leader_ice_glacia", model: "humanoid_slim", type: "ice", encounterKey: "ice_leader_gauntlet" },
    { key: "normal", npcId: "gym_leader_normal_maddie", model: "humanoid_slim", type: "normal", encounterKey: "normal_leader_gauntlet" },
    { key: "grass", npcId: "elite_four_grass_chigusa", model: "humanoid_slim", type: "grass", encounterKey: "e4_grass_gauntlet" },
    { key: "ghost", npcId: "elite_four_ghost_acerola", model: "humanoid_slim", type: "ghost", encounterKey: "e4_ghost_gauntlet" },
    { key: "steel", npcId: "elite_four_steel_silas", model: "humanoid", type: "steel", encounterKey: "e4_steel_gauntlet" },
    { key: "dragon", npcId: "elite_four_dragon_ragnar", model: "humanoid", type: "dragon", encounterKey: "e4_dragon_gauntlet" },
    { key: "champion", npcId: "champion_mizu", model: "humanoid_slim", type: null, encounterKey: "champion_gauntlet" }
]

const DailyUUID = Java.loadClass("java.util.UUID")
const DailyResourceLocation = Java.loadClass("net.minecraft.resources.ResourceLocation")
const DailyBattleRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE

let dailyState = null
// In-memory only: { npcId, playerId, phase: "dialog"|"battle", since, tablet }
let dailyBusy = null
let dailyNextAttempt = 0

function getDailyState(server) {
    if (!dailyState) {
        let data = server.persistentData
        dailyState = data.contains(DAILY_KEY) ? JSON.parse(String(data.getString(DAILY_KEY))) : {}
        if (!dailyState.history) dailyState.history = []
        if (dailyState.lastSpawnDay === undefined) dailyState.lastSpawnDay = -1
        if (!dailyState.npc) dailyState.npc = null
        if (!dailyState.spot) dailyState.spot = null
    }
    return dailyState
}

function saveDailyState(server) {
    server.persistentData.putString(DAILY_KEY, JSON.stringify(dailyState))
}

function dailyClock(server) {
    let ticks = Number(server.overworld().dayTime())
    return { day: Math.floor(ticks / 24000), open: ticks % 24000 < DAILY_CLOSE_TICK }
}

function dailyDialogBase(key) {
    return dailyTrainer(key).npcId
}

function dailyTrainer(key) {
    return DAILY_TRAINERS.find(t => t.key === key)
}

function dailyTrainerName(trainer) {
    let encounter = global.leagueConfig && global.leagueConfig[trainer.encounterKey]
    return encounter && encounter.displayName ? encounter.displayName : trainer.npcId
}

function dailyChunkLoaded(level, x, z) {
    try {
        return !!level.hasChunkAt(Math.floor(x), Math.floor(z))
    } catch (err) {
        return true
    }
}

function dailyPoof(server, level, entity) {
    level.spawnParticles("minecraft:poof", true, entity.x, entity.y + 1, entity.z, 0.3, 0.5, 0.3, 30, 0.02)
    server.runCommandSilent(`playsound minecraft:entity.enderman.teleport block @a ${entity.x} ${entity.y} ${entity.z}`)
}

function spawnDailyNpc(server, state, day) {
    let spot = state.spot
    let level = server.getLevel(new DailyResourceLocation(spot.dimension))
    if (!level || !dailyChunkLoaded(level, spot.x, spot.z)) return false
    let options = DAILY_TRAINERS.filter(t => state.history.indexOf(t.key) === -1)
    let chosen = null
    let team = null
    for (let attempt = 0; attempt < 3 && !team; attempt++) {
        let trainer = options[Math.floor(Math.random() * options.length)]
        try {
            let generated = global.generateRandomTeam(DAILY_DIFFICULTY, null, null, null, DAILY_TEAM_SIZE, trainer.type ? { type: trainer.type } : null)
            if (!generated || generated.length === 0) continue
            global.prepareRandomBattleTeam(generated, DAILY_DIFFICULTY)
            global.buildRandomBattleTrainer(generated, DAILY_DIFFICULTY, dailyTrainerName(trainer)) // throws if Cobblemon rejects the team
            chosen = trainer
            team = generated
        } catch (err) {
            console.error("[DAILY BATTLE] Team for " + trainer.key + " rejected (attempt " + (attempt + 1) + "): " + err)
        }
    }
    if (!team) {
        console.error("[DAILY BATTLE] Could not generate a team.")
        return false
    }
    let uuid = String(DailyUUID.randomUUID())
    let preset = `easy_npc:preset/${chosen.model}/${chosen.npcId}.npc.nbt`
    let result = server.runCommandSilent(`execute in ${spot.dimension} run easy_npc preset import custom ${preset} ${spot.x} ${spot.y} ${spot.z} ${uuid}`)
    if (Number(result) < 1) {
        console.error("[DAILY BATTLE] Failed to import " + preset)
        return false
    }
    server.runCommandSilent(`execute in ${spot.dimension} run tp ${uuid} ${spot.x} ${spot.y} ${spot.z} ${spot.yaw} 0`)
    let entity = level.getEntity(DailyUUID.fromString(uuid))
    if (entity) dailyPoof(server, level, entity)
    state.npc = { uuid: uuid, key: chosen.key, type: chosen.type, day: day, dimension: spot.dimension, x: spot.x, y: spot.y, z: spot.z, team: team, challengers: [] }
    state.history.push(chosen.key)
    while (state.history.length > DAILY_NO_REPEAT) state.history.shift()
    state.lastSpawnDay = day
    saveDailyState(server)
    console.info("[DAILY BATTLE] Spawned " + chosen.key + " for day " + day)
    return true
}

// Returns true once the NPC is gone. Waits while its chunk is unloaded so no orphan is left behind.
function despawnDailyNpc(server, state) {
    let npc = state.npc
    let level = server.getLevel(new DailyResourceLocation(npc.dimension))
    if (!level) return false
    let entity = level.getEntity(DailyUUID.fromString(npc.uuid))
    if (entity) {
        dailyPoof(server, level, entity)
        entity.discard()
    } else if (!dailyChunkLoaded(level, npc.x, npc.z)) {
        return false
    }
    state.npc = null
    saveDailyState(server)
    return true
}

function releaseDailyBusy(playerId) {
    if (dailyBusy && dailyBusy.playerId === playerId) dailyBusy = null
}

global.isDailyBattleNpcLocked = target => !!dailyBusy && dailyBusy.npcId === String(target.getUuid())

global.handleDailyBattleInteraction = (server, target, player) => {
    let state = getDailyState(server)
    let npc = state.npc
    if (!npc || npc.uuid !== String(target.getUuid())) return false
    let playerId = String(player.getUuid())
    let clock = dailyClock(server)
    if (!clock.open || npc.day !== clock.day) {
        player.tell("§eThis challenger is about to leave. Come back tomorrow.")
    } else if (!player.stages.has("e4_complete")) {
        player.tell("§cYou must complete the Elite Four before taking on the daily challenger.")
    } else if (npc.challengers.indexOf(playerId) !== -1) {
        player.tell("§eYou have already battled today's challenger. Come back tomorrow.")
    } else {
        dailyBusy = { npcId: npc.uuid, playerId: playerId, phase: "dialog", since: Date.now(), tablet: npc.type || "normal", key: npc.key, npcDialogId: dailyDialogBase(npc.key) }
        let dialogId = dailyDialogBase(npc.key) + "_daily_offer"
        if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${dialogId}`)) < 1) {
            dailyBusy = null
            console.error("[DAILY BATTLE] Could not show dialog " + dialogId)
            player.tell("§cCould not open the dialog. Check the server log.")
        } else {
            player.tell("§6Today's challenger: " + dailyTrainerName(dailyTrainer(npc.key)))
        }
    }
    return true
}

function startDailyBattle(server, player) {
    let playerId = String(player.getUuid())
    let busy = dailyBusy
    if (!busy || busy.playerId !== playerId || busy.phase !== "dialog") {
        player.tell("§cTalk to the daily challenger first.")
        return false
    }
    let fail = message => {
        releaseDailyBusy(playerId)
        player.tell(message)
        return false
    }
    let state = getDailyState(server)
    let npc = state.npc
    let clock = dailyClock(server)
    if (!npc || npc.uuid !== busy.npcId || !clock.open || npc.day !== clock.day) return fail("§eThis challenger has left.")
    if (!player.stages.has("e4_complete")) return fail("§cYou must complete the Elite Four before taking on the daily challenger.")
    if (npc.challengers.indexOf(playerId) !== -1) return fail("§eYou have already battled today's challenger.")
    if (DailyBattleRegistry.getBattleByParticipatingPlayerId(DailyUUID.fromString(playerId)) != null) return fail("§cYou are already in a battle.")
    let party = global.getPlayerParty(player)
    let healthy = false
    if (party) party.forEach(pokemon => { if (pokemon.getCurrentHealth() > 0) healthy = true })
    if (!healthy) return fail("§cYou need a healthy Pokémon to battle.")
    let trainerInfo = dailyTrainer(npc.key)
    let partySize = 0
    party.forEach(() => { partySize++ })
    let lineup = []
    for (let i = 0; i < npc.team.length; i++) lineup.push(npc.team[i])
    // Fewer Pokémon than the player's party size: pick a random subset of the day's team
    while (lineup.length > Math.max(1, partySize)) lineup.splice(Math.floor(Math.random() * lineup.length), 1)
    let trainer
    try {
        trainer = global.buildRandomBattleTrainer(lineup, DAILY_DIFFICULTY, dailyTrainerName(trainerInfo))
    } catch (err) {
        console.error("[DAILY BATTLE] Could not build the trainer: " + err)
        return fail("§cThe battle could not be started. Check the server log.")
    }
    let level = server.getLevel(new DailyResourceLocation(npc.dimension))
    let anchor = level && level.getEntity(DailyUUID.fromString(npc.uuid))
    if (!anchor) return fail("§cThe challenger is no longer available.")
    let pending = { randomBattle: true, dailyBattle: true, difficulty: "daily", encounterKey: trainerInfo.encounterKey, requestedAt: Date.now(), started: false }
    global.pendingNpcBattles[playerId] = pending
    busy.phase = "battle"
    busy.since = Date.now()
    try {
        Java.loadClass("com.selfdot.cobblemontrainers.util.PokemonUtility").startTrainerBattle(player, trainer, anchor)
    } catch (err) {
        if (global.pendingNpcBattles[playerId] === pending) delete global.pendingNpcBattles[playerId]
        console.error("[DAILY BATTLE] Could not start battle: " + err)
        return fail("§cThe battle could not be started.")
    }
    // A battle counts for the day even if the player loses or forfeits
    npc.challengers.push(playerId)
    saveDailyState(server)
    return true
}

// Called by finishRandomBattle once the battle is over and the party has been healed
global.finishDailyBattle = function (player, won) {
    let playerId = String(player.getUuid())
    let busy = dailyBusy && dailyBusy.playerId === playerId ? dailyBusy : null
    releaseDailyBusy(playerId)
    if (busy && busy.npcDialogId) {
        let server = player.server
        let dialogId = busy.npcDialogId + (won ? "_daily_loss" : "_daily_win")
        if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${dialogId}`)) < 1) console.error("[DAILY BATTLE] Could not show dialog " + dialogId)
    }
    if (!won) return
    if (!busy) {
        console.error("[DAILY BATTLE] Win without an active daily battle for " + player.username)
        return
    }
    global.depositIntoPersonalOrCurio(player.level, player, DAILY_REWARD)
    player.setStatusMessage(Text.translatable("sunlit_cobblemon.win_reward", global.formatPrice(DAILY_REWARD)))
    let tablet = "sunlit_cobblemon:" + busy.tablet + "_tr_tablet"
    try {
        player.give(Item.of(tablet))
        player.tell("§aYou received a " + busy.tablet + " TR tablet!")
    } catch (err) {
        console.error("[DAILY BATTLE] Could not give " + tablet + ": " + err)
        player.tell("§cCould not give your TR tablet. Check the server log.")
    }
}

function tickDailyBusy(server) {
    if (!dailyBusy) return
    let playerId = dailyBusy.playerId
    let now = Date.now()
    if (dailyBusy.phase === "dialog") {
        if (now - dailyBusy.since > DAILY_DIALOG_TIMEOUT_MS) dailyBusy = null
        return
    }
    if (DailyBattleRegistry.getBattleByParticipatingPlayerId(DailyUUID.fromString(playerId)) != null) return
    let pending = global.pendingNpcBattles[playerId]
    if (pending && pending.dailyBattle && !pending.started) {
        if (now - pending.requestedAt <= 12000) return
        // The battle never began, so the player may try again
        delete global.pendingNpcBattles[playerId]
        let state = getDailyState(server)
        if (state.npc) {
            let index = state.npc.challengers.indexOf(playerId)
            if (index !== -1) state.npc.challengers.splice(index, 1)
            saveDailyState(server)
        }
        console.error("[DAILY BATTLE] Battle did not start for " + playerId)
    }
    dailyBusy = null
}

function tickDailyBattle(server) {
    tickDailyBusy(server)
    let state = getDailyState(server)
    if (!state.spot && !state.npc) return
    let clock = dailyClock(server)
    if (state.npc && (!clock.open || state.npc.day !== clock.day) && !dailyBusy) {
        if (!despawnDailyNpc(server, state)) return
    }
    if (!state.npc && state.spot && clock.open && state.lastSpawnDay !== clock.day && Date.now() >= dailyNextAttempt) {
        if (!spawnDailyNpc(server, state, clock.day)) dailyNextAttempt = Date.now() + 5000
    }
}

let dailyTicks = 0
ServerEvents.tick(event => {
    if (++dailyTicks % 20 !== 0) return
    try {
        tickDailyBattle(event.server)
    } catch (err) {
        console.error("[DAILY BATTLE] Tick failed: " + err)
    }
})

ServerEvents.loaded(event => {
    dailyState = null
    dailyBusy = null
})

PlayerEvents.loggedOut(event => {
    let playerId = String(event.player.getUuid())
    if (dailyBusy && dailyBusy.playerId === playerId && dailyBusy.phase === "dialog") dailyBusy = null
})

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event
    event.register(
        Commands.literal("moddcorpdailybattle")
            .then(Commands.literal("start").executes(ctx => {
                let player = ctx.source.player
                return player && startDailyBattle(ctx.source.server, player) ? 1 : 0
            }))
            .then(Commands.literal("cancel").executes(ctx => {
                let player = ctx.source.player
                if (!player) return 0
                if (dailyBusy && dailyBusy.playerId === String(player.getUuid()) && dailyBusy.phase === "dialog") dailyBusy = null
                return 1
            }))
            .then(Commands.literal("setspot").requires(src => src.hasPermission(2)).executes(ctx => {
                let player = ctx.source.player
                if (!player) return 0
                let state = getDailyState(ctx.source.server)
                let rotation = player.getNbt().Rotation
                let yaw = rotation && rotation.length >= 1 ? Number(rotation[0]) : NaN
                if (!isFinite(yaw)) {
                    console.error("[DAILY BATTLE] Could not read player rotation when setting the spot for " + player.username)
                    player.tell("§cCould not read your facing. Check the server log.")
                    return 0
                }
                state.spot = { dimension: String(player.level.dimension), x: Number(player.x), y: Number(player.y), z: Number(player.z), yaw: yaw }
                saveDailyState(ctx.source.server)
                player.tell("§aDaily challenger spot set. Use /moddcorpdailybattle respawn to move the current challenger.")
                return 1
            }))
            .then(Commands.literal("respawn").requires(src => src.hasPermission(2)).executes(ctx => {
                let player = ctx.source.player
                let server = ctx.source.server
                let state = getDailyState(server)
                if (!state.spot) {
                    if (player) player.tell("§cSet a spot first with /moddcorpdailybattle setspot.")
                    return 0
                }
                if (state.npc) {
                    if (dailyBusy) {
                        if (player) player.tell("§cThe challenger is currently in use.")
                        return 0
                    }
                    if (!despawnDailyNpc(server, state)) {
                        if (player) player.tell("§cThe challenger's chunk is not loaded. Go near it and try again.")
                        return 0
                    }
                }
                state.lastSpawnDay = -1
                saveDailyState(server)
                if (player) player.tell("§aA new challenger will appear shortly (only between 6:00 and 0:00).")
                return 1
            }))
            .then(Commands.literal("status").requires(src => src.hasPermission(2)).executes(ctx => {
                let state = getDailyState(ctx.source.server)
                let clock = dailyClock(ctx.source.server)
                let text = "Spot: " + (state.spot ? Math.floor(state.spot.x) + " " + Math.floor(state.spot.y) + " " + Math.floor(state.spot.z) : "not set") +
                    " | open: " + clock.open + " | day: " + clock.day +
                    " | npc: " + (state.npc ? state.npc.key + " (day " + state.npc.day + ", " + state.npc.challengers.length + " battled)" : "none") +
                    " | history: " + state.history.join(",")
                ctx.source.sendSuccess(() => Java.loadClass("net.minecraft.network.chat.Component").literal(text), false)
                return 1
            }))
    )
})

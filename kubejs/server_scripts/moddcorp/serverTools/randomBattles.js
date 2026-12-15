console.info("[MODDCORP] randomBattles.js loaded")

// The "Random Battles" NPC (custom name key dialog.npc.random_battles.name). Talking to it opens
// random_battles_choice_dialog, whose buttons run /moddcorprandombattle start <difficulty>. The team
// comes from global.generateRandomTeam and is fought through CobblemonTrainersEX, like gym leaders.

const RANDOM_BATTLE_DIALOG = "random_battles_choice_dialog"
const RANDOM_BATTLE_LEVEL = 50
global.RANDOM_BATTLE_LEVEL = RANDOM_BATTLE_LEVEL
const RANDOM_BATTLE_REWARDS = { easy: 500, normal: 750, hard: 1000, random: 750 }

// Heals the player's party and settles the result once a Random Battle ends
global.finishRandomBattle = function (player, won, difficulty) {
    releaseRandomBattleLock(String(player.getUuid()))
    try {
        let party = Java.loadClass("com.cobblemon.mod.common.Cobblemon").INSTANCE.getStorage().getParty(player.getUuid())
        party.forEach(pokemon => pokemon.heal())
    } catch (error) {
        console.error("[RANDOM BATTLES] Party healing failed for " + player.username + ": " + error)
        player.tell("§cCould not heal your Pokémon. Check the server log.")
    }
    try {
        if (difficulty === "daily") {
            global.finishDailyBattle(player, won)
            return
        }
        let reward = RANDOM_BATTLE_REWARDS[difficulty]
        if (!reward) throw new Error("Invalid difficulty: " + difficulty)
        if (won) {
            global.depositIntoPersonalOrCurio(player.level, player, reward)
            player.setStatusMessage(Text.translatable("sunlit_cobblemon.win_reward", global.formatPrice(reward)))
        } else {
            global.handleLeagueLoss(player, reward)
        }
    } catch (error) {
        console.error("[RANDOM BATTLES] Result payment failed for " + player.username + ": " + error)
        player.tell("§cCould not process your Random Battle result payment. Check the server log.")
    }
}
// Dialog button -> generateRandomTeam difficulty
const RANDOM_BATTLE_DIFFICULTIES = { easy: "easy", normal: "normal", hard: "hard", bizarre: "random" }
// CobblemonTrainersEX AI level per difficulty
const RANDOM_BATTLE_AI_LEVELS = { easy: 6, normal: 7, hard: 8, random: 8 }
const RANDOM_BATTLE_STAT_KEYS = ["hp", "attack", "defence", "special_attack", "special_defence", "speed"]
const RANDOM_BATTLE_NATURES = ["hardy", "lonely", "brave", "adamant", "naughty", "bold", "docile", "relaxed", "impish", "lax",
    "timid", "hasty", "serious", "jolly", "naive", "modest", "mild", "quiet", "bashful", "rash",
    "calm", "gentle", "sassy", "careful", "quirky"]

const randomBattleLocks = {}
const randomBattlePlayerLocks = {}

function releaseRandomBattleLock(playerId, expectedLock) {
    let lock = randomBattlePlayerLocks[playerId]
    if (!lock || (expectedLock && lock !== expectedLock)) return
    delete randomBattleLocks[lock.npcId]
    delete randomBattlePlayerLocks[playerId]
}

global.isRandomBattleNpcLocked = target => !!randomBattleLocks[String(target.getUuid())]

function randomBattleEligible(player) {
    if (player.stages.has("e4_complete")) return true
    player.tell("§cYou must complete the Elite Four before taking a Random Battles challenge.")
    return false
}

// Returns { ivs, evs } objects keyed by stat name. `stats` is [hp, atk, def, spa, spd, spe].
//   easy:        0 IVs, no EVs
//   normal:      31 IVs in the two highest stats (0 elsewhere), 128 EVs in each of those
//   hard/random: 31 IVs everywhere, 252 EVs in each of the two highest stats and 4 in a random other stat
function randomBattleSpread(stats, difficulty) {
    let ivs = {}
    let evs = {}
    let order = [0, 1, 2, 3, 4, 5].map(i => ({ i: i, value: stats[i], tiebreak: Math.random() }))
    order.sort((a, b) => b.value - a.value || a.tiebreak - b.tiebreak)
    let top = [order[0].i, order[1].i]
    for (let i = 0; i < 6; i++) {
        let key = RANDOM_BATTLE_STAT_KEYS[i]
        if (difficulty === "easy") ivs[key] = 0
        else if (difficulty === "normal") ivs[key] = top.indexOf(i) !== -1 ? 31 : 0
        else ivs[key] = 31
    }
    if (difficulty === "normal") {
        evs[RANDOM_BATTLE_STAT_KEYS[top[0]]] = 128
        evs[RANDOM_BATTLE_STAT_KEYS[top[1]]] = 128
    } else if (difficulty !== "easy") {
        evs[RANDOM_BATTLE_STAT_KEYS[top[0]]] = 252
        evs[RANDOM_BATTLE_STAT_KEYS[top[1]]] = 252
        let rest = order.slice(2)
        evs[RANDOM_BATTLE_STAT_KEYS[rest[Math.floor(Math.random() * rest.length)].i]] = 4
    }
    return { ivs: ivs, evs: evs }
}

// Picks a nature matching the Pokemon's better attacking stat and whether it is fast.
function randomBattleNature(stats, difficulty) {
    if (difficulty === "easy") return "hardy"
    if (difficulty === "random") return RANDOM_BATTLE_NATURES[Math.floor(Math.random() * RANDOM_BATTLE_NATURES.length)]
    let fast = stats[5] >= 80
    if (stats[1] >= stats[3]) return fast ? "jolly" : "adamant"
    return fast ? "timid" : "modest"
}

function randomBattleGender(speciesId) {
    try {
        let ResourceLocation = Java.loadClass("net.minecraft.resources.ResourceLocation")
        let species = Java.loadClass("com.cobblemon.mod.common.api.pokemon.PokemonSpecies").INSTANCE.getByIdentifier(new ResourceLocation(speciesId))
        let ratio = Number(species.getMaleRatio())
        if (ratio < 0) return "GENDERLESS"
        return Math.random() < ratio ? "MALE" : "FEMALE"
    } catch (err) {
        return "MALE"
    }
}

// Rolls the random parts of a member (spread, nature, gender) once so every battle fought with the
// same team (the daily battle) uses identical Pokemon.
function prepareRandomBattleTeam(team, difficulty) {
    team.forEach(member => {
        member.spread = randomBattleSpread(member.stats, difficulty)
        member.nature = randomBattleNature(member.stats, difficulty)
        member.gender = randomBattleGender(member.species)
    })
    return team
}
global.prepareRandomBattleTeam = prepareRandomBattleTeam

function randomBattleTrainerJson(team, difficulty, name) {
    return {
        name: name || "Random Battles",
        group: "",
        team: team.map(member => {
            let spread = member.spread || randomBattleSpread(member.stats, difficulty)
            return {
                species: member.species,
                gender: member.gender || randomBattleGender(member.species),
                level: RANDOM_BATTLE_LEVEL,
                nature: "cobblemon:" + (member.nature || randomBattleNature(member.stats, difficulty)),
                ability: member.ability,
                moveset: member.moves,
                ivs: spread.ivs,
                evs: spread.evs,
                shiny: false,
                heldItem: member.item || "minecraft:air",
                aspects: member.aspects
            }
        }),
        winCommand: "",
        lossCommand: "",
        canOnlyBeatOnce: false,
        cooldownSeconds: 0,
        partyMaximumLevel: 100,
        battleType: "singles",
        aiLevel: RANDOM_BATTLE_AI_LEVELS[difficulty],
        randomizeLeads: true,
        defeatRequiredTrainers: []
    }
}

// Builds a CobblemonTrainersEX Trainer from a generated team; throws if Cobblemon rejects it.
function buildRandomBattleTrainer(team, difficulty, name) {
    let Trainer = Java.loadClass("com.selfdot.cobblemontrainers.trainer.Trainer")
    let CobblemonTrainers = Java.loadClass("com.selfdot.cobblemontrainers.CobblemonTrainers")
    let JsonParser = Java.loadClass("com.google.gson.JsonParser")
    let json = JSON.stringify(randomBattleTrainerJson(team, difficulty, name))
    return new Trainer(CobblemonTrainers.INSTANCE, JsonParser.parseString(json))
}
global.buildRandomBattleTrainer = buildRandomBattleTrainer

// The 'random' difficulty can produce moves or abilities Cobblemon rejects, so a failed team is regenerated a few times.
function createRandomBattleTrainer(difficulty, teamSize) {
    for (let attempt = 0; attempt < 3; attempt++) {
        let team = global.generateRandomTeam(difficulty, null, null, null, teamSize, { limitLegendary: true })
        if (!team || team.length === 0) return null
        try {
            return buildRandomBattleTrainer(team, difficulty)
        } catch (err) {
            console.error("[RANDOM BATTLES] Team rejected (attempt " + (attempt + 1) + "): " + err + " " + JSON.stringify(team))
        }
    }
    return null
}

function randomBattlePlayerReady(player) {
    let party = global.getPlayerParty(player)
    let healthy = false
    if (party) party.forEach(pokemon => { if (pokemon.getCurrentHealth() > 0) healthy = true })
    return healthy
}

function startRandomBattle(server, player, difficultyKey) {
    let playerId = String(player.getUuid())
    let lock = randomBattlePlayerLocks[playerId]
    if (!lock || lock.phase !== "dialog") {
        player.tell("§cTalk to the Random Battles NPC first.")
        return false
    }
    let difficulty = RANDOM_BATTLE_DIFFICULTIES[difficultyKey]
    if (!difficulty) {
        releaseRandomBattleLock(playerId, lock)
        player.tell("§cUnknown difficulty.")
        return false
    }
    if (!randomBattleEligible(player)) {
        releaseRandomBattleLock(playerId, lock)
        return false
    }
    let UUID = Java.loadClass("java.util.UUID")
    let BattleRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
    if (BattleRegistry.getBattleByParticipatingPlayerId(UUID.fromString(playerId)) != null) {
        releaseRandomBattleLock(playerId, lock)
        player.tell("§cYou are already in a battle.")
        return false
    }
    if (!randomBattlePlayerReady(player)) {
        releaseRandomBattleLock(playerId, lock)
        player.tell("§cYou need a healthy Pokémon to battle.")
        return false
    }
    let trainer
    try {
        let partySize = 0
        let party = global.getPlayerParty(player)
        if (party) party.forEach(() => { partySize++ })
        trainer = createRandomBattleTrainer(difficulty, partySize)
    } catch (err) {
        console.error("[RANDOM BATTLES] Team generation failed: " + err)
    }
    if (!trainer) {
        releaseRandomBattleLock(playerId, lock)
        player.tell("§cCould not generate a team. Check the server log.")
        return false
    }
    let anchor = player.level.getEntity(UUID.fromString(lock.npcId))
    if (!anchor) {
        releaseRandomBattleLock(playerId, lock)
        player.tell("§cThe Random Battles NPC is no longer available.")
        return false
    }
    let pending = { randomBattle: true, difficulty: difficulty, requestedAt: Date.now(), started: false }
    global.pendingNpcBattles[playerId] = pending
    lock.phase = "battle"
    try {
        Java.loadClass("com.selfdot.cobblemontrainers.util.PokemonUtility").startTrainerBattle(player, trainer, anchor)
    } catch (err) {
        if (global.pendingNpcBattles[playerId] === pending) delete global.pendingNpcBattles[playerId]
        releaseRandomBattleLock(playerId, lock)
        console.error("[RANDOM BATTLES] Could not start battle: " + err)
        player.tell("§cThe battle could not be started.")
        return false
    }
    // If the battle never started, don't leave a stale pending entry behind
    server.scheduleInTicks(240, () => {
        if (global.pendingNpcBattles[playerId] === pending && !pending.started &&
            !BattleRegistry.getBattleByParticipatingPlayerId(UUID.fromString(playerId))) {
            delete global.pendingNpcBattles[playerId]
            releaseRandomBattleLock(playerId, lock)
            player.tell("§cThe Random Battle did not start. Please try again.")
        }
    })
    return true
}

global.handleNpcRandomBattles = (server, player, target) => {
    let playerId = String(player.getUuid())
    if (!target) {
        console.error("[RANDOM BATTLES] Interaction has no NPC target for " + player.username)
        player.tell("§cThe Random Battles NPC is unavailable. Check the server log.")
        return
    }
    let npcId = String(target.getUuid())
    if (randomBattleLocks[npcId] || randomBattlePlayerLocks[playerId]) {
        player.tell("§eThe Random Battles NPC is currently in use.")
        return
    }
    if (!randomBattleEligible(player)) return
    let lock = { npcId: npcId, playerId: playerId, phase: "dialog" }
    randomBattleLocks[npcId] = lock
    randomBattlePlayerLocks[playerId] = lock
    if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${RANDOM_BATTLE_DIALOG}`)) < 1) {
        releaseRandomBattleLock(playerId, lock)
        console.error("[RANDOM BATTLES] Could not show dialog " + RANDOM_BATTLE_DIALOG)
        player.tell("§cCould not open the Random Battles dialog. Check the server log.")
    }
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event
    event.register(
        Commands.literal("moddcorprandombattle")
            .then(Commands.literal("cancel").executes(ctx => {
                let player = ctx.source.player
                if (!player) return 0
                let playerId = String(player.getUuid())
                let lock = randomBattlePlayerLocks[playerId]
                if (!lock || lock.phase !== "dialog") return 0
                releaseRandomBattleLock(playerId, lock)
                return 1
            }))
            .then(Commands.literal("start").then(Commands.argument("difficulty", Arguments.STRING.create(event)).executes(ctx => {
                let player = ctx.source.player
                if (!player) return 0
                let difficulty = String(Arguments.STRING.getResult(ctx, "difficulty"))
                return startRandomBattle(ctx.source.server, player, difficulty) ? 1 : 0
            })))
    )
})

PlayerEvents.loggedOut(event => {
    let playerId = String(event.player.getUuid())
    let lock = randomBattlePlayerLocks[playerId]
    if (lock && lock.phase === "dialog") releaseRandomBattleLock(playerId, lock)
})

let randomBattleLockTicks = 0
ServerEvents.tick(event => {
    if (++randomBattleLockTicks % 100 !== 0) return
    let playerIds = Object.keys(randomBattlePlayerLocks)
    if (!playerIds.length) return
    let UUID = Java.loadClass("java.util.UUID")
    let registry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
    playerIds.forEach(playerId => {
        let lock = randomBattlePlayerLocks[playerId]
        if (lock.phase !== "battle") return
        let pending = global.pendingNpcBattles[playerId]
        if (pending && !pending.started && Date.now() - pending.requestedAt <= 12000) return
        if (!registry.getBattleByParticipatingPlayerId(UUID.fromString(playerId))) {
            if (pending && pending.randomBattle && !pending.started) {
                delete global.pendingNpcBattles[playerId]
                console.error("[RANDOM BATTLES] Battle did not start for " + playerId)
            }
            releaseRandomBattleLock(playerId, lock)
        }
    })
})

// Loads the JSON data shortly after startup so the first battle doesn't pay for it
ServerEvents.loaded(event => {
    event.server.scheduleInTicks(200, () => {
        try {
            global.generateRandomTeam("easy")
        } catch (err) {
            console.error("[RANDOM BATTLES] Preloading team data failed: " + err)
        }
    })
})

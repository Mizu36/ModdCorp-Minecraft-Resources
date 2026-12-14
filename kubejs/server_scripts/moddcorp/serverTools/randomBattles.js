console.info("[MODDCORP] randomBattles.js loaded")

// The "Random Battles" NPC (custom name key dialog.npc.random_battles.name). Talking to it opens
// random_battles_choice_dialog, whose buttons run /moddcorprandombattle start <difficulty>. The team
// comes from global.generateRandomTeam and is fought through CobblemonTrainersEX, like gym leaders.

const RANDOM_BATTLE_DIALOG = "random_battles_choice_dialog"
const RANDOM_BATTLE_LEVEL = 50
const RANDOM_BATTLE_OFFER_MS = 60000
// Dialog button -> generateRandomTeam difficulty
const RANDOM_BATTLE_DIFFICULTIES = { easy: "easy", normal: "normal", hard: "hard", bizarre: "random" }
// CobblemonTrainersEX AI level per difficulty
const RANDOM_BATTLE_AI_LEVELS = { easy: 8, normal: 8, hard: 9, random: 9 }
const RANDOM_BATTLE_STAT_KEYS = ["hp", "attack", "defence", "special_attack", "special_defence", "speed"]
const RANDOM_BATTLE_NATURES = ["hardy", "lonely", "brave", "adamant", "naughty", "bold", "docile", "relaxed", "impish", "lax",
    "timid", "hasty", "serious", "jolly", "naive", "modest", "mild", "quiet", "bashful", "rash",
    "calm", "gentle", "sassy", "careful", "quirky"]

const randomBattleOffers = {}
const randomBattleTargets = {}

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

function randomBattleTrainerJson(team, difficulty) {
    return {
        name: "Random Battles",
        group: "",
        team: team.map(member => {
            let spread = randomBattleSpread(member.stats, difficulty)
            return {
                species: member.species,
                gender: randomBattleGender(member.species),
                level: RANDOM_BATTLE_LEVEL,
                nature: "cobblemon:" + randomBattleNature(member.stats, difficulty),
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

// Builds a CobblemonTrainersEX Trainer from a generated team. The 'random' difficulty can produce
// moves or abilities Cobblemon rejects, so a failed team is regenerated a few times.
function createRandomBattleTrainer(difficulty) {
    let Trainer = Java.loadClass("com.selfdot.cobblemontrainers.trainer.Trainer")
    let CobblemonTrainers = Java.loadClass("com.selfdot.cobblemontrainers.CobblemonTrainers")
    let JsonParser = Java.loadClass("com.google.gson.JsonParser")
    for (let attempt = 0; attempt < 3; attempt++) {
        let team = global.generateRandomTeam(difficulty)
        if (!team || team.length === 0) return null
        try {
            let json = JSON.stringify(randomBattleTrainerJson(team, difficulty))
            return new Trainer(CobblemonTrainers.INSTANCE, JsonParser.parseString(json))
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
    let difficulty = RANDOM_BATTLE_DIFFICULTIES[difficultyKey]
    if (!difficulty) {
        player.tell("§cUnknown difficulty.")
        return false
    }
    let playerId = String(player.getUuid())
    let UUID = Java.loadClass("java.util.UUID")
    let offered = randomBattleOffers[playerId]
    if (!offered || Date.now() - offered > RANDOM_BATTLE_OFFER_MS) {
        player.tell("§cTalk to the Random Battles NPC first.")
        return false
    }
    delete randomBattleOffers[playerId]
    let BattleRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
    if (BattleRegistry.getBattleByParticipatingPlayerId(UUID.fromString(playerId)) != null) {
        player.tell("§cYou are already in a battle.")
        return false
    }
    if (!randomBattlePlayerReady(player)) {
        player.tell("§cYou need a healthy Pokémon to battle.")
        return false
    }
    let trainer = createRandomBattleTrainer(difficulty)
    if (!trainer) {
        player.tell("§cCould not generate a team. Check the server log.")
        return false
    }
    let anchor = player
    let targetId = randomBattleTargets[playerId]
    if (targetId) {
        let npc = player.level.getEntity(UUID.fromString(targetId))
        if (npc) anchor = npc
    }
    global.pendingNpcBattles[playerId] = { randomBattle: true, requestedAt: Date.now(), started: false }
    try {
        Java.loadClass("com.selfdot.cobblemontrainers.util.PokemonUtility").startTrainerBattle(player, trainer, anchor)
    } catch (err) {
        delete global.pendingNpcBattles[playerId]
        console.error("[RANDOM BATTLES] Could not start battle: " + err)
        player.tell("§cThe battle could not be started.")
        return false
    }
    // If the battle never started, don't leave a stale pending entry behind
    server.scheduleInTicks(240, () => {
        let pending = global.pendingNpcBattles[playerId]
        if (pending && pending.randomBattle && !pending.started) delete global.pendingNpcBattles[playerId]
    })
    return true
}

global.handleNpcRandomBattles = (server, player, target) => {
    let playerId = String(player.getUuid())
    randomBattleOffers[playerId] = Date.now()
    if (target) randomBattleTargets[playerId] = String(target.getUuid())
    if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${RANDOM_BATTLE_DIALOG}`)) < 1) {
        console.error("[RANDOM BATTLES] Could not show dialog " + RANDOM_BATTLE_DIALOG)
        player.tell("§cCould not open the Random Battles dialog. Check the server log.")
    }
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event
    event.register(
        Commands.literal("moddcorprandombattle")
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
    delete randomBattleOffers[playerId]
    delete randomBattleTargets[playerId]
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

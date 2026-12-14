const BUILD_MOVE_COUNT = 4
const RANDOM_DIFFICULTY = "random"
const MOVE_DATA_PATH = "kubejs/config/moddcorp/move_data.json"
const LEARNSET_PATH = "kubejs/config/moddcorp/pokemon_learnsets.json"
const ABILITY_DATA_PATH = "kubejs/config/moddcorp/ability_data.json"

// Held items per difficulty, e.g. "cobblemon:leftovers". The "random" difficulty draws from all
// three lists combined. A held item is never used twice on the same team; when a list runs out
// the remaining Pokemon get no item.
const ITEM_POOLS = {
    easy: ["cobblemon:oran_berry",],
    normal: ["cobblemon:leftovers"],
    hard: []
}

// Hidden abilities are only rolled on the difficulties that allow them.
const HIDDEN_ABILITIES_ALLOWED = { easy: false, normal: true, hard: true }

// Abilities that only work on specific species. Used by the random difficulty so that, for
// example, Stance Change is never given to anything but Aegislash.
const SPECIES_LOCKED_ABILITIES = {
    stancechange: ["aegislash"], zenmode: ["darmanitan"], shieldsdown: ["minior"], powerconstruct: ["zygarde"],
    schooling: ["wishiwashi"], disguise: ["mimikyu"], battlebond: ["greninja"], hungerswitch: ["morpeko"],
    gulpmissile: ["cramorant"], iceface: ["eiscue"], zerotohero: ["palafin"], commander: ["tatsugiri"],
    terashift: ["terapagos"], teraformzero: ["terapagos"], terashell: ["terapagos"], rkssystem: ["silvally"],
    multitype: ["arceus"], forecast: ["castform"], flowergift: ["cherrim"], wonderguard: ["shedinja"],
    poisonpuppeteer: ["pecharunt"], orichalcumpulse: ["koraidon"], hadronengine: ["miraidon"]
}
const SPECIES_LOCKED_ABILITY_PREFIXES = { asone: ["calyrex"], embodyaspect: ["ogerpon"] }

// Moves the scorer would misjudge or that need setup the generator does not provide.
const EXCLUDED_MOVES = ["rest", "sleeptalk", "focuspunch", "dreameater", "lastresort", "belch", "steelroller",
    "spitup", "naturalgift", "fling", "present", "trumpcard", "snore", "synchronoise", "firstimpression",
    "selfdestruct", "mistyexplosion", "memento", "healingwish", "lunardance", "finalgambit", "destinybond"]

// Extra score multipliers for individual attacks on the optimized difficulties.
const MOVE_SCORE_MULTIPLIERS = { fakeout: 3, explosion: 0.35 }

// "pick" is how many of the best scored options the random pick may choose from (0 = any).
// `optimized` turns on ability-aware scoring and utility moves.
const BUILD_DIFFICULTY = {
    easy: { pick: 0, optimized: false },
    normal: { pick: 4, optimized: true },
    hard: { pick: 2, optimized: true }
}

let buildMoveData = null
let buildLearnsets = null
let buildAbilityIds = null

function readBuildJson(relativePath) {
    let JsonIO = Java.loadClass("dev.latvian.mods.kubejs.util.JsonIO")
    let KubeJSMain = Java.loadClass("dev.latvian.mods.kubejs.KubeJS")
    let path = KubeJSMain.getGameDirectory()["resolve(java.lang.String)"](relativePath)
    return JSON.parse(String(JsonIO.readString(path)))
}

function loadBuildData() {
    if (!buildMoveData) {
        buildMoveData = readBuildJson(MOVE_DATA_PATH)
        buildLearnsets = readBuildJson(LEARNSET_PATH)
        buildAbilityIds = readBuildJson(ABILITY_DATA_PATH)
    }
    return { moveData: buildMoveData, learnsets: buildLearnsets, abilityIds: buildAbilityIds }
}

function baseSpeciesName(speciesId) {
    return String(speciesId).replace("cobblemon:", "")
}

// Resolves types, stats, abilities and legal moves for a catalog entry. Cosmetic forms without
// their own entry fall back to the base species.
function resolveLearnset(speciesId, formName, learnsets) {
    let base = learnsets[baseSpeciesName(speciesId)]
    if (!base) return null
    let form = base.forms && formName ? base.forms[String(formName).toLowerCase()] : null
    let hasFormAbilities = form && form.abilities
    return {
        types: (form && form.types) || base.types,
        stats: (form && form.stats) || base.stats,
        moves: (form && form.moves) || base.moves,
        abilities: hasFormAbilities ? form.abilities : base.abilities,
        hidden: hasFormAbilities ? (form.hidden || []) : base.hidden
    }
}

function randomFrom(list, rng) {
    return list[Math.floor(rng() * list.length)]
}

function shuffled(list, rng) {
    let copy = list.slice()
    for (let i = copy.length - 1; i > 0; i--) {
        let j = Math.floor(rng() * (i + 1))
        let tmp = copy[i]
        copy[i] = copy[j]
        copy[j] = tmp
    }
    return copy
}

// Picks randomly from the `pick` best scored options (all options when pick is 0 or less).
function pickScored(scored, pick, rng) {
    if (scored.length === 0) return null
    scored.sort((a, b) => b.score - a.score)
    if (pick <= 0) return randomFrom(scored, rng)
    return randomFrom(scored.slice(0, pick), rng)
}

// ---------------------------------------------------------------------------------------------
// Abilities
// ---------------------------------------------------------------------------------------------

function abilityAllowedFor(abilityId, speciesName) {
    let owners = SPECIES_LOCKED_ABILITIES[abilityId]
    if (!owners) {
        for (let prefix in SPECIES_LOCKED_ABILITY_PREFIXES) {
            if (abilityId.indexOf(prefix) === 0) owners = SPECIES_LOCKED_ABILITY_PREFIXES[prefix]
        }
    }
    return !owners || owners.some(owner => speciesName.indexOf(owner) !== -1)
}

function chooseAbility(learnset, speciesId, difficulty, abilityIds, rng) {
    let pool
    if (difficulty === RANDOM_DIFFICULTY) {
        let species = baseSpeciesName(speciesId)
        pool = abilityIds.filter(id => abilityAllowedFor(id, species))
    } else {
        pool = (learnset && learnset.abilities) ? learnset.abilities.slice() : []
        if (HIDDEN_ABILITIES_ALLOWED[difficulty] && learnset && learnset.hidden) {
            for (let h of learnset.hidden) {
                if (pool.indexOf(h) === -1) pool.push(h)
            }
        }
    }
    return pool.length > 0 ? randomFrom(pool, rng) : null
}

// ---------------------------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------------------------

// Picks an item not yet in `usedItems` (and records it). Returns null when the pool is empty or exhausted.
function chooseItem(difficulty, usedItems, rng) {
    let pool = difficulty === RANDOM_DIFFICULTY
        ? ITEM_POOLS.easy.concat(ITEM_POOLS.normal, ITEM_POOLS.hard)
        : (ITEM_POOLS[difficulty] || [])
    let available = pool.filter((item, index) => pool.indexOf(item) === index && !usedItems[item])
    if (available.length === 0) return null
    let item = randomFrom(available, rng)
    usedItems[item] = true
    return item
}

// ---------------------------------------------------------------------------------------------
// Move scoring
// ---------------------------------------------------------------------------------------------

function hasFlag(move, flag) {
    return move.flags && move.flags.indexOf(flag) !== -1
}

function hasDrawback(move, drawback) {
    return move.drawbacks && move.drawbacks.indexOf(drawback) !== -1
}

// Expected number of hits. Skill Link always lands the maximum.
function expectedHits(move, ability) {
    if (!move.hits) return 1
    let min = move.hits[0]
    let max = move.hits[1]
    if (min === max) return min
    if (ability === "skilllink") return max
    // 2-5 hit moves land 2/3/4/5 hits with 35/35/15/15% odds.
    return min === 2 && max === 5 ? 3.1 : (min + max) / 2
}

const TYPE_BOOST_ABILITIES = {
    steelworker: ["steel", 1.4], transistor: ["electric", 1.4], dragonsmaw: ["dragon", 1.4], waterbubble: ["water", 1.6],
    blaze: ["fire", 1.1], torrent: ["water", 1.1], overgrow: ["grass", 1.1], swarm: ["bug", 1.1],
    drought: ["fire", 1.2], drizzle: ["water", 1.2], sandstream: ["rock", 1.1]
}
const FLAG_BOOST_ABILITIES = {
    strongjaw: ["bite", 1.5], ironfist: ["punch", 1.5], sharpness: ["slicing", 1.5], megalauncher: ["pulse", 1.5],
    toughclaws: ["contact", 1.3], punkrock: ["sound", 1.4], liquidvoice: ["sound", 1.3]
}
const TYPE_CONVERTING_ABILITIES = ["pixilate", "aerilate", "refrigerate", "galvanize"]

function accuracyFactor(move, ability) {
    if (move.accuracy === null || move.accuracy === undefined || ability === "noguard") return 1
    let accuracy = move.accuracy
    if (ability === "compoundeyes") accuracy = Math.min(100, accuracy * 1.3)
    if (ability === "hustle" && move.category === "Physical") accuracy *= 0.8
    return accuracy / 100
}

// Multiplier for how much the chosen ability helps this particular move.
function abilityMoveMultiplier(ability, move) {
    if (!ability) return 1
    let multiplier = 1
    if (ability === "technician" && move.power <= 60) multiplier *= 1.6
    if (ability === "skilllink" && move.hits && move.hits[0] !== move.hits[1]) multiplier *= 1.6
    if (ability === "parentalbond" && !move.hits) multiplier *= 1.3
    if (ability === "sheerforce" && move.secondary) multiplier *= 1.4
    if (ability === "serenegrace" && move.effectChance) multiplier *= 1.2
    if (ability === "reckless" && hasDrawback(move, "recoil")) multiplier *= 1.4
    if (ability === "rockhead" && hasDrawback(move, "recoil")) multiplier *= 1.2
    if (ability === "contrary" && hasDrawback(move, "selfDebuff")) multiplier *= 1.5
    if (ability === "hustle" && move.category === "Physical") multiplier *= 1.3
    if (ability === "normalize" && move.type === "Normal") multiplier *= 1.3
    if (TYPE_CONVERTING_ABILITIES.indexOf(ability) !== -1 && move.type === "Normal") multiplier *= 1.5
    let flagBoost = FLAG_BOOST_ABILITIES[ability]
    if (flagBoost && hasFlag(move, flagBoost[0])) multiplier *= flagBoost[1]
    let typeBoost = TYPE_BOOST_ABILITIES[ability]
    if (typeBoost && move.type.toLowerCase() === typeBoost[0]) multiplier *= typeBoost[1]
    return multiplier
}

function attackScore(moveId, move, stab, ability, optimized) {
    let hits = optimized ? expectedHits(move, ability) : expectedHits(move, null)
    let score = move.power * hits * accuracyFactor(move, optimized ? ability : null)
    if (stab) score *= ability === "adaptability" && optimized ? 2 : 1.5
    if (hasDrawback(move, "recharge")) score *= 0.5
    if (hasDrawback(move, "selfDebuff") && !(optimized && ability === "contrary")) score *= 0.8
    if (hasDrawback(move, "recoil") && !(optimized && ability === "rockhead")) score *= 0.85
    if (move.effectChance) score *= 1 + Math.min(move.effectChance, 30) / 300
    if (optimized) score *= abilityMoveMultiplier(ability, move)
    if (MOVE_SCORE_MULTIPLIERS[moveId]) score *= MOVE_SCORE_MULTIPLIERS[moveId]
    return score
}

// ---------------------------------------------------------------------------------------------
// Moveset generation
// ---------------------------------------------------------------------------------------------

const PHYSICAL_ABILITIES = ["hugepower", "purepower", "gorillatactics", "guts"]

function generateMovesetFor(learnset, ability, difficulty, moveData, rng) {
    let settings = BUILD_DIFFICULTY[difficulty]
    if (!settings || !learnset) return []
    let optimized = settings.optimized
    let types = learnset.types.map(t => t.toLowerCase())
    let stats = learnset.stats || [0, 0, 0, 0, 0, 0]
    let physical = stats[1] > stats[3] * 1.15 || (optimized && PHYSICAL_ABILITIES.indexOf(ability) !== -1)
    let special = !physical && stats[3] > stats[1] * 1.15
    let bulky = stats[0] + stats[2] + stats[4] > 3 * stats[5] + 60
    let anyTypeStab = optimized && (ability === "protean" || ability === "libero")

    let legal = []
    for (let id of learnset.moves) {
        let move = moveData[id]
        if (move && EXCLUDED_MOVES.indexOf(id) === -1) {
            if (!hasDrawback(move, "ohko") && !hasDrawback(move, "charge") && !hasDrawback(move, "fixedDamage")) {
                legal.push({ id: id, move: move })
            }
        }
    }

    let damaging = legal.filter(m => m.move.tags.indexOf("damage") !== -1 && m.move.power * expectedHits(m.move, null) >= 40)
    let preferred = damaging.filter(m => physical ? m.move.category === "Physical" : special ? m.move.category === "Special" : true)
    let attacks = preferred.length >= 2 ? preferred : damaging
    if (optimized && ability === "technician") {
        // Technician makes weak moves worthwhile, so let them in even when stronger ones exist.
        let weak = legal.filter(m => m.move.tags.indexOf("damage") !== -1 && m.move.power <= 60 && m.move.power >= 35 && !attacks.some(a => a.id === m.id))
        attacks = attacks.concat(weak.filter(m => physical ? m.move.category === "Physical" : special ? m.move.category === "Special" : true))
    }

    let chosen = []
    let chosenIds = {}
    let chosenTypes = {}
    function take(entry) {
        if (!entry || chosenIds[entry.id]) return false
        chosen.push(entry.id)
        chosenIds[entry.id] = true
        chosenTypes[entry.move.type.toLowerCase()] = true
        return true
    }
    function isStab(m) {
        let type = m.move.type.toLowerCase()
        if (types.indexOf(type) !== -1 || anyTypeStab) return true
        return optimized && TYPE_CONVERTING_ABILITIES.indexOf(ability) !== -1 && type === "normal"
    }
    function isNewType(m) {
        return !chosenTypes[m.move.type.toLowerCase()]
    }
    function takeBest(filter) {
        let scored = attacks.filter(m => !chosenIds[m.id] && filter(m)).map(m => {
            return { entry: m, score: attackScore(m.id, m.move, isStab(m), ability, optimized) }
        })
        let pick = pickScored(scored, settings.pick, rng)
        return pick ? take(pick.entry) : false
    }

    if (!optimized) {
        // Easy: any legal attacks, then any other legal move, with no optimization.
        for (let m of shuffled(attacks, rng)) {
            if (chosen.length >= 2) break
            take(m)
        }
        for (let m of shuffled(legal, rng)) {
            if (chosen.length >= BUILD_MOVE_COUNT) break
            take(m)
        }
        return chosen
    }

    // Slots 1-2: strongest STAB moves, preferring different types.
    takeBest(m => isStab(m))
    takeBest(m => isStab(m) && isNewType(m)) || takeBest(m => isNewType(m))
    // Slot 3: coverage in a type not yet used.
    takeBest(m => isNewType(m)) || takeBest(() => true)

    // Slot 4: a utility move that suits the Pokemon, otherwise another attack.
    if (chosen.length < BUILD_MOVE_COUNT) {
        let wantsBoost = physical ? ["atk", "spe"] : special ? ["spa", "spe"] : ["atk", "spa", "spe"]
        let utility = []
        for (let m of legal) {
            if (chosenIds[m.id]) continue
            let tags = m.move.tags
            let weight = 0
            if (tags.indexOf("setup") !== -1 && m.move.category === "Status" && (m.move.boosts || []).some(b => wantsBoost.indexOf(b) !== -1)) weight = difficulty === "hard" ? 4 : 2
            else if (tags.indexOf("recovery") !== -1) weight = bulky ? 4 : 1.5
            else if (tags.indexOf("pivot") !== -1) weight = 1.5
            else if (tags.indexOf("priority") !== -1 && m.move.power >= 40) weight = 1.5
            else if (difficulty === "hard" && (tags.indexOf("hazard") !== -1 || tags.indexOf("screen") !== -1)) weight = 1
            else if (tags.indexOf("status") !== -1 && m.move.accuracy !== null && m.move.accuracy >= 85) weight = 1
            if (weight > 0) utility.push({ entry: m, weight: weight })
        }
        if (utility.length > 0 && rng() < 0.75) {
            let total = 0
            for (let u of utility) total += u.weight
            let roll = rng() * total
            for (let u of utility) {
                roll -= u.weight
                if (roll <= 0) {
                    take(u.entry)
                    break
                }
            }
        }
    }

    while (chosen.length < BUILD_MOVE_COUNT) {
        if (!takeBest(() => true)) break
    }
    // Pokemon with too few attacks (or none) are topped up from whatever else is legal.
    for (let m of shuffled(legal, rng)) {
        if (chosen.length >= BUILD_MOVE_COUNT) break
        take(m)
    }
    return chosen
}

// Fully random: any move in the game, legal for the Pokemon or not.
function generateRandomMoves(moveData, rng) {
    return shuffled(Object.keys(moveData), rng).slice(0, BUILD_MOVE_COUNT)
}

/**
 * Builds { ability, moves, item, stats } ([hp, atk, def, spa, spd, spe] base stats) for a team member as returned by generateRandomTeam.
 * The ability is chosen first because it influences move scoring. `usedItems` is shared across
 * the team so no held item repeats. `data` ({ moveData, learnsets, abilityIds }) and `rng` are
 * optional (used for testing).
 */
function generateBuild(member, difficulty, usedItems, rng, data) {
    rng = rng || Math.random
    data = data || loadBuildData()
    let learnset = resolveLearnset(member.species, member.form, data.learnsets)
    let ability = chooseAbility(learnset, member.species, difficulty, data.abilityIds, rng)
    let moves = difficulty === RANDOM_DIFFICULTY
        ? generateRandomMoves(data.moveData, rng)
        : generateMovesetFor(learnset, ability, difficulty, data.moveData, rng)
    return { ability: ability, moves: moves, item: chooseItem(difficulty, usedItems || {}, rng), stats: learnset.stats }
}

global.generateBuild = generateBuild
global.loadBuildData = loadBuildData

// Lowercase types of a catalog entry, e.g. ["water", "flying"]; empty if the species is unknown.
global.getPokemonTypes = function (speciesId, formName, data) {
    let learnset = resolveLearnset(speciesId, formName, (data || loadBuildData()).learnsets)
    return learnset ? learnset.types.map(t => String(t).toLowerCase()) : []
}

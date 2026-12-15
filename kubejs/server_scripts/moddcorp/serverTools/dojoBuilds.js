const BUILD_MOVE_COUNT = 4
const RANDOM_DIFFICULTY = "random"
const MOVE_DATA_PATH = "kubejs/config/moddcorp/move_data.json"
const LEARNSET_PATH = "kubejs/config/moddcorp/pokemon_learnsets.json"
const ABILITY_DATA_PATH = "kubejs/config/moddcorp/ability_data.json"

const ITEM_POOLS = {
    easy: [
        "cobblemon:oran_berry", "cobblemon:absorb_bulb", "cobblemon:eviolite", "cobblemon:binding_band", "cobblemon:blunder_policy", "cobblemon:cell_battery", 
        "cobblemon:deep_sea_scale", "cobblemon:deep_sea_tooth", "cobblemon:destiny_knot", "cobblemon:float_stone", "cobblemon:grip_claw", 
        "cobblemon:hard_stone", "cobblemon:iron_ball", "cobblemon:quick_claw", "cobblemon:razor_claw", "cobblemon:razor_fang", "cobblemon:ring_target", 
        "cobblemon:scope_lens", "cobblemon:shed_shell",  "cobblemon:wide_lens", "cobblemon:zoom_lens"
    ],
    normal: [
        "cobblemon:occa_berry", "cobblemon:passho_berry", "cobblemon:wacan_berry", "cobblemon:rindo_berry", "cobblemon:yache_berry", "cobblemon:chople_berry",
        "cobblemon:kebia_berry", "cobblemon:shuca_berry", "cobblemon:coba_berry", "cobblemon:tanga_berry", "cobblemon:charti_berry", "cobblemon:kasib_berry", "cobblemon:haban_berry",
        "cobblemon:colbur_berry", "cobblemon:babiri_berry", "cobblemon:roseli_berry", "cobblemon:chilan_berry", "cobblemon:lum_berry", "cobblemon:touga_berry",
        "cobblemon:enigma_berry", "cobblemon:kee_berry", "cobblemon:maranga_berry", "cobblemon:liechi_berry", "cobblemon:ganlon_berry", "cobblemon:salac_berry", "cobblemon:petaya_berry",
        "cobblemon:apicot_berry", "cobblemon:lansat_berry", "cobblemon:starf_berry", "cobblemon:micle_berry", "cobblemon:custap_berry", "cobblemon:jaboca_berry", "cobblemon:rowap_berry",
        "cobblemon:bright_powder", "cobblemon:ability_shield", "cobblemon:air_balloon", "cobblemon:covert_cloak", "cobblemon:expert_belt",
        "cobblemon:float_stone",  "cobblemon:lagging_tail", "cobblemon:loaded_dice", "cobblemon:luminous_moss", "cobblemon:muscle_band", "cobblemon:protective_pads", "cobblemon:quick_claw", 
        "cobblemon:razor_claw", "cobblemon:razor_fang", "cobblemon:red_card", "cobblemon:ring_target", "cobblemon:scope_lens", "cobblemon:shell_bell", "cobblemon:sticky_barb", 
        "cobblemon:terrain_extender", "cobblemon:throat_spray", "cobblemon:wise_glasses"
    ],
    hard: [
        "cobblemon:normal_gem", "cobblemon:fire_gem", "cobblemon:water_gem", "cobblemon:electric_gem", "cobblemon:grass_gem", "cobblemon:ice_gem", "cobblemon:fighting_gem", 
        "cobblemon:poison_gem", "cobblemon:ground_gem", "cobblemon:flying_gem", "cobblemon:psychic_gem", "cobblemon:bug_gem", "cobblemon:rock_gem", "cobblemon:ghost_gem", 
        "cobblemon:dragon_gem", "cobblemon:dark_gem", "cobblemon:steel_gem", "cobblemon:fairy_gem", "cobblemon:life_orb", "cobblemon:choice_band", 
        "cobblemon:choice_scarf", "cobblemon:choice_specs", "cobblemon:assault_vest",  "cobblemon:punching_glove",  
        "cobblemon:eject_button", "cobblemon:eject_pack", "cobblemon:expert_belt", "cobblemon:float_stone",
        "cobblemon:heavy_duty_boots", "cobblemon:loaded_dice", "cobblemon:luminous_moss", "cobblemon:protective_pads",
        "cobblemon:razor_claw", "cobblemon:razor_fang", "cobblemon:red_card", "cobblemon:room_service", "cobblemon:scope_lens",
        "cobblemon:shell_bell", "cobblemon:terrain_extender", "cobblemon:throat_spray", "cobblemon:utility_umbrella", "cobblemon:weakness_policy", "cobblemon:clear_amulet"
    ],
    shared:[
        "cobblemon:leftovers", "cobblemon:charcoal_stick", "cobblemon:sitrus_berry", "cobblemon:black_belt", "cobblemon:black_glasses", "cobblemon:dragon_fang", "cobblemon:fairy_feather", 
        "cobblemon:magnet", "cobblemon:metal_coat", "cobblemon:metronome", "cobblemon:light_clay", "cobblemon:miracle_seed", "cobblemon:mystic_water", "cobblemon:never_melt_ice", 
        "cobblemon:poison_barb", "cobblemon:sharp_beak", "cobblemon:silver_powder", "cobblemon:silk_scarf", "cobblemon:soft_sand", "cobblemon:spell_tag", "cobblemon:twisted_spoon", "cobblemon:rocky_helmet", "cobblemon:safety_goggles",
        "cobblemon:focus_sash", "cobblemon:kings_rock", "cobblemon:cheri_berry",  "cobblemon:pecha_berry", "cobblemon:chesto_berry", "cobblemon:rawst_berry", "cobblemon:aspear_berry",
        "cobblemon:persim_berry", "cobblemon:damp_rock", "cobblemon:heat_rock", "cobblemon:icy_rock", "cobblemon:smooth_rock",
    ]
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
    "selfdestruct", "memento", "healingwish", "lunardance", "finalgambit", "destinybond"]

// Extra score multipliers for individual attacks on the optimized difficulties.
const MOVE_SCORE_MULTIPLIERS = { fakeout: 3, explosion: 0.35 , mistyexplosion: 0.35, thrash: 0.7 }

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

// Picks an eligible item not yet in `usedItems` (and records it).
function chooseItem(difficulty, usedItems, rng, allowStatusBlockingItems) {
    let pool = difficulty === RANDOM_DIFFICULTY
        ? ITEM_POOLS.easy.concat(ITEM_POOLS.normal, ITEM_POOLS.hard, ITEM_POOLS.shared)
        : (ITEM_POOLS[difficulty] || []).concat(ITEM_POOLS.shared)
    let used = Object.keys(usedItems).filter(item => usedItems[item])
    let berries = used.filter(item => /_berry$/.test(item)).length
    let gems = used.filter(item => /_gem$/.test(item)).length
    let available = pool.filter((item, index) => pool.indexOf(item) === index && !usedItems[item]
        && (berries < 2 || !/_berry$/.test(item))
        && (gems < 1 || !/_gem$/.test(item))
        && (allowStatusBlockingItems !== false || STATUS_BLOCKING_ITEMS.indexOf(itemName(item)) === -1))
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

function isEligibleMove(id, move) {
    return move && EXCLUDED_MOVES.indexOf(id) === -1
        && !hasDrawback(move, "ohko") && !hasDrawback(move, "charge") && !hasDrawback(move, "fixedDamage")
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

const TYPE_BOOST_ITEMS = {
    charcoal_stick: "fire", charcoal: "fire", black_belt: "fighting", black_glasses: "dark",
    dragon_fang: "dragon", fairy_feather: "fairy", hard_stone: "rock", magnet: "electric",
    metal_coat: "steel", miracle_seed: "grass", mystic_water: "water", never_melt_ice: "ice",
    poison_barb: "poison", sharp_beak: "flying", silver_powder: "bug", silk_scarf: "normal",
    soft_sand: "ground", spell_tag: "ghost", twisted_spoon: "psychic"
}
const WEATHER_ITEM_MOVES = {
    damp_rock: ["raindance"], heat_rock: ["sunnyday"],
    icy_rock: ["hail", "snowscape"], smooth_rock: ["sandstorm"]
}
const HIGH_CRIT_MOVES = [
    "aeroblast", "aircutter", "aquacutter", "attackorder", "blazekick", "crabhammer",
    "crosschop", "crosspoison", "drillrun", "esperwing", "ivycudgel", "karatechop",
    "leafblade", "nightslash", "poisontail", "psychocut", "razorleaf", "razorwind",
    "shadowclaw", "skyattack", "slash", "snipeshot", "spacialrend", "stoneedge", "triplearrows"
]
const TRAPPING_MOVES = ["bind", "clamp", "firespin", "infestation", "magmastorm", "sandtomb", "snaptrap", "thundercage", "whirlpool", "wrap"]
const SLOW_MOVES = ["assurance", "avalanche", "payback", "revenge"]
const STATUS_BLOCKING_ITEMS = ["assault_vest", "choice_band", "choice_scarf", "choice_specs"]

function itemName(item) {
    return item ? String(item).split(":").pop() : ""
}

function moveType(move, ability) {
    if (ability === "normalize") return "normal"
    if (move.type.toLowerCase() === "normal") {
        let converted = { pixilate: "fairy", aerilate: "flying", refrigerate: "ice", galvanize: "electric" }
        if (converted[ability]) return converted[ability]
    }
    return move.type.toLowerCase()
}

// Multiplier used for both attack scores and utility-move weights.
function itemMoveMultiplier(item, moveId, move, ability) {
    let name = itemName(item)
    if (!name) return 1
    let damaging = move.category !== "Status"
    let type = moveType(move, ability)
    let multiplier = 1
    if (damaging && (TYPE_BOOST_ITEMS[name] === type || name === type + "_gem")) multiplier *= 1.3
    if (damaging && name === "life_orb") multiplier *= 1.3
    if ((name === "muscle_band" || name === "choice_band") && move.category === "Physical") multiplier *= 1.3
    if ((name === "wise_glasses" || name === "choice_specs") && move.category === "Special") multiplier *= 1.3
    if (name === "punching_glove" && hasFlag(move, "punch")) multiplier *= 1.3
    if (name === "throat_spray" && hasFlag(move, "sound")) multiplier *= 1.3
    if (name === "loaded_dice" && move.hits && move.hits[0] === 2 && move.hits[1] === 5 && ability !== "skilllink") multiplier *= 4.5 / 3.1
    if (name === "loaded_dice" && ["populationbomb", "tripleaxel", "triplekick"].indexOf(moveId) !== -1) multiplier *= 1.3
    if ((name === "scope_lens" || name === "razor_claw") && HIGH_CRIT_MOVES.indexOf(moveId) !== -1) multiplier *= 1.3
    if ((name === "lagging_tail" || name === "iron_ball") && SLOW_MOVES.indexOf(moveId) !== -1) multiplier *= 1.6
    if (name === "iron_ball" && moveId === "gyroball") multiplier *= 1.6
    if ((name === "binding_band" || name === "grip_claw") && TRAPPING_MOVES.indexOf(moveId) !== -1) multiplier *= 1.5
    if ((name === "wide_lens" || name === "zoom_lens") && move.accuracy !== null && move.accuracy < 100) multiplier *= 1.15
    if (WEATHER_ITEM_MOVES[name] && WEATHER_ITEM_MOVES[name].indexOf(moveId) !== -1) multiplier *= 4
    if (name === "terrain_extender" && move.category === "Status" && move.tags.indexOf("terrain") !== -1) multiplier *= 4
    if (name === "light_clay" && move.tags.indexOf("screen") !== -1) multiplier *= 4
    if (/_berry$/.test(name) && moveId === "recycle") multiplier *= 4
    return multiplier
}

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

function attackScore(moveId, move, stab, ability, optimized, item) {
    let hits = optimized ? expectedHits(move, ability) : expectedHits(move, null)
    let power = moveId === "gyroball" && itemName(item) === "iron_ball" ? 80 : move.power
    let score = power * hits * accuracyFactor(move, optimized ? ability : null)
    if (stab) score *= ability === "adaptability" && optimized ? 2 : 1.5
    if (hasDrawback(move, "recharge")) score *= 0.5
    if (hasDrawback(move, "selfDebuff") && !(optimized && ability === "contrary")) score *= 0.8
    if (hasDrawback(move, "recoil") && !(optimized && ability === "rockhead")) score *= 0.85
    if (move.effectChance) score *= 1 + Math.min(move.effectChance, 30) / 300
    if (optimized) score *= abilityMoveMultiplier(ability, move)
    score *= itemMoveMultiplier(item, moveId, move, optimized ? ability : null)
    if (MOVE_SCORE_MULTIPLIERS[moveId]) score *= MOVE_SCORE_MULTIPLIERS[moveId]
    return score
}

// ---------------------------------------------------------------------------------------------
// Moveset generation
// ---------------------------------------------------------------------------------------------

const PHYSICAL_ABILITIES = ["hugepower", "purepower", "gorillatactics", "guts"]

function generateMovesetFor(learnset, ability, difficulty, moveData, rng, item) {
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
        if (isEligibleMove(id, move)
            && !(move.category === "Status" && STATUS_BLOCKING_ITEMS.indexOf(itemName(item)) !== -1)) {
            legal.push({ id: id, move: move })
        }
    }

    let damaging = legal.filter(m => (m.move.tags.indexOf("damage") !== -1 && m.move.power * expectedHits(m.move, null) >= 40)
        || (m.id === "gyroball" && itemName(item) === "iron_ball"))
    let preferred = damaging.filter(m => physical ? m.move.category === "Physical" : special ? m.move.category === "Special" : true)
    let attacks = preferred.length >= 2 ? preferred : damaging
    for (let m of damaging) {
        if (attacks.indexOf(m) === -1 && itemMoveMultiplier(item, m.id, m.move, ability) > 1) attacks.push(m)
    }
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
            return { entry: m, score: attackScore(m.id, m.move, isStab(m), ability, optimized, item) }
        })
        let pick = pickScored(scored, settings.pick, rng)
        return pick ? take(pick.entry) : false
    }

    if (!optimized) {
        // Easy keeps random selection, but favors moves that benefit from its item.
        let takeItemWeighted = (moves, limit) => {
            let remaining = moves.filter(m => !chosenIds[m.id])
            while (remaining.length > 0 && chosen.length < limit) {
                let weights = remaining.map(m => itemMoveMultiplier(item, m.id, m.move, ability))
                let total = weights.reduce((sum, weight) => sum + weight, 0)
                let roll = rng() * total
                let index = 0
                while (index < weights.length - 1 && (roll -= weights[index]) >= 0) index++
                take(remaining.splice(index, 1)[0])
            }
        }
        takeItemWeighted(attacks, 2)
        takeItemWeighted(legal, BUILD_MOVE_COUNT)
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
            let itemMultiplier = itemMoveMultiplier(item, m.id, m.move, ability)
            if (itemMultiplier > 1 && m.move.category === "Status") weight = Math.max(weight, 1)
            weight *= itemMultiplier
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
 * Ability and item are chosen before moves because they influence scoring. `usedItems` is shared across
 * the team so held items remain unique and respect the berry and gem limits. `data`
 * ({ moveData, learnsets, abilityIds }) and `rng` are optional (used for testing).
 */
function generateBuild(member, difficulty, usedItems, rng, data) {
    rng = rng || Math.random
    data = data || loadBuildData()
    let learnset = resolveLearnset(member.species, member.form, data.learnsets)
    let ability = chooseAbility(learnset, member.species, difficulty, data.abilityIds, rng)
    let allowStatusBlockingItems = difficulty === RANDOM_DIFFICULTY || learnset.moves.some(id => {
        let move = data.moveData[id]
        return isEligibleMove(id, move) && move.category !== "Status"
    })
    let item = chooseItem(difficulty, usedItems || {}, rng, allowStatusBlockingItems)
    let moves = difficulty === RANDOM_DIFFICULTY
        ? generateRandomMoves(data.moveData, rng)
        : generateMovesetFor(learnset, ability, difficulty, data.moveData, rng, item)
    return { ability: ability, moves: moves, item: item, stats: learnset.stats }
}

global.generateBuild = generateBuild
global.loadBuildData = loadBuildData

// Lowercase types of a catalog entry, e.g. ["water", "flying"]; empty if the species is unknown.
global.getPokemonTypes = function (speciesId, formName, data) {
    let learnset = resolveLearnset(speciesId, formName, (data || loadBuildData()).learnsets)
    return learnset ? learnset.types.map(t => String(t).toLowerCase()) : []
}

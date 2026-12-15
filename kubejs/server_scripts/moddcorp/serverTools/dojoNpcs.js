const difficulties = {easy: {avg: 400, max: 2400}, normal: {avg: 500, max: 3000}, hard: {avg: 600, max: 3600}}
const randomizeForms = ["cobblemon:unown", "cobblemon:vivillon", 
    "cobblemon:tatsugiri", "cobblemon:squawkabilly", "cobblemon:pumpkaboo", 
    "cobblemon:gourgeist", "cobblemon:florges", "cobblemon:floette", "cobblemon:flabebe",
    "cobblemon:deerling", "cobblemon:alcremie", "cobblemon:sawsbuck", "cobblemon:basculin",
    "cobblemon:shellos", "cobblemon:gastrodon"]

const TEAM_SIZE = 6
const BST_SPREAD = 70 // std deviation (in BST) of the pick weighting around the per-slot target
const CATALOG_PATH = "kubejs/config/moddcorp/available_pokemon.json"

let pokemonCandidates = null
let pokemonCatalog = null

function loadPokemonCatalog() {
    if (pokemonCatalog) return pokemonCatalog
    let JsonIO = Java.loadClass("dev.latvian.mods.kubejs.util.JsonIO")
    let KubeJSMain = Java.loadClass("dev.latvian.mods.kubejs.KubeJS")
    let path = KubeJSMain.getGameDirectory()["resolve(java.lang.String)"](CATALOG_PATH)
    pokemonCatalog = JSON.parse(String(JsonIO.readString(path)))
    return pokemonCatalog
}
global.loadPokemonCatalog = loadPokemonCatalog

// Each candidate is one pickable species/form. All cosmetic forms of a randomizeForms species
// collapse into a single candidate so those species are not overrepresented.
function loadPokemonCandidates() {
    if (pokemonCandidates) return pokemonCandidates
    pokemonCandidates = buildPokemonCandidates(loadPokemonCatalog().pokemon)
    return pokemonCandidates
}

function buildPokemonCandidates(entries) {
    let candidates = []
    let grouped = {}
    for (let entry of entries) {
        if (randomizeForms.indexOf(entry.species) === -1) {
            candidates.push({ bst: entry.bst, variants: [entry] })
        } else if (grouped[entry.species]) {
            grouped[entry.species].variants.push(entry)
        } else {
            grouped[entry.species] = { bst: entry.bst, variants: [entry] }
            candidates.push(grouped[entry.species])
        }
    }
    return candidates
}

function pickFromCandidates(candidates, target, maxBst, usedSpecies, rng) {
    let total = 0
    let weighted = []
    for (let c of candidates) {
        if (c.bst > maxBst || usedSpecies[c.variants[0].species]) continue
        let z = (c.bst - target) / BST_SPREAD
        let w = Math.exp(-0.5 * z * z) + 1e-6
        total += w
        weighted.push({ c: c, w: w })
    }
    if (weighted.length === 0) return null
    let roll = rng() * total
    for (let item of weighted) {
        roll -= item.w
        if (roll <= 0) return item.c
    }
    return weighted[weighted.length - 1].c
}


function generateRandomTeam(difficulty, candidates, rng, buildData, teamSize, options) {
    options = options || {}
    let isRandom = difficulty === "random"
    let diff = difficulties[difficulty]
    if (!diff && !isRandom) return null
    let size = Math.max(1, Math.min(TEAM_SIZE, Math.floor(teamSize) || TEAM_SIZE))
    // A smaller team loses one average-BST Pokemon's worth of max BST per missing member.
    let maxTotal = diff ? diff.max - diff.avg * (TEAM_SIZE - size) : 0
    let avg = diff ? diff.avg : 0
    if (diff && options.bst && options.bst.avg > 0 && options.bst.max > 0) {
        avg = Number(options.bst.avg)
        maxTotal = Number(options.bst.max)
    }
    candidates = candidates || loadPokemonCandidates()
    if (options.type) {
        let wanted = String(options.type).toLowerCase()
        let data = buildData || global.loadBuildData()
        candidates = candidates.filter(c => global.getPokemonTypes(c.variants[0].species, c.variants[0].form, data).indexOf(wanted) !== -1)
        buildData = data
    }
    rng = rng || Math.random

    if (options.limitLegendary && !Array.isArray(global.legendaryPokemon)) {
        throw new Error("Cannot generate a limited team without global.legendaryPokemon")
    }
    let legendarySpecies = {}
    if (options.limitLegendary) global.legendaryPokemon.forEach(species => { legendarySpecies[String(species)] = true })
    let isLegendary = species => !!legendarySpecies[String(species).split(":").pop()]
    let minBst = candidates.reduce((m, c) => Math.min(m, c.bst), Infinity)
    let team = []
    let used = {}
    let usedItems = {}
    let sum = 0
    let hasLegendary = false
    for (let slot = 0; slot < size; slot++) {
        let eligible = hasLegendary ? candidates.filter(c => !isLegendary(c.variants[0].species)) : candidates
        let choice
        if (isRandom || options.uniformSpecies) {
            let open = eligible.filter(c => !used[c.variants[0].species])
            choice = open.length > 0 ? open[Math.floor(rng() * open.length)] : null
        } else {
            let left = size - slot
            let target = (avg * size - sum) / left
            // Leave room for the remaining slots to be filled with the weakest candidate.
            let weakest = hasLegendary ? eligible.reduce((m, c) => Math.min(m, c.bst), Infinity) : minBst
            let maxBst = maxTotal - sum - weakest * (left - 1)
            choice = pickFromCandidates(eligible, target, maxBst, used, rng)
        }
        if (!choice) break
        let variant = choice.variants[Math.floor(rng() * choice.variants.length)]
        if (isLegendary(variant.species)) hasLegendary = true
        used[variant.species] = true
        sum += variant.bst
        let member = { species: variant.species, name: variant.name, form: variant.form, aspects: variant.aspects.slice(), bst: variant.bst }
        let build = global.generateBuild(member, difficulty, usedItems, rng, buildData)
        member.ability = build.ability
        member.moves = build.moves
        member.item = build.item
        member.stats = build.stats
        team.push(member)
    }
    return team
}

global.generateRandomTeam = generateRandomTeam

/**
 * Sums the base stat totals of every Pokemon in the player's party and returns
 * { total, count, avg, max } where avg = total / count and max = total. Pass it as `options.bst`
 * with teamSize = count to build a team scaled to the player. Returns null for an empty party.
 */
global.getPlayerBstProfile = function (player) {
    let party = global.getPlayerParty(player)
    let total = 0
    let count = 0
    if (party) party.forEach(pokemon => {
        let sum = 0
        pokemon.getForm().getBaseStats().values().forEach(value => { sum += Number(value) })
        total += sum
        count++
    })
    if (count === 0) return null
    return { total: total, count: count, avg: Math.round(total / count), max: total }
}
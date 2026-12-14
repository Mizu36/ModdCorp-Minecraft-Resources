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

// Each candidate is one pickable species/form. All cosmetic forms of a randomizeForms species
// collapse into a single candidate so those species are not overrepresented.
function loadPokemonCandidates() {
    if (pokemonCandidates) return pokemonCandidates
    let JsonIO = Java.loadClass("dev.latvian.mods.kubejs.util.JsonIO")
    let KubeJSMain = Java.loadClass("dev.latvian.mods.kubejs.KubeJS")
    let path = KubeJSMain.getGameDirectory()["resolve(java.lang.String)"](CATALOG_PATH)
    let catalog = JSON.parse(String(JsonIO.readString(path)))
    pokemonCandidates = buildPokemonCandidates(catalog.pokemon)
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

/**
 * Builds a random team for the given difficulty ("easy" | "normal" | "hard" | "random").
 * Easy/normal/hard: no duplicate species, team BST never exceeds the difficulty max, and each
 * slot targets the BST still needed to reach the difficulty average. "random" ignores BST and
 * picks any available Pokemon. Each member also gets an ability, moves and a held item from
 * generateBuild. Returns an array of { species, name, form, aspects, bst, ability, moves, item, stats },
 * or null if the difficulty is unknown.
 * `candidates`, `rng` and `buildData` are optional (used for testing).
 */
function generateRandomTeam(difficulty, candidates, rng, buildData) {
    let isRandom = difficulty === "random"
    let diff = difficulties[difficulty]
    if (!diff && !isRandom) return null
    candidates = candidates || loadPokemonCandidates()
    rng = rng || Math.random

    let minBst = candidates.reduce((m, c) => Math.min(m, c.bst), Infinity)
    let team = []
    let used = {}
    let usedItems = {}
    let sum = 0
    for (let slot = 0; slot < TEAM_SIZE; slot++) {
        let choice
        if (isRandom) {
            let open = candidates.filter(c => !used[c.variants[0].species])
            choice = open.length > 0 ? open[Math.floor(rng() * open.length)] : null
        } else {
            let left = TEAM_SIZE - slot
            let target = (diff.avg * TEAM_SIZE - sum) / left
            // Leave room for the remaining slots to be filled with the weakest candidate.
            let maxBst = diff.max - sum - minBst * (left - 1)
            choice = pickFromCandidates(candidates, target, maxBst, used, rng)
        }
        if (!choice) break
        let variant = choice.variants[Math.floor(rng() * choice.variants.length)]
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
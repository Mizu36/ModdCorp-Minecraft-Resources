console.info("[MODDCORP] npcTournament.js loaded")

// Tournament arena and battles.

// Tournament NPC battles use level-50 teams; normal uses the trainer's pool.
const NPC_DUEL_KEY = "moddcorp_npc_duel"
const NPC_DUEL_MUSIC = "moddcorp:npc_duel_player_battle"
const NPC_DUEL_MUSIC_LENGTH_MS = 984700
// npc is the PNG name without its extension in config/easy_npc/skin/<model>.
const NPC_DUEL_ROSTER = {
    shino:    { npc: "gym_leader_bug_shino", model: "humanoid", scale: 1.1, showHelmet: true, type: "bug", encounter: "shino_cameo" },
    ashley:   { npc: "gym_leader_ground_ashley", model: "humanoid_slim", type: "ground", encounter: "ashley_cameo" },
    kamiya:   { npc: "gym_leader_water_kamiya", model: "humanoid_slim", type: "water", encounter: "kamiya_cameo" },
    kinoko:   { npc: "gym_leader_poison_kinoko", model: "humanoid_slim", type: "poison", encounter: "kinoko_cameo" },
    tim:      { npc: "gym_leader_fire_tim", model: "humanoid", scale: 1.1, showHelmet: true, type: "fire", encounter: "tim_cameo" },
    voltaire: { npc: "gym_leader_electric_voltaire", model: "humanoid", scale: 1.1, showHelmet: true, type: "electric", encounter: "voltaire_cameo" },
    glacia:   { npc: "gym_leader_ice_glacia", model: "humanoid_slim", type: "ice", encounter: "glacia_cameo" },
    maddie:   { npc: "gym_leader_normal_maddie", model: "humanoid_slim", type: "normal", encounter: "maddie_cameo" },
    chigusa:  { npc: "elite_four_grass_chigusa", model: "humanoid_slim", type: "grass", encounter: "chigusa_cameo" },
    acerola:  { npc: "elite_four_ghost_acerola", model: "humanoid_slim", type: "ghost", encounter: "acerola_cameo" },
    silas:    { npc: "elite_four_steel_silas", model: "humanoid", scale: 1.1, showHelmet: true, type: "steel", encounter: "silas_cameo" },
    ragnar:   { npc: "elite_four_dragon_ragnar", model: "humanoid", scale: 1.1, showHelmet: true, type: "dragon", encounter: "ragnar_cameo" },
    mizu:     { npc: "champion_mizu", model: "humanoid_slim", type: null, encounter: "mizu_cameo" },
    archie:   { npc: "cameo_archie", model: "humanoid", type: "water", encounter: "archie_cameo" },
    greevil:  { npc: "cameo_greevil", model: "humanoid", type: null, encounter: "greevil_cameo" },
    giovanni: { npc: "cameo_giovanni", model: "humanoid", type: "ground", encounter: "giovanni_cameo" },
    cyrus:    { npc: "cameo_cyrus", model: "humanoid_slim", type: null, encounter: "cyrus_cameo" },
    evice:    { npc: "cameo_evice", model: "humanoid", type: null, encounter: "evice_cameo" },
    ghetsis:  { npc: "cameo_ghetsis", model: "humanoid", type: null, encounter: "ghetsis_cameo" },
    maxie:    { npc: "cameo_maxie", model: "humanoid_slim", type: "fire", encounter: "maxie_cameo" },
    n:        { npc: "cameo_n", model: "humanoid", type: null, encounter: "n_cameo" },
    lysandre: { npc: "cameo_lysandre", model: "humanoid", type: null, encounter: "lysandre_cameo" },
    guzma:    { npc: "cameo_guzma", model: "humanoid", type: null, encounter: "guzma_cameo" },
    lusamine: { npc: "cameo_lusamine", model: "humanoid_slim", type: null, encounter: "lusamine_cameo" },
    rose:     { npc: "cameo_rose", model: "humanoid", type: null, encounter: "rose_cameo" },
    sada:     { npc: "cameo_sada", model: "humanoid_slim", type: null, encounter: "sada_cameo" },
    turo:     { npc: "cameo_turo", model: "humanoid_slim", type: null, encounter: "turo_cameo" },
    housenka:  { npc: "housenka", model: "humanoid_slim", type: null, encounter: "housenka_cameo" },
    kaguya:   { npc: "kaguya", model: "humanoid_slim", type: null, encounter: "kaguya_cameo" },
    reika:    { npc: "reika", model: "humanoid_slim", type: null, encounter: "reika_cameo" },
    ume:      { npc: "ume", model: "humanoid_slim", type: null, encounter: "ume_cameo" },
    darya:    { npc: "master_darya", model: "humanoid_slim", type: null, encounter: "darya_cameo" },
    ember:    { npc: "master_ember", model: "humanoid_slim", type: null, encounter: "ember_cameo" },
    hanaori:  { npc: "master_hanaori", model: "humanoid_slim", type: null, encounter: "hanaori_cameo" },
    verity:    { npc: "master_verity", model: "humanoid_slim", type: null, encounter: "verity_cameo" },
    farm:     { npc: "master_farm", model: "humanoid", type: null, encounter: "farm_cameo" },
    lucian:   { npc: "master_lucian", model: "humanoid", type: null, encounter: "lucian_cameo" },
    morimoto: { npc: "master_morimoto", model: "humanoid", type: null, encounter: "morimoto_cameo" },
    oaken:    { npc: "master_oaken", model: "humanoid", type: null, encounter: "oaken_cameo" },
    willice:   { npc: "master_willice", model: "humanoid", type: null, encounter: "willice_cameo" },
    nyle:     { npc: "mayor_nyle", model: "humanoid_slim", type: null, encounter: "nyle_cameo" },
    ado:      { npc: "record", model: "humanoid_slim", type: null, encounter: "ado_cameo" }
}
// Entries use species|form when a specific non-standard form is required.
const NPC_POKEMON_POOLS = {
    shino: ["ariados", "galvantula", "spidops", "araquanid", "ribombee", "vikavolt", "heracross", "scolipede", "volcarona", "butterfree", "vivillon", "frosmoth", "orbeetle", "lokix", "leavanny", "shuckle", "ninjask", "dachsbun", "pinsir"],
    ashley: ["flygon", "clodsire", "krookodile", "sandslash", "hippowdon", "gliscor", "excadrill", "golurk", "sandaconda", "runerigus", "donphan", "vibrava", "rotom|Heat", "heliolisk", "dugtrio|Alola", "garchomp", "palossand", "cacturne", "torkoal", "vikavolt"],
    kamiya: ["milotic", "primarina", "lapras", "vaporeon", "kingdra", "lumineon", "gorebyss", "lanturn", "alomomola", "floatzel", "azumarill", "samurott|Hisui", "slowking", "empoleon", "wishiwashi", "dewgong", "dragalge", "froslass", "gardevoir"],
    kinoko: ["breloom", "amoonguss", "toedscruel", "shiinotic", "parasect", "vileplume", "victreebel", "roserade", "glimmora", "toxtricity", "cacturne", "jumpluff", "lurantis", "scolipede", "polteageist", "poltchageist"],
    tim: ["arcanine", "typhlosion", "houndoom", "volcarona", "chandelure", "magmortar", "darmanitan", "coalossal", "centiskorch", "skeledirge", "ceruledge", "armarouge", "incineroar", "blaziken", "infernape", "arcanine|Hisui", "torkoal", "camerupt", "turtonator", "rotom|Heat"],
    voltaire: ["jolteon", "electrode", "raichu|Alola", "manectric", "luxray", "electivire", "zebstrika", "boltund", "pawmot", "kilowattrel", "vikavolt", "rotom|Wash", "eelektross", "magnezone", "toxtricity", "dracozolt", "noivern", "aerodactyl", "sneasler", "accelgor"],
    glacia: ["froslass", "frosmoth", "glaceon", "aurorus", "lapras", "ninetales|Alola", "weavile", "baxcalibur", "cetitan", "mamoswine", "beartic", "avalugg", "cryogonal", "eiscue", "dewgong", "empoleon", "kingdra", "milotic", "gardevoir", "chandelure"],
    maddie: ["delcatty", "meowstic", "persian", "purugly", "pyroar", "liepard", "zoroark", "indeedee", "audino", "cinccino", "furret", "grafaiai", "maushold", "sawsbuck", "staraptor", "braviary", "obstagoon", "exploud", "porygonz", "drampa"],
    chigusa: ["lilligant", "eldegoss", "roserade", "tsareena", "appletun", "whimsicott", "shiinotic", "amoonguss", "breloom", "trevenant", "torterra", "meganium", "venusaur", "serperior", "leafeon", "sawsbuck", "abomasnow", "ferrothorn", "hydrapple", "lurantis"],
    acerola: ["mimikyu", "mismagius", "banette", "drifblim", "chandelure", "gourgeist", "trevenant", "dusknoir", "froslass", "jellicent", "cofagrigus", "polteageist", "sinistcha", "houndstone", "palossand", "cursola", "dragapult", "sableye", "spiritomb"],
    silas: ["metagross", "aggron", "bisharp", "kingambit", "aegislash", "corviknight", "escavalier", "empoleon", "lucario", "excadrill", "bastiodon", "duraludon", "archaludon", "magnezone", "klinklang", "scizor", "copperajah", "revavroom", "perrserker"],
    ragnar: ["salamence", "dragonite", "garchomp", "haxorus", "hydreigon", "goodra", "dragapult", "baxcalibur", "kingdra", "kommoo", "noivern", "druddigon", "turtonator", "drampa", "duraludon", "archaludon", "flygon", "dragalge", "tyrantrum", "cyclizar"],
    mizu: ["froslass", "victini", "tyranitar", "walrein", "raichu|Alola", "aegislash", "dragapult", "kingambit", "skeledirge", "luxray", "glaceon", "sylveon", "metagross", "appletun", "gallade", "ironvaliant", "dragonite", "gliscor", "cramorant", "crawdaunt", "ducklett"],
    archie: ["sharpedo", "crawdaunt", "kingdra", "gyarados", "tentacruel", "wailord", "walrein", "milotic", "huntail", "gorebyss", "toxapex", "barbaracle", "araquanid", "drednaw", "barraskewda", "palafin", "overqwil", "jellicent", "dhelmise"],
    greevil: ["tyranitar", "houndoom", "absol", "salamence", "metagross", "flygon", "aggron", "armaldo", "claydol", "walrein", "dusclops", "banette", "cacturne", "sharpedo", "camerupt", "glalie", "drapion", "weavile", "krookodile", "hydreigon"],
    giovanni: ["nidoking", "nidoqueen", "rhyperior", "dugtrio", "persian", "kangaskhan", "tauros", "golem", "steelix", "mamoswine", "krookodile", "hippowdon", "gliscor", "excadrill", "golurk", "drapion", "garchomp"],
    cyrus: ["weavile", "honchkrow", "houndoom", "mismagius", "bronzong", "toxicroak", "drapion", "magnezone", "electivire", "dusknoir", "froslass", "absol", "bisharp", "hydreigon", "chandelure", "aegislash", "metagross", "zoroark", "malamar", "gholdengo"],
    evice: ["tyranitar", "metagross", "salamence", "absol", "houndoom", "aggron", "flygon", "armaldo", "claydol", "walrein", "machamp", "hariyama", "dusclops", "banette", "glalie", "camerupt", "milotic", "scizor", "rhyperior", "hydreigon"],
    ghetsis: ["hydreigon", "cofagrigus", "bisharp", "jellicent", "eelektross", "bouffalant", "seismitoad", "drapion", "toxicroak", "chandelure", "golurk", "escavalier", "accelgor", "reuniclus", "krookodile", "braviary", "mandibuzz", "malamar", "kingambit", "gholdengo"],
    maxie: ["camerupt", "torkoal", "flygon", "claydol", "solrock", "rhyperior", "excadrill", "mamoswine", "houndoom", "magcargo", "coalossal", "arcanine", "krookodile", "gliscor", "golurk", "turtonator", "garganacl", "sandslash"],
    n: ["zoroark", "archeops", "carracosta", "vanilluxe", "klinklang", "sawsbuck", "stoutland", "gigalith", "escavalier", "accelgor", "reuniclus", "cofagrigus", "jellicent", "eelektross", "braviary", "mandibuzz", "golurk", "chandelure", "bisharp"],
    lysandre: ["pyroar", "gyarados", "honchkrow", "houndoom", "aegislash", "volcarona", "mienshao", "malamar", "bisharp", "drapion", "chandelure", "absol", "zoroark", "krookodile", "scizor", "kingambit", "ceruledge", "grimmsnarl", "florges", "furfrou"],
    guzma: ["golisopod", "araquanid", "vikavolt", "scizor", "pinsir", "heracross", "yanmega", "durant", "escavalier", "accelgor", "galvantula", "crustle", "scolipede", "leavanny", "lokix", "kleavor", "forretress", "volcarona", "frosmoth", "ribombee"],
    lusamine: ["clefable", "lilligant", "mismagius", "milotic", "bewear", "gardevoir", "froslass", "glaceon", "primarina", "tsareena", "salazzle", "gothitelle", "ninetales", "lopunny", "furfrou", "roserade", "florges", "alcremie", "hatterene", "delcatty"],
    rose: ["copperajah", "ferrothorn", "escavalier", "perrserker", "klinklang", "coalossal", "duraludon", "corviknight", "aegislash", "bronzong", "magnezone", "metagross", "aggron", "steelix", "excadrill", "revavroom", "electivire", "ampharos", "rotom", "toxtricity"],
    sada: ["screamtail", "fluttermane", "slitherwing", "sandyshocks", "roaringmoon", "walkingwake", "tyrantrum", "aurorus", "archeops", "rampardos", "bastiodon", "cradily", "armaldo", "carracosta", "kabutops", "aerodactyl", "mamoswine", "krookodile", "haxorus"],
    turo: ["ironvaliant", "ironmoth", "ironthorns", "ironbundle", "metagross", "magnezone", "klinklang", "porygonz", "rotom|Fan", "revavroom", "archaludon", "duraludon", "electivire", "eelektross", "orbeetle", "beheeyem", "dragapult", "gholdengo", "scizor", "aegislash"],
    housenka: ["milotic", "lopunny", "tsareena", "salazzle", "gardevoir", "primarina", "roserade", "ninetales", "delphox", "florges", "gothitelle", "meowscarada", "orbeetle", "espeon", "persian", "froslass", "lilligant", "vespiquen", "mawile"],
    kaguya: ["froslass", "weavile", "glaceon", "ninetales|Alola", "frosmoth", "cetitan", "avalugg", "aurorus", "baxcalibur", "mamoswine", "beartic", "dewgong", "cryogonal", "eiscue", "gothitelle", "serperior", "tsareena", "malamar", "kingambit", "hatterene"],
    reika: ["smeargle", "primarina", "quaquaval", "kricketune", "chatot", "mrrime", "chimecho", "roserade", "vivillon", "furfrou", "sinistcha", "polteageist", "delphox", "gothitelle", "meowscarada", "bellossom", "ludicolo", "altaria", "serperior"],
    ume: ["blissey", "audino", "wigglytuff", "clefable", "togekiss", "sylveon", "meganium", "comfey", "florges", "bellossom", "cherrim", "appletun", "goodra", "dragonite", "altaria", "arcanine", "ampharos", "dachsbun", "indeedee", "bewear"],
    darya: ["flygon", "krookodile", "gliscor", "hippowdon", "claydol", "golurk", "palossand", "runerigus", "sigilyph", "cofagrigus", "cacturne", "cradily", "armaldo", "archeops", "aerodactyl", "tyrantrum", "relicanth", "donphan", "heliolisk", "mandibuzz"],
    ember: ["mismagius", "hatterene", "delphox", "alcremie", "gardevoir", "whimsicott", "shiinotic", "chandelure", "banette", "gourgeist", "clefable", "togekiss", "florges", "meowscarada", "polteageist", "sinistcha", "froslass", "sableye", "mimikyu", "jynx"],
    hanaori: ["vespiquen", "tsareena", "milotic", "froslass", "ninetales|Alola", "gardevoir", "hatterene", "roserade", "primarina", "serperior", "gothitelle", "meowscarada", "lilligant|Hisui", "lopunny", "salazzle", "delphox", "chandelure", "kingambit", "florges"],
    verity: ["togekiss", "gardevoir", "florges", "clefable", "chimecho", "xatu", "sigilyph", "indeedee", "blissey", "audino", "comfey", "meganium", "bellossom", "altaria", "gothitelle", "musharna", "hatterene", "lunatone", "solrock", "espeon"],
    farm: ["miltank", "tauros", "bouffalant", "dubwool", "mudsdale", "gogoat", "sawsbuck", "stoutland", "rapidash", "arcanine", "ampharos", "pyroar", "ursaluna", "wyrdeer", "tropius", "appletun", "eldegoss", "vespiquen", "donphan", "leavanny"],
    lucian: ["pyroar", "persian", "cinccino", "milotic", "lapras", "kingdra", "primarina", "palafin", "alcremie", "florges", "tsareena", "gholdengo", "rotom", "indeedee", "orbeetle", "espeon", "altaria", "delphox", "sylveon", "golisopod"],
    morimoto: ["breloom", "chesnaught", "torterra", "trevenant", "roserade", "shiftry", "cacturne", "lurantis", "decidueye", "appletun", "ferrothorn", "gallade", "lucario", "mienshao", "machamp", "hariyama", "falinks", "hawlucha", "kommoo"],
    oaken: ["abomasnow", "beartic", "mamoswine", "avalugg", "cetitan", "baxcalibur", "weavile", "frosmoth", "glaceon", "walrein", "crabominable", "sandslash|Alola", "darmanitan|Galar", "kleavor", "trevenant", "sawsbuck", "torterra", "haxorus", "ursaluna", "decidueye|Hisui"],
    willice: ["sudowoodo", "trevenant", "torterra", "abomasnow", "exeggutor", "exeggutor|Alola", "shiftry", "tropius", "sawsbuck", "leafeon", "meganium", "decidueye", "arboliva", "appletun", "hydrapple", "ferrothorn", "forretress", "brambleghast", "cradily", "gourgeist"],
    nyle: ["milotic", "lapras", "azumarill", "kingdra", "lanturn", "pelipper", "walrein", "slowking", "golduck", "starmie", "ampharos", "rotom|Mow", "corviknight", "stoutland", "arboliva", "appletun", "alcremie", "dachsbun", "eldegoss", "dubwool"],
    ado: ["zoroark", "mimikyu", "absol", "toxtricity", "chandelure", "mismagius", "loudred", "noivern", "primarina", "hatterene", "ceruledge", "meowscarada", "bisharp", "gothitelle", "obstagoon", "skeledirge", "porygonz", "banette", "delphox"]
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
        server.runCommandSilent(`stopsound ${player.username} music`)
        server.runCommandSilent(`stopsound ${player.username} record`)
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
        if (entry.spawned === false) return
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
    if (!encounter) throw new Error("Missing league encounter " + info.encounter)
    return encounter.displayName || info.npc
}

function npcDuelPoolCandidates(key, catalog) {
    let pool = NPC_POKEMON_POOLS[key]
    if (!pool || !pool.length) throw new Error("Missing Pokémon pool for " + key)
    let candidates = []
    let entries = catalog.pokemon.concat(catalog.review || [])
    for (let identifier of pool) {
        let parts = identifier.split("|")
        let form = parts.length === 2 ? parts[1] : "Standard"
        let matches = entries.filter(entry => entry.species === "cobblemon:" + parts[0] && entry.form === form)
        if (parts.length > 2 || matches.length !== 1) throw new Error("Invalid Pokémon pool entry for " + key + ": " + identifier)
        let entry = matches[0]
        candidates.push({ bst: entry.bst, variants: [entry] })
    }
    return candidates
}

function npcDuelTerminalCandidates(catalog) {
    let registry = Java.loadClass("com.cobblemon.mod.common.api.pokemon.PokemonSpecies").INSTANCE
    let HashSet = Java.loadClass("java.util.HashSet")
    let JavaString = Java.loadClass("java.lang.String")
    let speciesById = {}
    let grouped = {}
    let candidates = []
    for (let entry of catalog.pokemon) {
        let species = speciesById[entry.species]
        if (!species) {
            species = registry.getByIdentifier(new NpcDuelResource(entry.species))
            if (!species) throw new Error("Catalog species is missing from the registry: " + entry.species)
            speciesById[entry.species] = species
        }
        let aspects = new HashSet()
        entry.aspects.forEach(aspect => aspects.add(new JavaString(String(aspect))))
        let form = species.getForm(aspects)
        if (!form) throw new Error("Cannot resolve form for " + entry.species + ": " + entry.form)
        if (!form.getEvolutions().isEmpty()) continue
        if (!grouped[entry.species]) {
            grouped[entry.species] = { bst: entry.bst, variants: [] }
            candidates.push(grouped[entry.species])
        }
        grouped[entry.species].variants.push(entry)
    }
    return candidates
}

function npcDuelTeam(key, info, mode, candidates) {
    let catalog = global.loadPokemonCatalog()
    candidates = candidates || (mode === "normal" ? npcDuelPoolCandidates(key, catalog) : npcDuelTerminalCandidates(catalog))
    let team = global.generateRandomTeam("hard", candidates, null, null, 6, { uniformSpecies: true })
    if (!team || team.length !== 6) throw new Error("Could not generate six Pokémon for " + info.npc)
    global.prepareRandomBattleTeam(team, "hard")
    team.forEach(member => {
        member.spread = {
            ivs: { hp: 31, attack: 31, defence: 31, special_attack: 31, special_defence: 31, speed: 31 },
            evs: { hp: 0, attack: 0, defence: 0, special_attack: 0, special_defence: 0, speed: 0 }
        }
    })
    return team
}

function npcDuelImport(server, spot, preset, id) {
    let command = `execute in ${spot.dimension} run easy_npc preset import custom ${preset} ${spot.x} ${spot.y} ${spot.z} ${id}`
    if (Number(server.runCommandSilent(command)) < 1) throw new Error("Preset import failed: " + preset)
}

function npcDuelSpawn(server, spot, info, id) {
    if (!["humanoid", "humanoid_slim"].includes(info.model) || !/^[a-z0-9_]+$/.test(info.npc)) {
        throw new Error("Invalid NPC model or skin for " + info.npc)
    }
    let size = info.scale == null ? 1 : Number(info.scale)
    if (!isFinite(size) || size <= 0) throw new Error("Invalid NPC scale for " + info.npc)
    let skinName = info.npc + ".png"
    let skinPath = Java.loadClass("dev.latvian.mods.kubejs.KubeJS").getGameDirectory()
        ["resolve(java.lang.String)"](`config/easy_npc/skin/${info.model}/${skinName}`)
    if (!skinPath.toFile().isFile()) throw new Error("Missing Easy NPC skin: " + skinPath)
    npcDuelImport(server, spot, `easy_npc:preset/${info.model}/npc_battle_dummy_1.npc.nbt`, id)
    let entity = npcDuelEntity(server, spot, id)
    if (!entity || String(entity.type) !== "easy_npc:" + info.model) throw new Error("Could not find imported NPC " + id)
    let skinUuid = NpcDuelUUID.nameUUIDFromBytes(new (Java.loadClass("java.lang.String"))(skinName).getBytes("UTF-8"))
    let skinData = Java.loadClass("de.markusbordihn.easynpc.data.skin.SkinDataEntry").createCustomSkin(skinUuid, false)
    if (!Java.loadClass("de.markusbordihn.easynpc.handler.SkinHandler").setSkin(entity, skinData)) {
        throw new Error("Could not set Easy NPC skin: " + skinName)
    }
    entity.setCustomName(Java.loadClass("net.minecraft.network.chat.Component").literal(npcDuelName(info)))
    let modelData = entity.getEasyNPCModelData()
    if (!modelData) throw new Error("NPC has no model data: " + info.npc)
    let part = Java.loadClass("de.markusbordihn.easynpc.data.model.ModelPartType")
    let scale = Java.loadClass("de.markusbordihn.easynpc.data.scale.CustomScale")
    modelData["setModelPartScale(de.markusbordihn.easynpc.data.model.ModelPartType,de.markusbordihn.easynpc.data.scale.CustomScale)"](part.ROOT, new scale(size))
    if (info.showHelmet) {
        modelData["setModelPartVisibility(de.markusbordihn.easynpc.data.model.ModelPartType,boolean)"](part.HELMET, true)
    }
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
        if (from.spawned === false) return
        if (to.spawned === false) {
            let targetPlayer = server.getPlayerList().getPlayer(NpcDuelUUID.fromString(to.uuid))
            if (!targetPlayer || String(targetPlayer.level.dimension) !== from.spot.dimension) return
        }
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
        npcDuelActor(battle, npcDuelStarting.ids[1])) {
        npcDuelStarting.battle = battle
        let state = npcDuelRead(Utils.server)
        if (state.active && state.active.tournament) {
            state.active.battleId = String(battle.getBattleId())
            npcDuelSave(Utils.server, state)
        }
    }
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
        if (player && !state.active.tournament) player.tell("§6NPC battle result: " + state.active.result)
    }
    if (state.active && state.active.tournament) {
        let winnerIds = []
        event.winners.forEach(actor => winnerIds.push(String(actor.getUuid())))
        global.finishNpcTournamentMatch(server, winnerIds)
        return true
    }
    server.scheduleInTicks(20, () => {
        let current = npcDuelRead(server)
        if (!current.active || !state.active || current.active.entities[0].uuid !== state.active.entities[0].uuid) return
        if (npcDuelBattle && String(npcDuelBattle.getBattleId()) === String(event.battle.getBattleId())) npcDuelBattle = null
        npcDuelCleanup(server, current)
    })
    return true
}

global.finishNpcDuelFled = event => {
    if (!npcDuelBattle || String(npcDuelBattle.getBattleId()) !== String(event.battle.getBattleId())) return false
    let fledId = String(event.player.getUuid())
    let winners = []
    event.battle.getActors().forEach(actor => {
        if (String(actor.getUuid()) !== fledId) winners.push(actor)
    })
    return global.finishNpcDuel({ battle: event.battle, winners: winners })
}

global.isNpcDuelEntity = (server, entity) => {
    let active = npcDuelRead(server).active
    return !!active && active.entities.some(entry => entry.spawned !== false && entry.uuid === String(entity.getUuid()))
}

function npcDuelTournamentPositions(server, state, entries) {
    let spots = entries.map(entry => entry.spot)
    let dx = spots[1].x - spots[0].x, dz = spots[1].z - spots[0].z
    let distance = Math.sqrt(dx * dx + dz * dz)
    let midpoint = { x: (spots[0].x + spots[1].x) / 2, y: (spots[0].y + spots[1].y) / 2,
        z: (spots[0].z + spots[1].z) / 2, dimension: spots[0].dimension }
    let level = server.getLevel(new NpcDuelResource(spots[0].dimension))
    if (!level || !npcDuelLoaded(server, midpoint)) throw new Error("Arena dimension or midpoint is unavailable.")
    let ids = entries.map(entry => entry.uuid)
    let offset = Math.min(1, distance / 4)
    npcDuelStarting = { ids: ids, level: level, positions: [
        { x: midpoint.x - dx / distance * offset, y: midpoint.y, z: midpoint.z - dz / distance * offset },
        { x: midpoint.x + dx / distance * offset, y: midpoint.y, z: midpoint.z + dz / distance * offset }
    ] }
    return { level: level, midpoint: midpoint }
}

function npcDuelStageTournament(server, requester, tournament, participants) {
    let state = npcDuelRead(server)
    if (state.active || npcDuelBattle) throw new Error("An NPC battle or cleanup is already in progress.")
    let spots = state.spots
    if (!spots || !spots[0] || !spots[1]) throw new Error("Set both arena spots first.")
    if (spots[0].dimension !== spots[1].dimension) throw new Error("Arena spots must be in the same dimension.")
    let dx = spots[1].x - spots[0].x, dz = spots[1].z - spots[0].z
    let distance = Math.sqrt(dx * dx + dz * dz)
    let midpoint = { x: (spots[0].x + spots[1].x) / 2, y: (spots[0].y + spots[1].y) / 2,
        z: (spots[0].z + spots[1].z) / 2, dimension: spots[0].dimension }
    if (distance < 3 || Math.abs(spots[0].y - spots[1].y) > 0.1) throw new Error("Arena spots must be at least three blocks apart on the same level.")
    if (!npcDuelLoaded(server, spots[0]) || !npcDuelLoaded(server, spots[1]) || !npcDuelLoaded(server, midpoint)) {
        throw new Error("Load both arena spots and the midpoint before starting.")
    }
    let level = server.getLevel(new NpcDuelResource(spots[0].dimension))
    if (!level) throw new Error("Arena dimension is unavailable.")
    let entries = participants.map((participant, index) => {
        let spot = spots[index]
        if (participant.type === "npc" && !NPC_DUEL_ROSTER[participant.key]) {
            throw new Error("Unknown tournament NPC: " + participant.key)
        }
        return {
            uuid: participant.type === "player" ? participant.uuid : String(NpcDuelUUID.randomUUID()),
            participantIndex: participant.index, participantType: participant.type,
            name: participant.name, spot: spot, spawned: participant.type === "npc"
        }
    })
    state.active = { requester: String(requester), tournament: true, entities: entries }
    npcDuelSave(server, state)
    try {
        entries.forEach((entry, index) => {
            if (entry.spawned) npcDuelSpawn(server, entry.spot, NPC_DUEL_ROSTER[participants[index].key], entry.uuid)
        })
        npcDuelFace(server, state)
    } catch (error) {
        npcDuelCleanup(server, state)
        throw error
    }
}

function npcDuelBeginTournament(server, tournament, playerSpots) {
    let state = npcDuelRead(server)
    if (!state.active || !state.active.tournament || state.active.entities.length !== 2 || npcDuelBattle) {
        throw new Error("Tournament match is not staged.")
    }
    let entries = state.active.entities
    if (playerSpots) {
        entries.forEach(entry => {
            if (entry.participantType !== "player") return
            let index = playerSpots[entry.uuid]
            if (index !== 0 && index !== 1) throw new Error("Missing tournament player arena spot.")
            entry.spot = state.spots[index]
        })
        if (entries[0].spot === entries[1].spot ||
            (entries[0].spot.x === entries[1].spot.x && entries[0].spot.z === entries[1].spot.z)) {
            throw new Error("Tournament battlers must use opposite arena spots.")
        }
        npcDuelSave(server, state)
    }
    let participants = entries.map(entry => tournament.participants[entry.participantIndex])
    let position = npcDuelTournamentPositions(server, state, entries)
    try {
        let Side = Java.loadClass("com.cobblemon.mod.common.battles.BattleSide")
        let Actors = []
        let registry = Java.loadClass("com.cobblemon.mod.common.Cobblemon").INSTANCE
        let PlayerActor = Java.loadClass("com.cobblemon.mod.common.battles.actor.PlayerBattleActor")
        let BattlePokemon = Java.loadClass("com.cobblemon.mod.common.battles.pokemon.BattlePokemon")
        let ArrayList = Java.loadClass("java.util.ArrayList")
        for (let i = 0; i < 2; i++) {
            let participant = participants[i]
            if (participant.type === "player") {
                let player = server.getPlayerList().getPlayer(NpcDuelUUID.fromString(participant.uuid))
                if (!player) throw new Error(participant.name + " is offline.")
                let party = registry.getStorage().getParty(player.getUuid()).toGappyList()
                let pokemon = new ArrayList()
                for (let slot = 0; slot < party.size(); slot++) {
                    let member = party.get(slot)
                    if (!member) continue
                    member.heal()
                    pokemon.add(BattlePokemon.Companion.playerOwned(member))
                }
                if (pokemon.isEmpty()) throw new Error(participant.name + " has no Pokémon in their party.")
                Actors.push(new PlayerActor(NpcDuelUUID.fromString(participant.uuid), pokemon))
            } else {
                let entity = npcDuelEntity(server, entries[i].spot, entries[i].uuid)
                if (!entity) throw new Error("Tournament NPC is missing or unloaded: " + participant.name)
                let trainer = global.buildRandomBattleTrainer(participant.team, "hard", participant.name)
                let Actor = Java.loadClass("com.selfdot.cobblemontrainers.trainer.EntityBackerTrainerBattleActor")
                let AI = Java.loadClass("com.selfdot.cobblemontrainers.ai.ScoreBattleAI")
                Actors.push(npcDuelCreateActor(server, Actor, npcDuelName(NPC_DUEL_ROSTER[participant.key]),
                    entity, NpcDuelUUID.fromString(entries[i].uuid), trainer.rollBattleTeam(), new AI(trainer.getAiLevel())))
            }
        }
        npcDuelStarting.ids = entries.map(entry => entry.uuid)
        let sides = Actors.map(actor => new Side(actor))
        let format = Java.loadClass("com.cobblemon.mod.common.battles.BattleFormat").Companion.getGEN_9_SINGLES()
        let result = NpcDuelRegistry.startBattle(format, sides[0], sides[1], false)
        if (!(result instanceof NpcDuelSuccess)) throw new Error("Battle rejected: " + result.getErrors())
        npcDuelBattle = result.getBattle()
        state.active.battleId = String(npcDuelBattle.getBattleId())
        npcDuelSave(server, state)
        if (npcDuelStarting.error || !npcDuelStarting.positioned || !npcDuelStarting.battle ||
            String(npcDuelStarting.battle.getBattleId()) !== String(npcDuelBattle.getBattleId())) {
            throw new Error(npcDuelStarting.error || "Battle positioning callback did not run.")
        }
        npcDuelMusic = { point: position.midpoint, listeners: {} }
        npcDuelUpdateMusic(server)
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

global.spectateNpcDuel = player => {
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
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event
    event.register(Commands.literal("moddcorptournament")
        .then(Commands.literal("npcs")
            .then(Commands.literal("setspot").requires(src => src.hasPermission(2))
                .then(Commands.argument("slot", Arguments.INTEGER.create(event)).executes(ctx => {
                    let player = ctx.source.player
                    if (!player) return 0
                    let slot = Number(Arguments.INTEGER.getResult(ctx, "slot"))
                    let state = npcDuelRead(ctx.source.server)
                    if (state.active || global.npcTournamentActive(ctx.source.server) || slot < 1 || slot > 2) {
                        player.tell("§cChoose slot 1 or 2 when no tournament or arena cleanup is active.")
                        return 0
                    }
                    state.spots[slot - 1] = { dimension: String(player.level.dimension), x: Number(player.x), y: Number(player.y), z: Number(player.z) }
                    npcDuelSave(ctx.source.server, state)
                    player.tell("§aTournament NPC arena spot " + slot + " saved.")
                    return 1
                })))))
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
    if (state.active.tournament) return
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

global.npcDuelTournamentApi = {
    roster: NPC_DUEL_ROSTER,
    name: npcDuelName,
    team: npcDuelTeam,
    randomCandidates: () => npcDuelTerminalCandidates(global.loadPokemonCatalog()),
    stageTournament: npcDuelStageTournament,
    beginTournament: npcDuelBeginTournament,
    read: npcDuelRead,
    entity: npcDuelEntity,
    face: npcDuelFace,
    cleanup: npcDuelCleanup,
    battle: () => npcDuelBattle,
    stop: server => {
        let state = npcDuelRead(server)
        let battle = npcDuelBattle
        if (!battle && state.active && state.active.tournament && state.active.battleId) {
            battle = NpcDuelRegistry.getBattle(NpcDuelUUID.fromString(state.active.battleId))
        }
        if (battle && !battle.getEnded()) battle.stop()
        npcDuelBattle = null
        if (npcDuelMusic) npcDuelStopMusic(server)
    }
}

// Tournament bracket and player matches.

// /moddcorptournament tourney status|skip|cancel|resume
// /moddcorptournament tourney ready|forfeit handles player match readiness and withdrawal.
const NPC_TOURNAMENT_KEY = "moddcorp_npc_tournament"
const NPC_TOURNAMENT_CREDITS_KEY = "moddcorp_npc_tournament_credits"
const NPC_TOURNAMENT_CREATE_COOLDOWNS_KEY = "moddcorp_npc_tournament_create_cooldowns"
const NPC_TOURNAMENT_DELAY = 100
const NPC_TOURNAMENT_SIGNUP_MS = 300000
const NPC_TOURNAMENT_ENTRY_FEE = 10000
const NPC_TOURNAMENT_CREATE_COOLDOWN_MS = 86400000
const NPC_TOURNAMENT_CANCELLATION_CONSOLATION = 1000
const NPC_TOURNAMENT_BATTLE_MS = 1800000
const NPC_TOURNAMENT_TURN_MS = 30000
const NPC_TOURNAMENT_FOLLOWUP_MOVES = [
    "batonpass", "chillyreception", "flipturn", "healingwish", "lunardance",
    "partingshot", "revivalblessing", "shedtail", "teleport", "uturn", "voltswitch"
]
let npcTournamentClock = 0
let npcTournamentDeadline = null
let npcTournamentRunId = null
let npcTournamentCached = undefined
let npcTournamentPadWait = null
let npcTournamentTurns = null

function npcTournamentRead(server) {
    if (npcTournamentCached !== undefined) return npcTournamentCached
    let data = server.persistentData
    npcTournamentCached = data.contains(NPC_TOURNAMENT_KEY) ? JSON.parse(String(data.getString(NPC_TOURNAMENT_KEY))) : null
    return npcTournamentCached
}

function npcTournamentSave(server, tournament) {
    server.persistentData.putString(NPC_TOURNAMENT_KEY, JSON.stringify(tournament))
    npcTournamentCached = tournament
}

global.npcTournamentActive = server => {
    let tournament = npcTournamentRead(server)
    return !!tournament && tournament.phase !== "complete" && tournament.phase !== "cancelled"
}

function npcTournamentIsOp(server, player) {
    return !!player && server.getPlayerList().isOp(player.getGameProfile())
}

function npcTournamentReadCreateCooldowns(server) {
    let data = server.persistentData
    return data.contains(NPC_TOURNAMENT_CREATE_COOLDOWNS_KEY)
        ? JSON.parse(String(data.getString(NPC_TOURNAMENT_CREATE_COOLDOWNS_KEY))) : {}
}

function npcTournamentCheckCreateCooldown(server, player) {
    if (npcTournamentIsOp(server, player)) return
    let cooldowns = npcTournamentReadCreateCooldowns(server)
    let playerId = String(player.getUuid())
    let remaining = (Number(cooldowns[playerId]) || 0) + NPC_TOURNAMENT_CREATE_COOLDOWN_MS - Date.now()
    if (remaining > 0) {
        let totalMinutes = Math.ceil(remaining / 60000)
        let hours = Math.floor(totalMinutes / 60)
        let minutes = totalMinutes % 60
        throw new Error("You can create another tournament in " + hours + "h " + minutes + "m.")
    }
}

function npcTournamentRecordCreate(server, player) {
    if (npcTournamentIsOp(server, player)) return
    let cooldowns = npcTournamentReadCreateCooldowns(server)
    cooldowns[String(player.getUuid())] = Date.now()
    server.persistentData.putString(NPC_TOURNAMENT_CREATE_COOLDOWNS_KEY, JSON.stringify(cooldowns))
}

function npcTournamentHasBegun(tournament) {
    if (tournament.begun === true) return true
    return ["waiting_spawn", "waiting_battle", "battling", "lingering", "skipping", "paused", "stopping"].indexOf(tournament.phase) !== -1
}

function npcTournamentAnnounce(server, message) {
    console.info("[NPC TOURNAMENT] " + message)
    let tournament = npcTournamentRead(server)
    if (tournament && tournament.organizer) {
        let spot = tournament.organizer.spot
        let entity = global.npcDuelTournamentApi.entity(server, spot, tournament.organizer.uuid)
        let point = entity || spot
        let recipientIds = {}
        ;(tournament.participants || []).forEach(participant => {
            if (participant.type === "player") recipientIds[participant.uuid] = true
        })
        server.getPlayerList().getPlayers().forEach(player => {
            let id = String(player.getUuid())
            let nearby = false
            if (String(player.level.dimension) === spot.dimension) {
                let dx = Number(player.x) - Number(point.x)
                let dy = Number(player.y) - Number(point.y)
                let dz = Number(player.z) - Number(point.z)
                nearby = dx * dx + dy * dy + dz * dz <= 2500
            }
            if (recipientIds[id] || nearby) player.tell("§6[Tournament] " + message)
        })
        return
    }
    server.runCommandSilent("tellraw @a " + JSON.stringify({ text: "[Tournament] " + message, color: "gold" }))
}

function npcTournamentAnnouncePublic(server, message) {
    console.info("[NPC TOURNAMENT] " + message)
    server.runCommandSilent("tellraw @a " + JSON.stringify({ text: "[Tournament] " + message, color: "gold" }))
}

function npcTournamentAccount(player) {
    let account = global.getPersonalOrCurioAccount(player.level, player)
    if (!account) throw new Error("Could not access your money account.")
    return account
}

function npcTournamentCharge(player, amount) {
    let account = npcTournamentAccount(player)
    let balance = Number(account.getBalance())
    if (!isFinite(balance) || balance < amount) throw new Error("You need " + amount + " money to join.")
    account.setBalance(balance - amount)
}

function npcTournamentCredit(player, amount) {
    if (amount <= 0) return
    let account = npcTournamentAccount(player)
    let balance = Number(account.getBalance())
    if (!isFinite(balance)) throw new Error("Could not read your money balance.")
    account.setBalance(balance + amount)
}

function npcTournamentQueueCredit(server, playerId, amount) {
    if (amount <= 0) return
    let data = server.persistentData
    let credits = data.contains(NPC_TOURNAMENT_CREDITS_KEY)
        ? JSON.parse(String(data.getString(NPC_TOURNAMENT_CREDITS_KEY))) : {}
    credits[playerId] = (Number(credits[playerId]) || 0) + amount
    data.putString(NPC_TOURNAMENT_CREDITS_KEY, JSON.stringify(credits))
}

function npcTournamentRefund(server, participant) {
    if (!participant || participant.type !== "player" || !participant.paid) return
    let player = server.getPlayerList().getPlayer(Java.loadClass("java.util.UUID").fromString(participant.uuid))
    if (player) npcTournamentCredit(player, NPC_TOURNAMENT_ENTRY_FEE)
    else npcTournamentQueueCredit(server, participant.uuid, NPC_TOURNAMENT_ENTRY_FEE)
    participant.paid = false
}

function npcTournamentSettleCredits(server, player) {
    let data = server.persistentData
    if (!data.contains(NPC_TOURNAMENT_CREDITS_KEY)) return
    let id = String(player.getUuid())
    let credits = JSON.parse(String(data.getString(NPC_TOURNAMENT_CREDITS_KEY)))
    let amount = Number(credits[id]) || 0
    if (amount <= 0) return
    npcTournamentCredit(player, amount)
    delete credits[id]
    data.putString(NPC_TOURNAMENT_CREDITS_KEY, JSON.stringify(credits))
    player.tell("§aTournament refund/prize received: " + amount + ".")
}

PlayerEvents.loggedIn(event => {
    try { npcTournamentSettleCredits(event.player.server, event.player) }
    catch (error) {
        console.error("[NPC TOURNAMENT] Could not deliver queued tournament credit: " + error)
        event.player.tell("§cA tournament payment could not be delivered. Contact an administrator.")
    }
})

function npcTournamentBracket(size) {
    let matches = []
    let add = (left, right) => {
        matches.push({ left: left, right: right, winner: null, loser: null, resolved: false })
        return { match: matches.length - 1 }
    }
    let entry = index => ({ participant: index })
    if (size === 12) {
        let opening = []
        for (let i = 0; i < 12; i += 2) opening.push(add(entry(i), entry(i + 1)))
        let groups = []
        for (let i = 0; i < 6; i += 2) groups.push(add(opening[i], opening[i + 1]))
        add(add(groups[0], groups[1]), groups[2])
    } else {
        let round = []
        for (let i = 0; i < size; i += 2) round.push(add(entry(i), entry(i + 1)))
        while (round.length > 1) {
            let next = []
            for (let i = 0; i < round.length; i += 2) next.push(add(round[i], round[i + 1]))
            round = next
        }
    }
    return matches
}

function npcTournamentEntrant(tournament, source) {
    if (source.participant != null) {
        let participant = tournament.participants[source.participant]
        return participant && !participant.disqualified ? source.participant : null
    }
    let winner = tournament.matches[source.match].winner
    let participant = winner == null ? null : tournament.participants[winner]
    return participant && !participant.disqualified ? winner : null
}

function npcTournamentSourceReady(tournament, source) {
    return source.participant != null || tournament.matches[source.match].resolved
}

function npcTournamentResolveByes(tournament) {
    let changed
    do {
        changed = false
        tournament.matches.forEach(match => {
            if (match.resolved || !npcTournamentSourceReady(tournament, match.left) ||
                !npcTournamentSourceReady(tournament, match.right)) return
            let left = npcTournamentEntrant(tournament, match.left)
            let right = npcTournamentEntrant(tournament, match.right)
            if (left != null && right != null) return
            match.winner = left == null ? right : left
            match.loser = null
            match.resolved = true
            changed = true
        })
    } while (changed)
}

function npcTournamentNext(tournament) {
    npcTournamentResolveByes(tournament)
    for (let i = 0; i < tournament.matches.length; i++) {
        let match = tournament.matches[i]
        if (!match.resolved && npcTournamentEntrant(tournament, match.left) != null &&
            npcTournamentEntrant(tournament, match.right) != null) return i
    }
    return -1
}

function npcTournamentName(tournament, index) {
    return tournament.participants[index].name
}

function npcTournamentDelay(server, tournament, phase, ticks) {
    tournament.phase = phase
    npcTournamentSave(server, tournament)
    npcTournamentDeadline = npcTournamentClock + ticks
}

function npcTournamentClearArena(server) {
    let api = global.npcDuelTournamentApi
    let state = api.read(server)
    if (state.active && !state.active.tournament) throw new Error("The arena is occupied by a non-tournament battle.")
    api.stop(server)
    if (state.active && !api.cleanup(server, state)) throw new Error("Load both arena chunks to finish cleanup.")
}

function npcTournamentPause(server, tournament, error) {
    console.error("[NPC TOURNAMENT] Paused: " + error)
    tournament.phase = "paused"
    tournament.error = String(error)
    npcTournamentSave(server, tournament)
    npcTournamentDeadline = null
    try { npcTournamentClearArena(server) }
    catch (cleanupError) {
        console.error("[NPC TOURNAMENT] Cleanup failed while pausing: " + cleanupError)
        tournament.error += "; cleanup: " + cleanupError
        npcTournamentSave(server, tournament)
    }
    npcTournamentAnnounce(server, "Paused: " + tournament.error + ". Use /moddcorptournament tourney resume after fixing the issue.")
}

function npcTournamentStart(server, requester, size, mode, organizer) {
    if ([4, 8, 12].indexOf(size) === -1) throw new Error("Tournament size must be 4, 8, or 12.")
    if (mode !== "normal" && mode !== "random") throw new Error("Team mode must be normal or random.")
    if (global.npcTournamentActive(server)) throw new Error("A tournament is already active.")
    let api = global.npcDuelTournamentApi
    let arena = api.read(server)
    if (arena.active || api.battle()) throw new Error("The arena is already in use.")
    if (!arena.spots || !arena.spots[0] || !arena.spots[1]) throw new Error("Set both NPC battle spots first.")
    let keys = Object.keys(api.roster)
    if (keys.length < size) throw new Error("Not enough NPCs in the roster.")
    npcTournamentCheckCreateCooldown(server, requester)
    for (let i = keys.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1))
        let temp = keys[i]; keys[i] = keys[j]; keys[j] = temp
    }
    let candidates = mode === "random" ? api.randomCandidates() : null
    let participants = keys.slice(0, size).map(key => {
        let info = api.roster[key]
        return { type: "npc", key: key, name: api.name(info), team: api.team(key, info, mode, candidates) }
    })
    let tournament = {
        id: String(Java.loadClass("java.util.UUID").randomUUID()),
        requester: String(requester.getUuid()), mode: mode, participants: participants,
        matches: npcTournamentBracket(size), phase: "waiting_spawn", current: null, error: null,
        begun: !organizer,
        organizer: organizer || null, size: size
    }
    npcTournamentRunId = tournament.id
    if (organizer) {
        tournament.phase = "opening_dialog"
        npcTournamentSave(server, tournament)
        npcTournamentRecordCreate(server, requester)
        return tournament.id
    }
    npcTournamentDelay(server, tournament, "waiting_spawn", 0)
    npcTournamentRecordCreate(server, requester)
    npcTournamentAnnounce(server, size + "-participant " + mode + " tournament started. Use /moddcorptournament tourney status to view the bracket.")
}

global.startOrganizerNpcTournament = (server, player, size, mode, organizer) =>
    npcTournamentStart(server, player, size, mode, organizer)

function npcTournamentCreatePlayerRegistration(server, creator, size, mode, isPublic, organizer) {
    if ([4, 8, 12].indexOf(size) === -1) throw new Error("Tournament size must be 4, 8, or 12.")
    if (mode !== "normal" && mode !== "random") throw new Error("Team mode must be normal or random.")
    if (global.npcTournamentActive(server)) throw new Error("A tournament is already active.")
    let api = global.npcDuelTournamentApi
    let arena = api.read(server)
    if (arena.active || api.battle()) throw new Error("The arena is already in use.")
    if (!arena.spots || !arena.spots[0] || !arena.spots[1]) throw new Error("Set both NPC battle spots first.")
    if (!creator.stages.has("e4_complete")) throw new Error("Complete the Elite Four before entering tournaments.")
    npcTournamentCheckCreateCooldown(server, creator)
    npcTournamentCharge(creator, NPC_TOURNAMENT_ENTRY_FEE)
    let participant = {
        type: "player", uuid: String(creator.getUuid()), name: String(creator.username),
        paid: true, prizeEligible: true, creator: true
    }
    let tournament = {
        id: String(Java.loadClass("java.util.UUID").randomUUID()),
        requester: String(creator.getUuid()), mode: mode, size: size,
        creatorName: String(creator.username),
        participants: [participant], matches: npcTournamentBracket(size), phase: "registration",
        current: null, error: null, organizer: organizer || null,
        isPublic: !!isPublic, playerTournament: true, prizePool: 20000,
        registrationStartedAt: Date.now(), registrationUntil: Date.now() + NPC_TOURNAMENT_SIGNUP_MS,
        creatorUuid: String(creator.getUuid()), oneMinuteAnnounced: false, begun: false
    }
    npcTournamentRunId = tournament.id
    npcTournamentSave(server, tournament)
    npcTournamentRecordCreate(server, creator)
    let message = creator.username + " opened a " + (isPublic ? "public" : "private") +
        " " + size + "-participant tournament. Sign up within five minutes."
    if (isPublic) npcTournamentAnnouncePublic(server, message)
    else npcTournamentAnnounce(server, message)
    return tournament.id
}

global.registerPlayerTournament = npcTournamentCreatePlayerRegistration
global.joinPlayerTournament = npcTournamentJoin
global.leavePlayerTournament = npcTournamentLeave
global.cancelPlayerTournamentRegistration = npcTournamentCancelRegistration
global.startPlayerTournamentNow = npcTournamentStartNow
global.forfeitPlayerTournament = npcTournamentForfeit

function npcTournamentFindPlayer(tournament, playerId) {
    return tournament.participants.findIndex(participant => participant.type === "player" && participant.uuid === playerId)
}

function npcTournamentJoin(server, player) {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "registration" || Date.now() >= tournament.registrationUntil) {
        throw new Error("There is no tournament accepting signups.")
    }
    if (!player.stages.has("e4_complete")) throw new Error("Complete the Elite Four before joining.")
    if (global.npcDuelTournamentApi.read(server).active ||
        Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE.getBattleByParticipatingPlayerId(player.getUuid())) {
        throw new Error("You cannot join while battling.")
    }
    let playerId = String(player.getUuid())
    if (npcTournamentFindPlayer(tournament, playerId) >= 0) throw new Error("You are already registered.")
    if (tournament.participants.length >= tournament.size) throw new Error("This tournament is full.")
    npcTournamentCharge(player, NPC_TOURNAMENT_ENTRY_FEE)
    tournament.participants.push({
        type: "player", uuid: playerId, name: String(player.username),
        paid: true, prizeEligible: true, creator: false
    })
    tournament.prizePool += NPC_TOURNAMENT_ENTRY_FEE
    npcTournamentSave(server, tournament)
    npcTournamentAnnounce(server, player.username + " joined the tournament (" +
        tournament.participants.length + "/" + tournament.size + ").")
}

function npcTournamentLeave(server, player) {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "registration") throw new Error("You can only leave during registration.")
    let index = npcTournamentFindPlayer(tournament, String(player.getUuid()))
    if (index < 0) throw new Error("You are not registered.")
    if (tournament.participants[index].creator) throw new Error("The creator must cancel the tournament instead.")
    let participant = tournament.participants.splice(index, 1)[0]
    tournament.prizePool -= NPC_TOURNAMENT_ENTRY_FEE
    npcTournamentRefund(server, participant)
    npcTournamentSave(server, tournament)
    npcTournamentAnnounce(server, player.username + " left the tournament. Their entry fee was refunded.")
}

function npcTournamentCancelRegistration(server, player) {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "registration") throw new Error("The tournament can only be cancelled during registration.")
    if (tournament.creatorUuid !== String(player.getUuid())) throw new Error("Only the tournament creator can cancel it.")
    tournament.participants.forEach(participant => npcTournamentRefund(server, participant))
    tournament.prizePool = 10000
    tournament.phase = "cancelled"
    npcTournamentSave(server, tournament)
    npcTournamentAnnounce(server, "The tournament was cancelled. Entry fees were refunded.")
}

function npcTournamentCancelActiveAsOp(server, operator) {
    if (!npcTournamentIsOp(server, operator)) throw new Error("Only a server operator can cancel an active tournament.")
    let tournament = npcTournamentRead(server)
    if (!global.npcTournamentActive(server)) throw new Error("There is no active tournament to cancel.")
    let begun = npcTournamentHasBegun(tournament)
    let operatorId = String(operator.getUuid())
    npcTournamentClearArena(server)
    tournament.participants.forEach(participant => {
        if (participant.type !== "player") return
        npcTournamentRefund(server, participant)
        if (begun && participant.uuid !== operatorId && !participant.consolation) {
            let player = server.getPlayerList().getPlayer(Java.loadClass("java.util.UUID").fromString(participant.uuid))
            if (player) npcTournamentCredit(player, NPC_TOURNAMENT_CANCELLATION_CONSOLATION)
            else npcTournamentQueueCredit(server, participant.uuid, NPC_TOURNAMENT_CANCELLATION_CONSOLATION)
            participant.consolation = NPC_TOURNAMENT_CANCELLATION_CONSOLATION
        }
        npcTournamentSave(server, tournament)
    })
    tournament.participants.forEach(participant => { delete participant.team })
    tournament.prizePool = 10000
    tournament.cancelledBy = operatorId
    tournament.phase = "cancelled"
    npcTournamentSave(server, tournament)
    npcTournamentDeadline = null
    npcTournamentAnnounce(server, begun
        ? "The tournament was cancelled by an operator. Entry fees were refunded and eligible players received 1,000 consolation."
        : "The tournament was cancelled by an operator. Entry fees were refunded.")
}

global.cancelActiveTournamentAsOp = npcTournamentCancelActiveAsOp

function npcTournamentStartNow(server, player) {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "registration" || tournament.isPublic) {
        throw new Error("Only the creator of a private tournament may start it early.")
    }
    if (tournament.creatorUuid !== String(player.getUuid())) throw new Error("Only the creator can start early.")
    tournament.registrationUntil = Date.now()
    tournament.startEarly = true
    npcTournamentSave(server, tournament)
}

function npcTournamentFillNpcEntries(server, tournament) {
    let needed = tournament.size - tournament.participants.length
    if (needed <= 0) return
    let api = global.npcDuelTournamentApi
    let used = {}
    tournament.participants.forEach(participant => { if (participant.type === "npc") used[participant.key] = true })
    let available = Object.keys(api.roster).filter(key => !used[key])
    for (let i = available.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1))
        let temp = available[i]; available[i] = available[j]; available[j] = temp
    }
    if (available.length < needed) throw new Error("Not enough unused NPCs to fill the bracket.")
    let candidates = tournament.mode === "random" ? api.randomCandidates() : null
    for (let i = 0; i < needed; i++) {
        let key = available[i], info = api.roster[key]
        tournament.participants.push({
            type: "npc", key: key, name: api.name(info),
            team: api.team(key, info, tournament.mode, candidates), prizeEligible: false
        })
    }
}

function npcTournamentRandomizeParticipants(tournament) {
    let participants = tournament.participants
    if (tournament.size === 12) {
        let creatorIndex = participants.findIndex(participant => participant.type === "player" && participant.creator)
        if (creatorIndex >= 0) {
            let creator = participants.splice(creatorIndex, 1)[0]
            for (let i = participants.length - 1; i > 0; i--) {
                let j = Math.floor(Math.random() * (i + 1))
                let temp = participants[i]; participants[i] = participants[j]; participants[j] = temp
            }
            let rightGroupSlot = 8 + Math.floor(Math.random() * 4)
            participants.splice(rightGroupSlot, 0, creator)
            return
        }
    }
    for (let i = participants.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1))
        let temp = participants[i]; participants[i] = participants[j]; participants[j] = temp
    }
}

function npcTournamentBeginRegistration(server, tournament) {
    npcTournamentFillNpcEntries(server, tournament)
    npcTournamentRandomizeParticipants(tournament)
    tournament.matches = npcTournamentBracket(tournament.size)
    tournament.registrationClosedAt = Date.now()
    tournament.current = null
    tournament.ready = {}
    tournament.begun = true
    npcTournamentDelay(server, tournament, "waiting_spawn", 0)
    npcTournamentAnnounce(server, "Registration is closed. The tournament is beginning.")
}

global.openOrganizerNpcTournament = (server, player, tournamentId) => {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.id !== tournamentId || tournament.phase !== "opening_dialog") return
    try {
        let result = server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} tournament_organizer_countdown`)
        if (Number(result) < 1) throw new Error("Could not open the tournament countdown dialog.")
    } catch (error) {
        tournament.phase = "cancelled"
        tournament.participants.forEach(participant => { delete participant.team })
        npcTournamentSave(server, tournament)
        throw error
    }
    tournament.countdownUntil = Date.now() + 30000
    tournament.phase = "countdown"
    npcTournamentSave(server, tournament)
    npcTournamentAnnounce(server, "NPC tournament starts in 30 seconds.")
}

global.npcTournamentState = npcTournamentRead

global.isTournamentBattle = battle => {
    let active = global.npcDuelTournamentApi.read(Utils.server).active
    return !!active && active.tournament && active.battleId === String(battle.getBattleId())
}

global.shouldCancelTournamentPlayerBattle = battle => {
    let actors = battle.getActors()
    if (actors.length !== 2 || actors.some(actor => String(actor.getType()) !== "PLAYER")) return false
    if (global.isTournamentBattle(battle)) return false
    let tournament = npcTournamentRead(Utils.server)
    if (!tournament || !tournament.playerTournament ||
        tournament.phase === "complete" || tournament.phase === "cancelled") return false
    let registered = {}
    tournament.participants.forEach(participant => {
        if (participant.type === "player") registered[participant.uuid] = true
    })
    return actors.every(actor => !!registered[String(actor.getUuid())])
}

function npcTournamentCurrentMatch(tournament) {
    return tournament && tournament.current != null ? tournament.matches[tournament.current] : null
}

function npcTournamentPlayerInMatch(tournament, playerId) {
    let match = npcTournamentCurrentMatch(tournament)
    if (!match) return false
    return [npcTournamentEntrant(tournament, match.left), npcTournamentEntrant(tournament, match.right)]
        .some(index => index != null && tournament.participants[index].type === "player" &&
            tournament.participants[index].uuid === playerId)
}

global.npcTournamentReady = (server, player) => {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "waiting_battle" || !npcTournamentPlayerInMatch(tournament, String(player.getUuid()))) {
        throw new Error("You are not in the upcoming player-versus-player match.")
    }
    let match = npcTournamentCurrentMatch(tournament)
    let left = tournament.participants[npcTournamentEntrant(tournament, match.left)]
    let right = tournament.participants[npcTournamentEntrant(tournament, match.right)]
    if (!left || !right || left.type !== "player" || right.type !== "player") {
        throw new Error("Ready is only required for player-versus-player matches.")
    }
    tournament.ready = tournament.ready || {}
    tournament.ready[String(player.getUuid())] = true
    npcTournamentSave(server, tournament)
    npcTournamentAnnounce(server, player.username + " is ready for match " + (tournament.current + 1) + ".")
}

function npcTournamentIsNearArena(player, spots) {
    return spots.some(spot => {
        if (String(player.level.dimension) !== spot.dimension) return false
        let dx = Number(player.x) - spot.x, dy = Number(player.y) - spot.y, dz = Number(player.z) - spot.z
        return dx * dx + dy * dy + dz * dz <= 100
    })
}

function npcTournamentBeginStagedMatch(server, player, playerSpots) {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "waiting_battle") throw new Error("No tournament match is waiting to start.")
    let arena = global.npcDuelTournamentApi.read(server)
    if (!arena.active || !arena.active.tournament || arena.active.entities.length !== 2) throw new Error("Tournament match is not staged.")
    let entries = arena.active.entities
    let activePlayers = entries.filter(entry => entry.participantType === "player").map(entry => {
        let online = server.getPlayerList().getPlayer(Java.loadClass("java.util.UUID").fromString(entry.uuid))
        if (!online) throw new Error("A tournament player is offline.")
        let party = Java.loadClass("com.cobblemon.mod.common.Cobblemon").INSTANCE
            .getStorage().getParty(online.getUuid()).toGappyList()
        if (party.isEmpty()) throw new Error(online.username + " has no Pokémon in their party.")
        if (!npcTournamentIsNearArena(online, global.npcDuelTournamentApi.read(server).spots)) {
            throw new Error(online.username + " must be within 10 blocks of an arena spot.")
        }
        return online
    })
    let match = npcTournamentCurrentMatch(tournament)
    let left = tournament.participants[npcTournamentEntrant(tournament, match.left)]
    let right = tournament.participants[npcTournamentEntrant(tournament, match.right)]
    let registry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
    for (let participant of [left, right]) {
        if (participant.type === "player" && registry.getBattleByParticipatingPlayerId(
            Java.loadClass("java.util.UUID").fromString(participant.uuid))) throw new Error(participant.name + " is already battling.")
    }
    if (!activePlayers.some(online => String(online.getUuid()) === String(player.getUuid()))) {
        throw new Error("You are not a battler in this match.")
    }
    tournament.phase = "battling"
    tournament.matchDeadline = null
    npcTournamentSave(server, tournament)
    try {
        global.npcDuelTournamentApi.beginTournament(server, tournament, playerSpots)
        tournament.battleDeadline = Date.now() + NPC_TOURNAMENT_BATTLE_MS
        npcTournamentDelay(server, tournament, "battling", 0)
    } catch (error) {
        npcTournamentPause(server, tournament, error)
        throw error
    }
}

function npcTournamentPlayerSpot(player, spots) {
    if (!player) return -1
    for (let i = 0; i < spots.length; i++) {
        let spot = spots[i]
        if (String(player.level.dimension) === spot.dimension &&
            Math.floor(Number(player.x)) === Math.floor(spot.x) &&
            Math.floor(Number(player.z)) === Math.floor(spot.z) &&
            Math.abs(Number(player.y) - spot.y) <= 0.25) return i
    }
    return -1
}

function npcTournamentCheckPads(server, tournament, api) {
    let arena = api.read(server)
    if ((tournament.matchDeadline && Date.now() >= tournament.matchDeadline) ||
        !arena.active || !arena.active.tournament || arena.active.entities.length !== 2 ||
        !arena.spots || arena.spots.length !== 2) {
        npcTournamentPadWait = null
        return
    }
    let entries = arena.active.entities
    let players = entries.filter(entry => entry.participantType === "player")
    if (!players.length) {
        npcTournamentPadWait = null
        return
    }
    let online = players.map(entry => server.getPlayerList().getPlayer(
        Java.loadClass("java.util.UUID").fromString(entry.uuid)))
    let positions = online.map(player => npcTournamentPlayerSpot(player, arena.spots))
    let valid = positions.every(position => position !== -1)
    if (players.length === 2) valid = valid && positions[0] !== positions[1]
    else {
        let npcIndex = entries.findIndex(entry => entry.participantType === "npc")
        valid = valid && npcIndex !== -1 && positions[0] !== npcIndex
    }
    if (!valid) {
        npcTournamentPadWait = null
        return
    }
    let registry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
    if (online.some(player => registry.getBattleByParticipatingPlayerId(player.getUuid()))) {
        npcTournamentPadWait = null
        return
    }
    let key = tournament.id + ":" + tournament.current + ":" + players.map((entry, i) =>
        entry.uuid + "=" + positions[i]).join(",")
    if (!npcTournamentPadWait || npcTournamentPadWait.key !== key) {
        npcTournamentPadWait = { key: key, since: Date.now() }
        return
    }
    if (Date.now() - npcTournamentPadWait.since < 5000) return
    npcTournamentPadWait = null
    let assignedSpots = {}
    players.forEach((entry, index) => { assignedSpots[entry.uuid] = positions[index] })
    try {
        npcTournamentBeginStagedMatch(server, online[0], assignedSpots)
    } catch (error) {
        console.error("[NPC TOURNAMENT] Could not start battle from arena spots: " + error)
        online.forEach(player => player.tell("§cTournament battle could not start: " + error))
    }
}

function npcTournamentResolveTimeout(server, tournament) {
    let match = npcTournamentCurrentMatch(tournament)
    let indices = [npcTournamentEntrant(tournament, match.left), npcTournamentEntrant(tournament, match.right)]
    let players = indices.map(index => tournament.participants[index])
    let ready = tournament.ready || {}
    let winner = null
    let loser = null
    if (players[0].type === "player" && players[1].type === "player") {
        let isReady = players.map(participant => !!ready[participant.uuid])
        if (isReady[0] !== isReady[1]) {
            winner = isReady[0] ? indices[0] : indices[1]
            loser = isReady[0] ? indices[1] : indices[0]
        } else if (isReady[0] && isReady[1]) {
            let UUID = Java.loadClass("java.util.UUID")
            let online = players.map(participant => server.getPlayerList().getPlayer(UUID.fromString(participant.uuid)))
            if (!!online[0] !== !!online[1]) {
                winner = online[0] ? indices[0] : indices[1]
                loser = online[0] ? indices[1] : indices[0]
            } else if (!online[0] && !online[1]) {
                winner = indices[Math.floor(Math.random() * 2)]
                loser = winner === indices[0] ? indices[1] : indices[0]
            } else if (online[0] && online[1]) {
                let spots = global.npcDuelTournamentApi.read(server).spots
                let distance = player => Math.min.apply(null, spots.map(spot => {
                    if (String(player.level.dimension) !== spot.dimension) return Infinity
                    let dx = Number(player.x) - spot.x, dy = Number(player.y) - spot.y, dz = Number(player.z) - spot.z
                    return dx * dx + dy * dy + dz * dz
                }))
                let a = distance(online[0]), b = distance(online[1])
                winner = a === b ? indices[Math.floor(Math.random() * 2)] : (a < b ? indices[0] : indices[1])
                loser = winner === indices[0] ? indices[1] : indices[0]
            }
        }
    } else {
        let playerIndex = players[0].type === "player" ? 0 : 1
        let npcIndex = 1 - playerIndex
        winner = indices[npcIndex]
        loser = indices[playerIndex]
    }
    if (winner == null) {
        players.forEach(participant => {
            if (participant.type === "player") {
                participant.disqualified = true
                participant.prizeEligible = false
            }
        })
        match.winner = null
        match.loser = null
        npcTournamentAnnounce(server, "Both players were disqualified for missing the readiness deadline.")
    } else {
        match.winner = winner
        match.loser = loser
        let loserParticipant = tournament.participants[loser]
        if (loserParticipant.type === "player" &&
            !(players[0].type === "player" && players[1].type === "player" && ready[players[0].uuid] && ready[players[1].uuid])) {
            loserParticipant.disqualified = true
            loserParticipant.prizeEligible = false
        }
        npcTournamentAnnounce(server, npcTournamentName(tournament, winner) + " advances after the readiness timeout.")
    }
    match.resolved = true
    npcTournamentDelay(server, tournament, "lingering", NPC_TOURNAMENT_DELAY)
}

function npcTournamentForfeit(server, player) {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase === "complete" || tournament.phase === "cancelled") {
        throw new Error("There is no active tournament.")
    }
    if (tournament.phase === "registration") return npcTournamentLeave(server, player)
    let playerId = String(player.getUuid())
    let index = npcTournamentFindPlayer(tournament, playerId)
    if (index < 0) throw new Error("You are not registered in this tournament.")
    if (tournament.participants[index].disqualified) throw new Error("You have already forfeited this tournament.")
    let registry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
    if (registry.getBattleByParticipatingPlayerId(player.getUuid())) {
        throw new Error("Finish or use the battle's forfeit option before forfeiting the tournament.")
    }
    let match = npcTournamentCurrentMatch(tournament)
    let entrants = match ? [npcTournamentEntrant(tournament, match.left), npcTournamentEntrant(tournament, match.right)] : []
    if (tournament.phase === "waiting_battle" && entrants.indexOf(index) !== -1) {
        let opponent = entrants[0] === index ? entrants[1] : entrants[0]
        tournament.participants[index].disqualified = true
        tournament.participants[index].prizeEligible = false
        match.winner = opponent
        match.loser = index
        match.resolved = true
        npcTournamentAnnounce(server, tournament.participants[index].name + " forfeited match " +
            (tournament.current + 1) + ".")
        npcTournamentDelay(server, tournament, "lingering", NPC_TOURNAMENT_DELAY)
    } else {
        tournament.participants[index].disqualified = true
        tournament.participants[index].prizeEligible = false
        let finalIndex = tournament.matches.length - 1
        if (tournament.phase === "lingering" && tournament.current === finalIndex &&
            tournament.matches[finalIndex].winner === index) {
            let final = tournament.matches[finalIndex]
            final.winner = final.loser
            final.loser = index
        }
        npcTournamentSave(server, tournament)
        npcTournamentAnnounce(server, tournament.participants[index].name + " forfeited the tournament and is no longer prize-eligible.")
    }
}

global.handleTournamentPlayerChallenge = (server, player, target) => {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "waiting_battle") return false
    let arena = global.npcDuelTournamentApi.read(server)
    if (!arena.active || !arena.active.tournament || arena.active.entities.length !== 2) return false
    let playerId = String(player.getUuid()), targetId = String(target.getUuid())
    let entries = arena.active.entities
    let playerEntry = entries.find(entry => entry.participantType === "player" && entry.uuid === playerId)
    let targetEntry = entries.find(entry => entry.participantType === "player" && entry.uuid === targetId)
    if (!playerEntry || !targetEntry || playerEntry === targetEntry) return false
    try {
        npcTournamentBeginStagedMatch(server, player)
    } catch (error) {
        player.tell("§cTournament battle could not start: " + error)
    }
    return true
}

global.handleNpcTournamentInteraction = (server, player, target) => {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "waiting_battle") return false
    let arena = global.npcDuelTournamentApi.read(server)
    if (!arena.active || !arena.active.tournament || arena.active.entities.length !== 2) return false
    let playerId = String(player.getUuid()), targetId = String(target.getUuid())
    let playerEntry = arena.active.entities.find(entry => entry.participantType === "player" && entry.uuid === playerId)
    let targetEntry = arena.active.entities.find(entry => entry.spawned !== false && entry.uuid === targetId)
    if (!playerEntry || !targetEntry) return false
    try {
        npcTournamentBeginStagedMatch(server, player)
    } catch (error) {
        player.tell("§cTournament battle could not start: " + error)
    }
    return true
}

global.finishNpcTournamentMatch = (server, winnerIds) => {
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "battling") return
    let arena = global.npcDuelTournamentApi.read(server)
    if (!arena.active || !arena.active.tournament || arena.active.entities.length !== 2) {
        npcTournamentPause(server, tournament, "Cannot identify the tournament battle participants")
        return
    }
    let match = tournament.matches[tournament.current]
    let slot = winnerIds.length === 1 ? arena.active.entities.findIndex(entity => entity.uuid === winnerIds[0]) : -1
    if (slot < 0) {
        npcTournamentAnnounce(server, "Battle ended without a single winner; the match will be replayed.")
    } else {
        match.winner = npcTournamentEntrant(tournament, slot === 0 ? match.left : match.right)
        match.loser = npcTournamentEntrant(tournament, slot === 0 ? match.right : match.left)
        match.resolved = true
        npcTournamentAnnounce(server, npcTournamentName(tournament, match.winner) + " wins match " + (tournament.current + 1) + ".")
    }
    npcTournamentDelay(server, tournament, "lingering", NPC_TOURNAMENT_DELAY)
}

function npcTournamentRandomChoice(values) {
    return values[Math.floor(Math.random() * values.length)]
}

function npcTournamentAutomaticChoice(actor, request) {
    let active = actor.getActivePokemon()
    if (active.size() !== 1) throw new Error("Tournament automatic choices require a singles battle.")
    let slot = active.get(0)
    let switches = request.getForceSwitch()
    let forcedSwitch = !!switches && switches.size() > 0 && String(switches.get(0)) === "true"
    let activeRequests = request.getActive()
    let moveset = activeRequests && activeRequests.size() > 0 ? activeRequests.get(0) : null
    let choices = []
    if (!forcedSwitch && moveset) {
        let MoveResponse = Java.loadClass("com.cobblemon.mod.common.battles.MoveActionResponse")
        let activeGimmick = moveset.hasActiveGimmick()
        let gimmickId = activeGimmick
            ? String(Java.loadClass("com.cobblemon.mod.common.battles.ShowdownMoveset$Gimmick").DYNAMAX.getId()) : null
        let moves = moveset.getMoves()
        for (let i = 0; i < moves.size(); i++) {
            let move = moves.get(i)
            let id = String(move.getId())
            let gimmick = move.getGimmickMove()
            if (activeGimmick ? (!gimmick || gimmick.getDisabled()) : !move.canBeUsed()) continue
            let selectedMove = activeGimmick ? String(gimmick.getMove()) : id
            if (NPC_TOURNAMENT_FOLLOWUP_MOVES.indexOf(selectedMove.toLowerCase().replace(/[^a-z0-9]/g, "")) !== -1) continue
            let target = gimmick && gimmick.getTarget() ? gimmick.getTarget() : move.getTarget()
            let targets = target.getTargetList().invoke(slot)
            let valid = []
            if (!targets || targets.isEmpty()) {
                let response = new MoveResponse(id, null, gimmickId)
                if (response.isValid(slot, moveset, false)) valid.push(response)
            } else {
                for (let j = 0; j < targets.size(); j++) {
                    let response = new MoveResponse(id, String(targets.get(j).getPNX()), gimmickId)
                    if (response.isValid(slot, moveset, false)) valid.push(response)
                }
            }
            if (valid.length) choices.push(valid)
        }
    }
    if (choices.length) return npcTournamentRandomChoice(npcTournamentRandomChoice(choices))
    let SwitchResponse = Java.loadClass("com.cobblemon.mod.common.battles.SwitchActionResponse")
    let party = actor.getPokemonList()
    for (let i = 0; i < party.size(); i++) {
        let pokemon = party.get(i)
        if (!pokemon.canBeSentOut()) continue
        let response = new SwitchResponse(pokemon.getUuid())
        if (response.isValid(slot, moveset, forcedSwitch)) choices.push(response)
    }
    return choices.length ? npcTournamentRandomChoice(choices) : null
}

function npcTournamentTickPlayerTurns(server, tournament, battle, arena) {
    if (!arena.active || !arena.active.tournament || arena.active.entities.length !== 2) {
        throw new Error("Cannot identify the tournament battle participants.")
    }
    let entries = arena.active.entities.filter(entry => entry.participantType === "player")
    if (!entries.length) return
    let battleId = String(battle.getBattleId())
    if (!npcTournamentTurns || npcTournamentTurns.battleId !== battleId) {
        npcTournamentTurns = { battleId: battleId, players: {}, forfeiting: false }
    }
    if (npcTournamentTurns.forfeiting) return
    let actors = {}
    battle.getActors().forEach(actor => { actors[String(actor.getUuid())] = actor })
    for (let i = 0; i < entries.length; i++) {
        let entry = entries[i]
        let actor = actors[entry.uuid]
        if (!actor) throw new Error("Cannot find tournament player battle actor: " + entry.uuid)
        let state = npcTournamentTurns.players[entry.uuid]
        if (!state) state = npcTournamentTurns.players[entry.uuid] = { misses: 0, request: null, deadline: null }
        let request = actor.getRequest()
        if (!actor.getMustChoose() || !request || request.getWait()) {
            state.request = null
            state.deadline = null
            continue
        }
        if (!actor.getExpectingPassActions().isEmpty()) {
            throw new Error("Cannot time a tournament decision while another forced action is pending.")
        }
        if (!state.request || !state.request.equals(request)) {
            state.request = request
            state.deadline = Date.now() + NPC_TOURNAMENT_TURN_MS
            continue
        }
        if (Date.now() < state.deadline) continue
        state.misses++
        let choice = state.misses < 3 ? npcTournamentAutomaticChoice(actor, request) : null
        let forfeiting = !choice
        if (forfeiting) {
            let ForfeitResponse = Java.loadClass("com.cobblemon.mod.common.battles.ForfeitActionResponse")
            choice = new ForfeitResponse()
            npcTournamentTurns.forfeiting = true
        }
        let player = server.getPlayerList().getPlayer(Java.loadClass("java.util.UUID").fromString(entry.uuid))
        if (player) player.sendData("moddcorp.tournament_choice", { battleId: battleId })
        let ArrayList = Java.loadClass("java.util.ArrayList")
        let responses = new ArrayList()
        responses.add(choice)
        actor.setActionResponses(responses)
        state.request = null
        state.deadline = null
        let name = tournament.participants[entry.participantIndex].name
        npcTournamentAnnounce(server, forfeiting
            ? name + (state.misses >= 3 ? " forfeited after missing three decisions." : " forfeited because no legal automatic action was available.")
            : name + " missed a decision (" + state.misses + "/3); an action was chosen automatically.")
        if (forfeiting || tournament.phase !== "battling") return
    }
}

function npcTournamentBattleScore(actor) {
    let BigInteger = Java.loadClass("java.math.BigInteger")
    let numerator = BigInteger.ZERO
    let denominator = BigInteger.ONE
    let count = 0
    let pokemon = actor.getPokemonList()
    if (!pokemon || pokemon.isEmpty()) throw new Error("Cannot score a battle actor without a Pokémon team.")
    for (let i = 0; i < pokemon.size(); i++) {
        let member = pokemon.get(i)
        let health = Number(member.getHealth())
        let maximum = Number(member.getMaxHealth())
        if (!isFinite(health) || !isFinite(maximum) || maximum <= 0 || health < 0 || health > maximum) {
            throw new Error("Cannot score a Pokémon with invalid battle health.")
        }
        if (health === 0) continue
        count++
        let hp = BigInteger.valueOf(health)
        let max = BigInteger.valueOf(maximum)
        numerator = numerator.multiply(max).add(hp.multiply(denominator))
        denominator = denominator.multiply(max)
    }
    return { count: count, numerator: numerator, denominator: denominator }
}

function npcTournamentCompareBattleScores(left, right) {
    if (left.count !== right.count) return left.count > right.count ? 1 : -1
    return left.numerator.multiply(right.denominator).compareTo(right.numerator.multiply(left.denominator))
}

function npcTournamentResolveBattleDeadline(server, tournament, battle, api) {
    let arena = api.read(server)
    if (!arena.active || !arena.active.tournament || arena.active.entities.length !== 2) {
        throw new Error("Cannot identify the tournament battle participants.")
    }
    let actors = {}
    battle.getActors().forEach(actor => { actors[String(actor.getUuid())] = actor })
    let scores = arena.active.entities.map(entry => {
        let actor = actors[entry.uuid]
        if (!actor) throw new Error("Cannot find a tournament battle actor: " + entry.uuid)
        return npcTournamentBattleScore(actor)
    })
    let match = npcTournamentCurrentMatch(tournament)
    let indices = [npcTournamentEntrant(tournament, match.left), npcTournamentEntrant(tournament, match.right)]
    if (indices[0] == null || indices[1] == null) throw new Error("Cannot identify both timeout finalists.")
    let comparison = npcTournamentCompareBattleScores(scores[0], scores[1])
    match.resolved = true
    if (comparison === 0) {
        match.winner = null
        match.loser = null
        match.timedTie = indices
    } else {
        let winner = comparison > 0 ? 0 : 1
        match.winner = indices[winner]
        match.loser = indices[1 - winner]
    }
    delete tournament.battleDeadline
    npcTournamentDelay(server, tournament, "lingering", NPC_TOURNAMENT_DELAY)
    let players = []
    battle.getPlayers().forEach(player => players.push(player))
    api.stop(server)
    players.forEach(player => global.queuePlayerLevelCapRecovery(server, player))
    if (players.length) server.scheduleInTicks(21, () => {
        players.forEach(player => {
            let party = Java.loadClass("com.cobblemon.mod.common.Cobblemon").INSTANCE
                .getStorage().getParty(player.getUuid()).toGappyList()
            for (let i = 0; i < party.size(); i++) {
                let pokemon = party.get(i)
                if (pokemon) pokemon.heal()
            }
        })
    })
    npcTournamentAnnounce(server, comparison === 0
        ? "The battle reached 30 minutes and ended in a tie; neither battler advances."
        : npcTournamentName(tournament, match.winner) + " wins on the 30-minute battle limit.")
}

function npcTournamentComplete(server, tournament) {
    let finalMatch = tournament.matches[tournament.matches.length - 1]
    if (!finalMatch.resolved) throw new Error("Bracket has unresolved matches.")
    let winner = finalMatch.winner
    let rankings = [winner, null, null]
    if (tournament.size === 8 && !finalMatch.timedTie) rankings[1] = finalMatch.loser
    if (tournament.size === 12) {
        if (!finalMatch.timedTie) rankings[1] = finalMatch.loser
        if (tournament.matches[9].resolved) rankings[2] = tournament.matches[9].loser
    }
    let shares = tournament.size === 4 ? [1] : tournament.size === 8 ? [0.75, 0.25] : [0.75, 0.15, 0.10]
    if (tournament.playerTournament) {
        rankings.forEach((index, rank) => {
            if (index == null) return
            let participant = tournament.participants[index]
            if (!participant || participant.type !== "player" || !participant.prizeEligible) return
            let amount = Math.floor(tournament.prizePool * shares[rank])
            if (amount <= 0) return
            let player = server.getPlayerList().getPlayer(Java.loadClass("java.util.UUID").fromString(participant.uuid))
            if (player) npcTournamentCredit(player, amount)
            else npcTournamentQueueCredit(server, participant.uuid, amount)
            participant.prize = amount
        })
        if (finalMatch.timedTie) {
            let secondPrize = tournament.size === 4
                ? Math.floor(tournament.prizePool / 2)
                : Math.floor(tournament.prizePool * shares[1])
            let amount = Math.floor(secondPrize / 2)
            finalMatch.timedTie.forEach(index => {
                let participant = tournament.participants[index]
                if (!participant || participant.type !== "player" || !participant.prizeEligible || amount <= 0) return
                let player = server.getPlayerList().getPlayer(Java.loadClass("java.util.UUID").fromString(participant.uuid))
                if (player) npcTournamentCredit(player, amount)
                else npcTournamentQueueCredit(server, participant.uuid, amount)
                participant.prize = amount
            })
        }
    }
    tournament.participants.forEach(participant => { delete participant.team })
    tournament.current = null
    tournament.phase = "complete"
    npcTournamentSave(server, tournament)
    npcTournamentDeadline = null
    if (winner != null) npcTournamentLaunchFireworks(server, tournament)
    npcTournamentAnnounce(server, winner == null ? "The tournament ended without a champion." : "Champion: " + npcTournamentName(tournament, winner) + "!")
}

function npcTournamentLaunchFireworks(server, tournament) {
    let spots = global.npcDuelTournamentApi.read(server).spots
    if (!spots || spots.length !== 2 || spots.some(spot => !spot)) {
        console.error("[NPC TOURNAMENT] Cannot launch winner fireworks: arena spots are unavailable.")
        return
    }
    let nbt = '{Life:0,LifeTime:30,FireworksItem:{id:"minecraft:firework_rocket",Count:1b,tag:{Fireworks:{Flight:1b,Explosions:[{Type:1b,Colors:[I;16711680,16776960,255],Trail:1b,Flicker:1b}]}}}}'
    spots.forEach(spot => {
        let command = `execute in ${spot.dimension} run summon minecraft:firework_rocket ${spot.x} ${Number(spot.y) + 1} ${spot.z} ${nbt}`
        try {
            if (Number(server.runCommandSilent(command)) < 1) throw new Error("summon command returned failure")
        } catch (error) {
            console.error("[NPC TOURNAMENT] Could not launch winner firework at " + spot.dimension + ": " + error)
            let host = tournament.creatorUuid && server.getPlayerList().getPlayer(
                Java.loadClass("java.util.UUID").fromString(tournament.creatorUuid))
            if (host) host.tell("§cTournament ended, but a winner firework could not be launched. Check the server log.")
        }
    })
}

function npcTournamentRemainingEntrants(tournament) {
    let remaining = {}
    tournament.matches.forEach(match => {
        if (match.resolved) return
        ;[match.left, match.right].forEach(source => {
            let index = npcTournamentEntrant(tournament, source)
            if (index != null) remaining[index] = true
        })
    })
    return Object.keys(remaining).map(index => Number(index))
}

global.canHostSkipRemainingNpcMatches = (server, player) => {
    let tournament = npcTournamentRead(server)
    if (!tournament || !tournament.playerTournament ||
        tournament.creatorUuid !== String(player.getUuid()) ||
        ["registration", "opening_dialog", "countdown", "complete", "cancelled", "paused"].indexOf(tournament.phase) !== -1) return false
    let remaining = npcTournamentRemainingEntrants(tournament)
    return remaining.length > 0 && remaining.every(index => tournament.participants[index].type === "npc")
}

global.skipRemainingNpcMatchesForHost = (server, player) => {
    if (!global.canHostSkipRemainingNpcMatches(server, player)) {
        throw new Error("You can skip remaining battles only when you are the host and no players remain.")
    }
    let tournament = npcTournamentRead(server)
    try {
        npcTournamentSkip(server, tournament)
    } catch (error) {
        if (tournament.phase === "skipping") npcTournamentPause(server, tournament, error)
        throw error
    }
}

function npcTournamentSkip(server, tournament) {
    if (!tournament || tournament.phase === "complete" || tournament.phase === "cancelled") throw new Error("There is no active tournament.")
    let remaining = npcTournamentRemainingEntrants(tournament)
    if (remaining.some(index => tournament.participants[index].type !== "npc")) {
        throw new Error("Cannot skip while a player remains in the tournament.")
    }
    tournament.phase = "skipping"
    npcTournamentSave(server, tournament)
    npcTournamentClearArena(server)
    let next
    while ((next = npcTournamentNext(tournament)) !== -1) {
        let match = tournament.matches[next]
        let left = npcTournamentEntrant(tournament, match.left)
        let right = npcTournamentEntrant(tournament, match.right)
        match.winner = Math.random() < 0.5 ? left : right
        match.loser = match.winner === left ? right : left
        match.resolved = true
        npcTournamentAnnounce(server, npcTournamentName(tournament, match.winner) + " advances in match " + (next + 1) + ".")
    }
    npcTournamentComplete(server, tournament)
}

function npcTournamentStatus(player, tournament) {
    if (!tournament) throw new Error("There is no tournament bracket.")
    player.tell("§6Tournament: " + tournament.phase + " (" + tournament.mode + ")")
    if (tournament.phase === "registration") {
        let remaining = Math.max(0, Math.ceil((tournament.registrationUntil - Date.now()) / 1000))
        player.tell("§eSignups: " + tournament.participants.length + "/" + tournament.size + ", " + remaining + " seconds remaining; prize pool " + tournament.prizePool + ".")
    }
    let label = source => {
        let index = npcTournamentEntrant(tournament, source)
        return index == null ? "Winner of match " + (source.match + 1) : npcTournamentName(tournament, index)
    }
    tournament.matches.forEach((match, i) => {
        player.tell("§e" + (i + 1) + ": " + label(match.left) + " vs " + label(match.right) +
            (!match.resolved ? "" : " -> " +
                (match.winner == null ? "double disqualification" : npcTournamentName(tournament, match.winner))))
    })
    if (tournament.error) player.tell("§c" + tournament.error)
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event
    let command = (action, callback, publicCommand) => Commands.literal(action).requires(src => publicCommand || src.hasPermission(2)).executes(ctx => {
        let player = ctx.source.player
        if (!player) return 0
        try {
            callback(ctx.source.server, player)
            return 1
        } catch (error) {
            console.error("[NPC TOURNAMENT] " + action + " failed: " + error)
            player.tell("§cTournament " + action + " failed: " + error)
            return 0
        }
    })
    event.register(Commands.literal("moddcorptournament")
        .then(Commands.literal("tourney")
        .then(command("ready", (server, player) => global.npcTournamentReady(server, player), true))
        .then(command("forfeit", (server, player) => global.forfeitPlayerTournament(server, player), true))
        .then(command("status", (server, player) => npcTournamentStatus(player, npcTournamentRead(server)), true))
        .then(command("skip", (server, player) => {
            let tournament = npcTournamentRead(server)
            try { npcTournamentSkip(server, tournament) }
            catch (error) {
                if (tournament && tournament.phase === "skipping") npcTournamentPause(server, tournament, error)
                throw error
            }
        }))
        .then(command("cancel", (server, player) => npcTournamentCancelActiveAsOp(server, player)))
        .then(command("resume", (server, player) => {
            let tournament = npcTournamentRead(server)
            if (!tournament || tournament.phase !== "paused") throw new Error("No tournament is paused.")
            npcTournamentClearArena(server)
            tournament.error = null
            tournament.current = null
            npcTournamentRunId = tournament.id
            if (tournament.matches[tournament.matches.length - 1].resolved) {
                npcTournamentComplete(server, tournament)
            } else {
                npcTournamentDelay(server, tournament, "waiting_spawn", NPC_TOURNAMENT_DELAY)
                npcTournamentAnnounce(server, "Tournament resumed.")
            }
        }))))
})

ServerEvents.tick(event => {
    npcTournamentClock++
    let server = event.server
    let tournament = npcTournamentRead(server)
    if (!tournament || tournament.phase !== "waiting_battle") npcTournamentPadWait = null
    if (!tournament || tournament.phase !== "battling") npcTournamentTurns = null
    if (!tournament || tournament.phase === "complete" || tournament.phase === "cancelled" || tournament.phase === "paused") return
    if (npcTournamentRunId !== tournament.id) {
        npcTournamentPause(server, tournament, "Server or scripts restarted; the current match must be replayed")
        return
    }
    let api = global.npcDuelTournamentApi
    try {
        if (tournament.phase === "opening_dialog") return
        if (tournament.phase === "countdown") {
            if (Date.now() >= tournament.countdownUntil) {
                delete tournament.countdownUntil
                tournament.begun = true
                npcTournamentDelay(server, tournament, "waiting_spawn", 0)
            }
            return
        }
        if (tournament.phase === "registration") {
            let remaining = tournament.registrationUntil - Date.now()
            if (tournament.isPublic && !tournament.oneMinuteAnnounced && remaining <= 60000 && remaining > 0) {
                tournament.oneMinuteAnnounced = true
                npcTournamentSave(server, tournament)
                npcTournamentAnnouncePublic(server, "One minute remains to join " + tournament.creatorName + "'s tournament.")
            }
            if (remaining <= 0) npcTournamentBeginRegistration(server, tournament)
            return
        }
        if (tournament.phase === "battling") {
            let battle = api.battle()
            if (battle && !battle.getEnded() && tournament.battleDeadline &&
                Date.now() >= tournament.battleDeadline) {
                npcTournamentResolveBattleDeadline(server, tournament, battle, api)
                return
            }
            if (battle && !battle.getEnded()) {
                npcTournamentTickPlayerTurns(server, tournament, battle, api.read(server))
                if (tournament.phase !== "battling") return
            }
            if (npcTournamentClock % 20 !== 0) return
            let arena = api.read(server)
            if (!battle || battle.getEnded() || !arena.active || arena.active.entities.length !== 2 ||
                arena.active.entities.some(entry => entry.spawned !== false && !api.entity(server, entry.spot, entry.uuid))) {
                throw new Error("Battle or arena NPCs became unavailable without a victory result")
            }
            if (!tournament.battleDeadline) throw new Error("Tournament battle deadline is missing.")
            if (npcTournamentClock % 80 === 0) api.face(server, arena)
            return
        }
        if (tournament.phase === "waiting_battle" && tournament.matchDeadline &&
            !tournament.readyPrompted && Date.now() >= tournament.matchDeadline - 120000) {
            tournament.readyPrompted = true
            npcTournamentSave(server, tournament)
            npcTournamentAnnounce(server, "The battle has not started after one minute. Players may use /moddcorptournament tourney ready; the battle can still start without it.")
        }
        if (tournament.phase === "waiting_battle" && tournament.matchDeadline) {
            npcTournamentCheckPads(server, tournament, api)
            if (tournament.phase !== "waiting_battle") return
        }
        if (npcTournamentDeadline == null || npcTournamentClock < npcTournamentDeadline) return
        if (tournament.phase === "lingering") {
            npcTournamentClearArena(server)
            if (tournament.matches[tournament.matches.length - 1].resolved) npcTournamentComplete(server, tournament)
            else npcTournamentDelay(server, tournament, "waiting_spawn", NPC_TOURNAMENT_DELAY)
        } else if (tournament.phase === "waiting_spawn") {
            let next = npcTournamentNext(tournament)
            if (next < 0) {
                if (tournament.matches[tournament.matches.length - 1].resolved) npcTournamentComplete(server, tournament)
                else throw new Error("No playable match in bracket.")
                return
            }
            let match = tournament.matches[next]
            let leftIndex = npcTournamentEntrant(tournament, match.left)
            let rightIndex = npcTournamentEntrant(tournament, match.right)
            let left = tournament.participants[leftIndex]
            let right = tournament.participants[rightIndex]
            tournament.current = next
            delete tournament.matchDeadline
            delete tournament.readyPrompted
            delete tournament.battleDeadline
            tournament.ready = {}
            npcTournamentSave(server, tournament)
            api.stageTournament(server, tournament.requester, tournament, [
                { index: leftIndex, type: left.type, key: left.key, uuid: left.uuid, name: left.name },
                { index: rightIndex, type: right.type, key: right.key, uuid: right.uuid, name: right.name }
            ])
            npcTournamentAnnounce(server, "Match " + (next + 1) + ": " + left.name + " vs " + right.name + ".")
            npcTournamentDelay(server, tournament, "waiting_battle", NPC_TOURNAMENT_DELAY)
        } else if (tournament.phase === "waiting_battle") {
            let match = tournament.matches[tournament.current]
            let left = tournament.participants[npcTournamentEntrant(tournament, match.left)]
            let right = tournament.participants[npcTournamentEntrant(tournament, match.right)]
            if (left.type === "npc" && right.type === "npc") {
                api.beginTournament(server, tournament)
                tournament.battleDeadline = Date.now() + NPC_TOURNAMENT_BATTLE_MS
                npcTournamentDelay(server, tournament, "battling", 0)
            } else if (!tournament.matchDeadline) {
                tournament.matchDeadline = Date.now() + 180000
                tournament.readyPrompted = false
                tournament.ready = {}
                npcTournamentSave(server, tournament)
                npcTournamentAnnounce(server, left.type === "player" && right.type === "player"
                    ? "The players have three minutes to stand on opposite arena spots for five seconds, or right-click each other, to start their battle."
                    : "The player has three minutes to stand on the empty arena spot for five seconds, or right-click " +
                        (left.type === "npc" ? left.name : right.name) + ", to start the battle.")
                npcTournamentDelay(server, tournament, "waiting_battle", 3600)
            } else {
                npcTournamentResolveTimeout(server, tournament)
            }
        } else throw new Error("Invalid tournament phase: " + tournament.phase)
    } catch (error) {
        npcTournamentPause(server, tournament, error)
    }
})

// Tournament battle item restrictions.

const TournamentItemBattleRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
const TournamentPokemonSelectingItem = Java.loadClass("com.cobblemon.mod.common.api.item.PokemonSelectingItem")
const TournamentPokemonMoveSelectingItem = Java.loadClass("com.cobblemon.mod.common.api.item.PokemonAndMoveSelectingItem")
const TournamentBagItemConvertible = Java.loadClass("com.cobblemon.mod.common.item.battle.BagItemConvertible")
const TournamentInteractOrBagItem = Java.loadClass("com.cobblemon.mod.common.item.interactive.InteractOrBagItem")

function isTournamentBagItem(item) {
    let type = item.getItem()
    return item.hasTag("sunlit_cobblemon:bag_item") ||
        type instanceof TournamentPokemonSelectingItem ||
        type instanceof TournamentPokemonMoveSelectingItem ||
        type instanceof TournamentBagItemConvertible ||
        type instanceof TournamentInteractOrBagItem
}

function restrictTournamentItemUse(event) {
    if (!isTournamentBagItem(event.item)) return
    let battle = TournamentItemBattleRegistry.getBattleByParticipatingPlayerId(event.player.getUuid())
    if (!battle || !global.isTournamentBattle(battle)) return
    event.player.tell("§cBag items cannot be used during tournament battles.")
    event.cancel()
}

ItemEvents.rightClicked(event => restrictTournamentItemUse(event))
ItemEvents.entityInteracted(event => {
    if (String(event.target.type) === "cobblemon:pokemon") restrictTournamentItemUse(event)
})

// Tournament organizer interactions.

const TOURNAMENT_ORGANIZER_DIALOG = "tournament_organizer"
const TournamentOrganizerBattles = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE
const TournamentOrganizerUUID = Java.loadClass("java.util.UUID")
const TournamentOrganizerResourceLocation = Java.loadClass("net.minecraft.resources.ResourceLocation")
const TournamentOrganizerVec3 = Java.loadClass("net.minecraft.world.phys.Vec3")
const TournamentOrganizerComponent = Java.loadClass("net.minecraft.network.chat.Component")
const TournamentOrganizerPresetHandler = Java.loadClass("de.markusbordihn.easynpc.handler.PresetHandler")
const TOURNAMENT_ORGANIZER_PRESET = new TournamentOrganizerResourceLocation(
    "easy_npc:preset/humanoid/tournament_organizer.npc.nbt")
let tournamentOrganizerOffers = {}

global.isTournamentOrganizer = target => {
    if (!target) return false
    let names = []
    if (typeof target.getCustomName === "function") {
        let name = target.getCustomName()
        if (name) names.push(String(name.getString()))
    }
    if (typeof target.getName === "function") names.push(String(target.getName().getString()))
    let nbt = target.nbt
    if (nbt && nbt.CustomName) names.push(String(nbt.CustomName.toString()))
    return names.some(name =>
        name.indexOf("dialog.npc.tournament_organizer.name") !== -1 ||
        name.indexOf("Tournament Organizer") !== -1)
}

function tournamentOrganizerOffer(server, player) {
    let id = String(player.getUuid())
    let offer = tournamentOrganizerOffers[id]
    if (!offer || Date.now() - offer.createdAt > 300000) throw new Error("Talk to the Tournament Organizer again.")
    if (!player.stages.has("e4_complete") &&
        !(offer.allowOperatorCancel && server.getPlayerList().isOp(player.getGameProfile()))) {
        throw new Error("Complete the Elite Four before entering tournaments.")
    }
    if (TournamentOrganizerBattles.getBattleByParticipatingPlayerId(player.getUuid())) throw new Error("You cannot use the organizer while battling.")
    if (String(player.level.dimension) !== offer.spot.dimension) throw new Error("Return to the Tournament Organizer.")
    let target = global.npcDuelTournamentApi.entity(server, offer.spot, offer.uuid)
    if (!target || !global.isTournamentOrganizer(target)) throw new Error("The Tournament Organizer is unavailable.")
    let dx = Number(player.x) - Number(target.x), dy = Number(player.y) - Number(target.y), dz = Number(player.z) - Number(target.z)
    if (dx * dx + dy * dy + dz * dz > 100) throw new Error("Return to the Tournament Organizer.")
    return offer
}

global.handleTournamentOrganizer = (server, player, target) => {
    let active = global.npcTournamentState(server)
    let isOp = server.getPlayerList().isOp(player.getGameProfile())
    let activeTournament = global.npcTournamentActive(server)
    if (!player.stages.has("e4_complete") && !(isOp && activeTournament)) {
        player.tell("§cYou must complete the Elite Four before using tournaments.")
        return
    }
    if (TournamentOrganizerBattles.getBattleByParticipatingPlayerId(player.getUuid())) {
        player.tell("§cYou cannot use the organizer while battling.")
        return
    }
    let id = String(player.getUuid())
    if (active && active.phase === "registration") {
        if (isOp) {
            tournamentOrganizerOffers[id] = {
                uuid: String(target.getUuid()), createdAt: Date.now(), size: active.size, allowOperatorCancel: true,
                spot: { dimension: String(player.level.dimension), x: Number(target.x), y: Number(target.y), z: Number(target.z) }
            }
            if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} tournament_organizer_admin`)) < 1) {
                delete tournamentOrganizerOffers[id]
                player.tell("§cCould not open the tournament organizer dialog.")
            }
            return
        }
        tournamentOrganizerOffers[id] = {
            uuid: String(target.getUuid()), createdAt: Date.now(), size: active.size,
            spot: { dimension: String(player.level.dimension), x: Number(target.x), y: Number(target.y), z: Number(target.z) }
        }
        if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} tournament_registration`)) < 1) {
            delete tournamentOrganizerOffers[id]
            player.tell("§cCould not open the registration dialog.")
        }
        return
    }
    if (activeTournament) {
        if (isOp) {
            let canSkip = global.canHostSkipRemainingNpcMatches(server, player)
            tournamentOrganizerOffers[id] = {
                uuid: String(target.getUuid()), createdAt: Date.now(), size: active.size, allowOperatorCancel: true,
                spot: { dimension: String(player.level.dimension), x: Number(target.x), y: Number(target.y), z: Number(target.z) }
            }
            let dialog = canSkip ? "tournament_organizer_admin_skip" : "tournament_organizer_admin"
            if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${dialog}`)) < 1) {
                delete tournamentOrganizerOffers[id]
                player.tell("§cCould not open the tournament organizer dialog.")
            }
            return
        }
        if (global.canHostSkipRemainingNpcMatches(server, player)) {
            tournamentOrganizerOffers[id] = {
                uuid: String(target.getUuid()), createdAt: Date.now(), size: active.size,
                spot: { dimension: String(player.level.dimension), x: Number(target.x), y: Number(target.y), z: Number(target.z) }
            }
            if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} tournament_organizer_active`)) < 1) {
                delete tournamentOrganizerOffers[id]
                player.tell("§cCould not open the tournament organizer dialog.")
            }
            return
        }
        player.tell("§eA tournament is already in progress. Use /moddcorptournament tourney status to view it.")
        return
    }
    tournamentOrganizerOffers[id] = {
        uuid: String(target.getUuid()), createdAt: Date.now(), size: null,
        spot: { dimension: String(player.level.dimension), x: Number(target.x), y: Number(target.y), z: Number(target.z) }
    }
    if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${TOURNAMENT_ORGANIZER_DIALOG}`)) < 1) {
        delete tournamentOrganizerOffers[id]
        console.error("[TOURNAMENT ORGANIZER] Could not open the organizer dialog.")
        player.tell("§cCould not open the tournament dialog. Check the server log.")
    }
}

function tournamentOrganizerCreate(ctx) {
    let player = ctx.source.player
    if (!player) return 0
    let server = ctx.source.server
    let level = server.getLevel(new TournamentOrganizerResourceLocation(String(player.level.dimension)))
    if (!level) {
        player.tell("§cCould not find your current dimension.")
        return 0
    }
    let uuid = TournamentOrganizerUUID.randomUUID()
    let position = new TournamentOrganizerVec3(Number(player.x), Number(player.y), Number(player.z))
    let entity = null
    try {
        let imported = TournamentOrganizerPresetHandler.importCustomPreset(
            level, TOURNAMENT_ORGANIZER_PRESET, position, uuid, null)
        entity = level.getEntity(uuid)
        if (!imported || !entity) throw new Error("Preset import did not create an NPC.")
        entity.setCustomName(TournamentOrganizerComponent.literal("Tournament Organizer"))
        entity.setCustomNameVisible(true)
    } catch (error) {
        if (entity) entity.discard()
        console.error("[TOURNAMENT ORGANIZER] Could not create the organizer: " + error)
        player.tell("§cCould not create the Tournament Organizer. Check the server log and preset.")
        return 0
    }
    player.tell("§aTournament Organizer spawned at your position.")
    return 1
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event
    event.register(Commands.literal("moddcorptournament")
        .then(Commands.literal("organizer")
        .then(Commands.literal("create").requires(src => src.hasPermission(2)).executes(ctx => tournamentOrganizerCreate(ctx)))
        .then(Commands.literal("cancel").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            delete tournamentOrganizerOffers[String(player.getUuid())]
            return 1
        }))
        .then(Commands.literal("size").then(Commands.argument("size", Arguments.INTEGER.create(event)).executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                let offer = tournamentOrganizerOffer(ctx.source.server, player)
                let size = Number(Arguments.INTEGER.getResult(ctx, "size"))
                if ([4, 8, 12].indexOf(size) === -1) throw new Error("Choose 4, 8, or 12 participants.")
                offer.size = size
                return 1
            } catch (error) {
                player.tell("§cTournament setup failed: " + error)
                return 0
            }
        })))
        .then(Commands.literal("type").then(Commands.argument("kind", Arguments.STRING.create(event)).executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                let offer = tournamentOrganizerOffer(ctx.source.server, player)
                let kind = String(Arguments.STRING.getResult(ctx, "kind")).toLowerCase()
                if (kind !== "npc" && kind !== "player") throw new Error("Choose an NPC or player tournament.")
                offer.kind = kind
                return 1
            } catch (error) { player.tell("§cTournament setup failed: " + error); return 0 }
        })))
        .then(Commands.literal("privacy").then(Commands.argument("visibility", Arguments.STRING.create(event)).executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                let offer = tournamentOrganizerOffer(ctx.source.server, player)
                let visibility = String(Arguments.STRING.getResult(ctx, "visibility")).toLowerCase()
                if (visibility !== "public" && visibility !== "private") throw new Error("Choose public or private.")
                offer.isPublic = visibility === "public"
                offer.kind = "player"
                return 1
            } catch (error) { player.tell("§cTournament setup failed: " + error); return 0 }
        })))
        .then(Commands.literal("start").then(Commands.argument("mode", Arguments.STRING.create(event)).executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            let server = ctx.source.server
            try {
                let offer = tournamentOrganizerOffer(server, player)
                if ([4, 8, 12].indexOf(offer.size) === -1) throw new Error("Choose a tournament size first.")
                let mode = String(Arguments.STRING.getResult(ctx, "mode")).toLowerCase()
                if (offer.kind === "player") throw new Error("Player tournament setup should use the registration option.")
                if (offer.kind !== "npc") throw new Error("Choose NPC or player tournament first.")
                let tournamentId = global.startOrganizerNpcTournament(server, player, offer.size, mode, { uuid: offer.uuid, spot: offer.spot })
                delete tournamentOrganizerOffers[String(player.getUuid())]
                server.scheduleInTicks(1, () => {
                    try {
                        global.openOrganizerNpcTournament(server, player, tournamentId)
                    } catch (error) {
                        console.error("[TOURNAMENT ORGANIZER] Could not start countdown: " + error)
                        player.tell("§cCould not open the tournament countdown. Check the server log.")
                    }
                })
                return 1
            } catch (error) {
                console.error("[TOURNAMENT ORGANIZER] Tournament setup failed: " + error)
                player.tell("§cTournament setup failed: " + error)
                return 0
            }
        })))
        .then(Commands.literal("register").then(Commands.argument("mode", Arguments.STRING.create(event)).executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            let server = ctx.source.server
            try {
                let offer = tournamentOrganizerOffer(server, player)
                if (offer.kind !== "player" || [4, 8, 12].indexOf(offer.size) === -1 ||
                    typeof offer.isPublic !== "boolean") throw new Error("Finish the player tournament setup first.")
                global.registerPlayerTournament(server, player, offer.size,
                    String(Arguments.STRING.getResult(ctx, "mode")).toLowerCase(), offer.isPublic,
                    { uuid: offer.uuid, spot: offer.spot })
                delete tournamentOrganizerOffers[String(player.getUuid())]
                player.tell("§aTournament registered. Signups close in five minutes.")
                return 1
            } catch (error) {
                console.error("[TOURNAMENT ORGANIZER] Player registration failed: " + error)
                player.tell("§cTournament registration failed: " + error)
                return 0
            }
        })))
        .then(Commands.literal("join").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                tournamentOrganizerOffer(ctx.source.server, player)
                global.joinPlayerTournament(ctx.source.server, player)
                return 1
            } catch (error) {
                player.tell("§cTournament signup failed: " + error)
                return 0
            }
        }))
        .then(Commands.literal("leave").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                tournamentOrganizerOffer(ctx.source.server, player)
                global.leavePlayerTournament(ctx.source.server, player)
                return 1
            } catch (error) {
                player.tell("§cTournament withdrawal failed: " + error)
                return 0
            }
        }))
        .then(Commands.literal("startnow").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                tournamentOrganizerOffer(ctx.source.server, player)
                global.startPlayerTournamentNow(ctx.source.server, player)
                return 1
            } catch (error) {
                player.tell("§cTournament could not start early: " + error)
                return 0
            }
        }))
        .then(Commands.literal("cancelregistration").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                tournamentOrganizerOffer(ctx.source.server, player)
                global.cancelPlayerTournamentRegistration(ctx.source.server, player)
                return 1
            } catch (error) {
                player.tell("§cTournament could not be cancelled: " + error)
                return 0
            }
        }))
        .then(Commands.literal("skipnpc").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                tournamentOrganizerOffer(ctx.source.server, player)
                global.skipRemainingNpcMatchesForHost(ctx.source.server, player)
                delete tournamentOrganizerOffers[String(player.getUuid())]
                return 1
            } catch (error) {
                player.tell("§cTournament skip failed: " + error)
                return 0
            }
        }))
        .then(Commands.literal("cancelactive").executes(ctx => {
            let player = ctx.source.player
            if (!player) return 0
            try {
                tournamentOrganizerOffer(ctx.source.server, player)
                global.cancelActiveTournamentAsOp(ctx.source.server, player)
                delete tournamentOrganizerOffers[String(player.getUuid())]
                return 1
            } catch (error) {
                player.tell("§cTournament cancellation failed: " + error)
                return 0
            }
        })))
)})

PlayerEvents.loggedOut(event => {
    delete tournamentOrganizerOffers[String(event.player.getUuid())]
})

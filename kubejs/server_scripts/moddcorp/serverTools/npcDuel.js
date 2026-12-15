console.info("[MODDCORP] npcDuel.js loaded")

// /moddcorpnpcbattle start <first> <second> <normal|random>
// Both team modes generate level-50 teams; normal uses the trainer's pool.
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

function npcDuelTrainer(key, info, mode) {
    let catalog = global.loadPokemonCatalog()
    let candidates = mode === "normal" ? npcDuelPoolCandidates(key, catalog) : npcDuelTerminalCandidates(catalog)
    let team = global.generateRandomTeam("hard", candidates, null, null, 6, { uniformSpecies: true })
    if (!team || team.length !== 6) throw new Error("Could not generate six Pokémon for " + info.npc)
    global.prepareRandomBattleTeam(team, "hard")
    team.forEach(member => {
        member.spread = {
            ivs: { hp: 31, attack: 31, defence: 31, special_attack: 31, special_defence: 31, speed: 31 },
            evs: { hp: 0, attack: 0, defence: 0, special_attack: 0, special_defence: 0, speed: 0 }
        }
    })
    return global.buildRandomBattleTrainer(team, "hard", npcDuelName(info))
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
    if (mode !== "normal" && mode !== "random") throw new Error("Team mode must be normal or random.")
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
    let trainers = [npcDuelTrainer(first, a, mode), npcDuelTrainer(second, b, mode)]
    let ids = [String(NpcDuelUUID.randomUUID()), String(NpcDuelUUID.randomUUID())]
    state.active = { requester: String(player.getUuid()), entities: [{ uuid: ids[0], spot: s[0] }, { uuid: ids[1], spot: s[1] }] }
    npcDuelSave(server, state)
    try {
        let entities = [npcDuelSpawn(server, s[0], a, ids[0]), npcDuelSpawn(server, s[1], b, ids[1])]
        npcDuelFace(server, state)
        let Actor = Java.loadClass("com.selfdot.cobblemontrainers.trainer.EntityBackerTrainerBattleActor")
        let AI = Java.loadClass("com.selfdot.cobblemontrainers.ai.ScoreBattleAI")
        let Side = Java.loadClass("com.cobblemon.mod.common.battles.BattleSide")
        let actors = trainers.map((trainer, i) => npcDuelCreateActor(server, Actor, npcDuelName(i === 0 ? a : b), entities[i], NpcDuelUUID.fromString(ids[i]), trainer.rollBattleTeam(), new AI(trainer.getAiLevel())))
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
            return global.spectateNpcDuel(player)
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

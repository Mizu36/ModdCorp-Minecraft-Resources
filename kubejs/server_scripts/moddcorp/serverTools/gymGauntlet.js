console.info("[MODDCORP] gymGauntlet.js loaded");

const gymGauntletRounds = [
    { npcId: "gym_leader_bug_shino", model: "humanoid", encounterId: "bug_leader_gauntlet" },
    { npcId: "gym_leader_ground_ashley", model: "humanoid_slim", encounterId: "ground_leader_gauntlet" },
    { npcId: "gym_leader_water_kamiya", model: "humanoid_slim", encounterId: "water_leader_gauntlet" },
    { npcId: "gym_leader_poison_kinoko", model: "humanoid_slim", encounterId: "poison_leader_gauntlet" },
    { npcId: "gym_leader_fire_tim", model: "humanoid", encounterId: "fire_leader_gauntlet" },
    { npcId: "gym_leader_electric_voltaire", model: "humanoid", encounterId: "electric_leader_gauntlet" },
    { npcId: "gym_leader_ice_glacia", model: "humanoid_slim", encounterId: "ice_leader_gauntlet" },
    { npcId: "gym_leader_normal_maddie", model: "humanoid_slim", encounterId: "normal_leader_gauntlet" },
];

const eliteFourGauntletRounds = [
    { npcId: "elite_four_grass_chigusa", model: "humanoid_slim", encounterId: "e4_grass_gauntlet"},
    { npcId: "elite_four_ghost_acerola", model: "humanoid_slim", encounterId: "e4_ghost_gauntlet"},
    { npcId: "elite_four_steel_silas", model: "humanoid", encounterId: "e4_steel_gauntlet"},
    { npcId: "elite_four_dragon_ragnar", model: "humanoid", encounterId: "e4_dragon_gauntlet"},
    { npcId: "champion_mizu", model: "humanoid_slim", encounterId: "champion_gauntlet"}
];

const fullLeagueGauntletRounds = gymGauntletRounds.concat(eliteFourGauntletRounds);

const GAUNTLET_MODES = {
    gyms: { rounds: gymGauntletRounds, label: "Gym Gauntlet", stages: ["gym_leader_rematch_gauntlet_complete"] },
    elite_four: { rounds: eliteFourGauntletRounds, label: "Elite Four Gauntlet", stages: ["elite_four_rematch_gauntlet_complete"] },
    full: { rounds: fullLeagueGauntletRounds, label: "Full League Gauntlet", stages: ["gym_leader_rematch_gauntlet_complete", "elite_four_rematch_gauntlet_complete", "full_league_gauntlet_complete"] },
};
const GAUNTLET_DATA_KEY = "moddcorp_gym_gauntlet";
const GAUNTLET_REWARDS_KEY = "moddcorp_gauntlet_rewards";
const GAUNTLET_CANDIES = [
    "cobblemon:courage_candy", "cobblemon:health_candy", "cobblemon:mighty_candy",
    "cobblemon:quick_candy", "cobblemon:smart_candy", "cobblemon:tough_candy"
];
const GAUNTLET_REWARDS = {
    gyms: { medallions: 5, patches: 1, branches: [1, 3], candies: [1, 4], xp: [5, 10], pack: "sunlit_cobblemon:greater_tm_pack", packs: 2 },
    elite_four: { medallions: 3, patches: 1, branches: [1, 3], candies: [1, 4], xp: [5, 10], pack: "sunlit_cobblemon:greater_tm_pack", packs: 2 },
    full: { medallions: 10, patches: 2, branches: [2, 5], candies: [2, 8], xp: [5, 20], pack: "sunlit_cobblemon:prismatic_tm_pack", packs: 1 }
};
const GAUNTLET_HOST_PRESET = "easy_npc:preset/humanoid/gym_gauntlet.npc.nbt";
const GauntletUUID = Java.loadClass("java.util.UUID");
const GauntletResourceLocation = Java.loadClass("net.minecraft.resources.ResourceLocation");
const GauntletBattleRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE;
const GauntletComponent = Java.loadClass("net.minecraft.network.chat.Component");
const gymGauntletOffers = {};

const GAUNTLET_MAX_NPCS = 3;

function readGauntletRewards(player) {
    let data = player.persistentData;
    return data.contains(GAUNTLET_REWARDS_KEY)
        ? JSON.parse(String(data.getString(GAUNTLET_REWARDS_KEY)))
        : { completed: {}, lastRuns: {}, pending: [] };
}

function saveGauntletRewards(player, rewards) {
    player.persistentData.putString(GAUNTLET_REWARDS_KEY, JSON.stringify(rewards));
}

function gauntletRandomCount(range) {
    return range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
}

function makeGauntletRewardItems(mode, first) {
    const config = GAUNTLET_REWARDS[mode];
    if (!config) throw new Error("Unknown reward mode: " + mode);
    let items = [];
    function add(id, count) {
        let existing = items.find(item => item.id === id);
        if (existing) existing.count += count;
        else items.push({ id: id, count: count });
    }
    if (first) {
        add("sunlit_cobblemon:sunlit_league_medallion", config.medallions);
        add("unimplemented_items:ability_patch", config.patches);
    }
    add("sunlit_cobblemon:sun_essence", 1);
    add("sunlit_cobblemon:mystica_branch", gauntletRandomCount(config.branches));
    let candyCount = gauntletRandomCount(config.candies);
    for (let i = 0; i < candyCount; i++) add(GAUNTLET_CANDIES[Math.floor(Math.random() * GAUNTLET_CANDIES.length)], 1);
    add("cobblemon:exp_candy_xl", gauntletRandomCount(config.xp));
    add(config.pack, config.packs);
    if (mode === "full") add("unimplemented_items:bottle_cap", 1);
    return items;
}

function makeGauntletRewardChest(items) {
    let contents = items.map((item, slot) => {
        if (!item || typeof item.id !== "string" || !/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(item.id) ||
            !Number.isInteger(item.count) || item.count < 1 || item.count > 64 || Item.of(item.id, item.count).isEmpty()) {
            throw new Error("Invalid gauntlet reward: " + JSON.stringify(item));
        }
        return `{Count:${item.count}b,Slot:${slot}b,id:"${item.id}"}`;
    });
    if (contents.length > 27) throw new Error("Too many items for gauntlet reward chest");
    let chest = Item.of("minecraft:chest",
        `{BlockEntityTag:{Items:[${contents.join(",")}]},display:{Name:'{"text":"Gauntlet Rewards","color":"gold","italic":false}',Lore:['{"text":"Place to open","color":"gray"}']}}`);
    if (chest.isEmpty()) throw new Error("Could not create gauntlet reward chest");
    return chest;
}

function deliverGauntletRewards(player) {
    try {
        let rewards = readGauntletRewards(player);
        while (rewards.pending.length > 0) {
            let chest = makeGauntletRewardChest(rewards.pending[0]);
            if (!player.getInventory().add(chest)) {
                player.tell("§eYour gauntlet reward chest is waiting. Free an inventory slot and speak to the Gauntlet NPC.");
                return false;
            }
            rewards.pending.shift();
            saveGauntletRewards(player, rewards);
            player.tell("§aYou received a gauntlet reward chest! Place it to open it.");
        }
        return true;
    } catch (error) {
        console.error("[GYM GAUNTLET] Reward delivery failed for " + player.username + ": " + error);
        player.tell("§cYour gauntlet reward could not be delivered. Contact an administrator and check the server log.");
        return false;
    }
}

function queueGauntletReward(player, state) {
    let rewards = readGauntletRewards(player);
    if (rewards.lastRuns[state.mode] === state.runId) return;
    let items = makeGauntletRewardItems(state.mode, !rewards.completed[state.mode]);
    makeGauntletRewardChest(items);
    rewards.pending.push(items);
    rewards.completed[state.mode] = true;
    rewards.lastRuns[state.mode] = state.runId;
    saveGauntletRewards(player, rewards);
}

// Every registered gauntlet NPC has its own state object, so runs can happen in parallel.
// Older saves hold a single state object, which is read as a one-NPC list.
function readGymGauntlets(server) {
    let data = server.persistentData;
    if (!data.contains(GAUNTLET_DATA_KEY)) return [];
    let parsed = JSON.parse(String(data.getString(GAUNTLET_DATA_KEY)));
    if (parsed && Array.isArray(parsed.npcs)) return parsed.npcs;
    return parsed && parsed.uuid ? [parsed] : [];
}

function writeGymGauntlets(server, states) {
    if (states.length === 0) server.persistentData.remove(GAUNTLET_DATA_KEY);
    else server.persistentData.putString(GAUNTLET_DATA_KEY, JSON.stringify({ npcs: states }));
}

function readGymGauntletByNpc(server, npcUuid) {
    return readGymGauntlets(server).find(s => s.uuid === npcUuid) || null;
}

function readGymGauntletByOwner(server, playerId) {
    return readGymGauntlets(server).find(s => s.phase !== "idle" && s.owner === playerId) || null;
}

function saveGymGauntlet(server, state) {
    let states = readGymGauntlets(server);
    let index = states.findIndex(s => s.uuid === state.uuid);
    if (index === -1) states.push(state);
    else states[index] = state;
    writeGymGauntlets(server, states);
}

function gauntletPlayer(server, uuid) {
    return server.getPlayerList().getPlayer(GauntletUUID.fromString(uuid));
}

function gauntletBattleActive(uuid) {
    return GauntletBattleRegistry.getBattleByParticipatingPlayerId(GauntletUUID.fromString(uuid)) != null;
}

function showGauntletDialog(server, player, dialogId) {
    if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${dialogId}`)) < 1) {
        console.error(`[GYM GAUNTLET] Could not show dialog ${dialogId} for ${player.username}.`);
        player.tell("§cCould not open the Gym Gauntlet dialog. Check the server log.");
        return false;
    }
    return true;
}

function replaceGauntletPreset(server, state, preset) {
    const level = server.getLevel(new GauntletResourceLocation(state.dimension));
    const npc = level && level.getEntity(GauntletUUID.fromString(state.uuid));
    if (!npc) return false;
    state.x = Number(npc.x);
    state.y = Number(npc.y);
    state.z = Number(npc.z);
    saveGymGauntlet(server, state);
    const result = server.runCommandSilent(`execute in ${state.dimension} run easy_npc preset import custom ${preset} ${state.x} ${state.y} ${state.z} ${state.uuid}`);
    if (Number(result) < 1) {
        console.error(`[GYM GAUNTLET] Failed to import ${preset} for ${state.uuid}; use /moddcorpgymgauntlet reset after fixing the preset.`);
        state.phase = "error";
        saveGymGauntlet(server, state);
        return false;
    }
    return true;
}

function validateGymGauntletRounds(player, mode) {
    const config = GAUNTLET_MODES[mode];
    if (!config) return false;
    for (const round of config.rounds) {
        if (!global.leagueConfig[round.encounterId] || !global.leagueConfig[round.encounterId].trainerId) {
            player.tell("§cThe Gym Gauntlet has an invalid opponent configuration. Check the server log.");
            console.error("[GYM GAUNTLET] Invalid round configuration: " + JSON.stringify(round));
            return false;
        }
    }
    return true;
}

function gauntletRound(state) {
    const config = GAUNTLET_MODES[state.mode];
    return config && state.order && config.rounds[state.order[state.round]];
}

function gauntletPreset(round) {
    return `easy_npc:preset/${round.model}/${round.npcId}.npc.nbt`;
}

function showRoundDialog(server, state, suffix, delay) {
    const owner = state.owner;
    const runId = state.runId;
    const roundIndex = state.round;
    const phase = state.phase;
    const npcUuid = state.uuid;
    server.scheduleInTicks(delay, () => {
        const current = readGymGauntletByNpc(server, npcUuid);
        if (!current || current.runId !== runId || current.owner !== owner || current.round !== roundIndex || current.phase !== phase) return;
        const player = gauntletPlayer(server, owner);
        const round = gauntletRound(current);
        if (!player || !round) {
            current.phase = "aborting";
            saveGymGauntlet(server, current);
            return;
        }
        if (!showGauntletDialog(server, player, `${round.npcId}_gauntlet_${suffix}`)) {
            current.phase = "error";
            saveGymGauntlet(server, current);
        }
    });
}

global.isGymGauntletLocked = (server, target) => {
    const state = readGymGauntletByNpc(server, String(target.getUuid()));
    return !!state && state.phase !== "idle";
};

global.handleGymGauntletInteraction = (server, target, player) => {
    const state = readGymGauntletByNpc(server, String(target.getUuid()));
    if (!state) return false;
    deliverGauntletRewards(player);
    const playerId = String(player.getUuid());
    if (state.phase !== "idle") {
        player.tell("§eThe Gym Gauntlet is currently in use.");
    } else if (readGymGauntletByOwner(server, playerId)) {
        player.tell("§eYou are already running a Gym Gauntlet.");
    } else if (!player.stages.has("e4_complete")) {
        player.tell("§cYou must complete the Elite Four before taking a gauntlet challenge.");
    } else {
        gymGauntletOffers[playerId] = { time: Date.now(), npc: state.uuid };
        showGauntletDialog(server, player, "gym_gauntlet_choice_dialog");
    }
    return true;
};

function startGymGauntletBattle(server, player) {
    const playerId = String(player.getUuid());
    const state = readGymGauntletByOwner(server, playerId);
    const round = state && gauntletRound(state);
    if (!state || state.owner !== playerId || state.phase !== "intro" || !round) {
        player.tell("§cThat is not the current Gym Gauntlet battle.");
        return false;
    }
    if (gauntletBattleActive(playerId)) {
        player.tell("§cYou are already in a battle.");
        state.phase = "aborting";
        saveGymGauntlet(server, state);
        return false;
    }
    const party = global.getPlayerParty(player);
    let healthy = false;
    if (party) party.forEach(pokemon => { if (pokemon.getCurrentHealth() > 0) healthy = true; });
    if (!healthy) {
        player.tell("§cYou need a healthy Pokémon to challenge the Gym Gauntlet.");
        state.phase = "aborting";
        saveGymGauntlet(server, state);
        return false;
    }
    const encounterId = round.encounterId;
    const trainerId = global.leagueConfig[encounterId].trainerId;
    state.phase = "starting";
    saveGymGauntlet(server, state);
    global.pendingNpcBattles[playerId] = { encounterId: encounterId, trainerId: trainerId, requestedAt: Date.now(), started: false, gymGauntlet: true };
    if (Number(server.runCommandSilent(`trainers makebattle ${player.username} ${trainerId} ${state.uuid}`)) < 1) {
        delete global.pendingNpcBattles[playerId];
        state.phase = "aborting";
        saveGymGauntlet(server, state);
        console.error("[GYM GAUNTLET] Could not start battle against " + trainerId);
        player.tell("§cThe Gym Gauntlet battle could not be started.");
        return false;
    }
    return true;
}

global.finishGymGauntletBattle = (server, player, won) => {
    const state = readGymGauntletByOwner(server, String(player.getUuid()));
    if (state && state.owner === String(player.getUuid()) && state.phase === "aborting") return;
    if (!state || state.owner !== String(player.getUuid()) || state.phase !== "starting") {
        console.error("[GYM GAUNTLET] Battle ended without a matching active run.");
        return;
    }
    const round = gauntletRound(state);
    if (!round) {
        state.phase = "aborting";
        saveGymGauntlet(server, state);
        player.tell("§cThe Gym Gauntlet configuration changed; the run is being cancelled.");
        return;
    }
    state.phase = "result";
    state.won = won;
    saveGymGauntlet(server, state);
    showRoundDialog(server, state, won ? "loss" : "win", 40);
};

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event;
    event.register(
        Commands.literal("moddcorpgymgauntlet")
            .then(Commands.literal("create").requires(src => src.hasPermission(2)).executes(ctx => {
                const player = ctx.source.player;
                const server = ctx.source.server;
                if (!player) return 0;
                if (readGymGauntlets(server).length >= GAUNTLET_MAX_NPCS) {
                    player.tell("§cThe maximum of " + GAUNTLET_MAX_NPCS + " Gym Gauntlet NPCs is already registered. If one was deleted, run /moddcorpgymgauntlet forget first and recreate them.");
                    return 0;
                }
                const state = { uuid: String(GauntletUUID.randomUUID()), dimension: String(player.level.dimension),
                    x: Number(player.x), y: Number(player.y), z: Number(player.z), phase: "idle" };
                const result = server.runCommandSilent(`execute in ${state.dimension} run easy_npc preset import custom ${GAUNTLET_HOST_PRESET} ${state.x} ${state.y} ${state.z} ${state.uuid}`);
                if (Number(result) < 1) {
                    player.tell("§cCould not create the Gym Gauntlet NPC. Check the server log.");
                    return 0;
                }
                saveGymGauntlet(server, state);
                player.tell("§aCreated Gym Gauntlet NPC: " + state.uuid);
                return 1;
            }))
            .then(Commands.literal("start").then(Commands.argument("mode", Arguments.STRING.create(event)).executes(ctx => {
                const player = ctx.source.player;
                if (!player) return 0;
                const mode = String(Arguments.STRING.getResult(ctx, "mode"));
                if (!GAUNTLET_MODES[mode]) {
                    player.tell("§cUnknown gauntlet type.");
                    return 0;
                }
                const server = ctx.source.server;
                const playerId = String(player.getUuid());
                const offer = gymGauntletOffers[playerId];
                if (!offer || Date.now() - offer.time > 60000) {
                    player.tell("§cTalk to the Gym Gauntlet NPC first.");
                    return 0;
                }
                delete gymGauntletOffers[playerId];
                const state = readGymGauntletByNpc(server, offer.npc);
                if (!state || state.phase !== "idle" || readGymGauntletByOwner(server, playerId) || !validateGymGauntletRounds(player, mode)) {
                    player.tell("§cThe Gym Gauntlet is unavailable.");
                    return 0;
                }
                if (!player.stages.has("e4_complete")) {
                    player.tell("§cYou must complete the Elite Four before taking a gauntlet challenge.");
                    return 0;
                }
                if (gauntletBattleActive(playerId)) {
                    player.tell("§cYou are already in a battle.");
                    return 0;
                }
                state.owner = playerId;
                state.runId = String(GauntletUUID.randomUUID());
                state.mode = mode;
                state.order = GAUNTLET_MODES[mode].rounds.map((_, index) => index);
                // Gym leaders are shuffled; the Elite Four and Champion always keep their fixed order.
                const shuffleCount = mode === "elite_four" ? 0 : gymGauntletRounds.length;
                let swapIndex, swapValue;
                for (let i = shuffleCount - 1; i > 0; i--) {
                    swapIndex = Math.floor(Math.random() * (i + 1));
                    swapValue = state.order[i];
                    state.order[i] = state.order[swapIndex];
                    state.order[swapIndex] = swapValue;
                }
                state.round = 0;
                state.phase = "intro";
                saveGymGauntlet(server, state);
                if (!replaceGauntletPreset(server, state, gauntletPreset(gauntletRound(state)))) {
                    player.tell("§cCould not load the Gym Gauntlet opponent. Ask an administrator to reset it.");
                    if (state.phase !== "error") state.phase = "aborting";
                    saveGymGauntlet(server, state);
                    return 0;
                }
                showRoundDialog(server, state, "challenge", 10);
                return 1;
            })))
            .then(Commands.literal("battle").executes(ctx => {
                const player = ctx.source.player;
                return player && startGymGauntletBattle(ctx.source.server, player) ? 1 : 0;
            }))
            .then(Commands.literal("continue").executes(ctx => {
                const player = ctx.source.player;
                if (!player) return 0;
                const state = readGymGauntletByOwner(ctx.source.server, String(player.getUuid()));
                if (!state || state.phase !== "result") return 0;
                state.phase = state.won ? "advancing" : "aborting";
                saveGymGauntlet(ctx.source.server, state);
                return 1;
            }))
            .then(Commands.literal("forget").requires(src => src.hasPermission(2)).executes(ctx => {
                var forgetServer = ctx.source.server;
                var olds = readGymGauntlets(forgetServer);
                if (olds.length === 0) {
                    ctx.source.sendFailure(GauntletComponent.literal("No Gym Gauntlet NPC is registered."));
                    return 0;
                }
                olds.forEach(old => { if (old.owner) delete global.pendingNpcBattles[old.owner]; });
                forgetServer.persistentData.remove(GAUNTLET_DATA_KEY);
                ctx.source.sendSuccess(() => GauntletComponent.literal("All Gym Gauntlet registrations cleared. Delete the old NPCs if they still exist, then run create for each."), true);
                return 1;
            }))
            .then(Commands.literal("reset").requires(src => src.hasPermission(2)).executes(ctx => {
                const states = readGymGauntlets(ctx.source.server);
                if (states.length === 0) return 0;
                states.forEach(state => {
                    state.phase = "aborting";
                    saveGymGauntlet(ctx.source.server, state);
                });
                return 1;
            }))
    );
});

PlayerEvents.loggedOut(event => {
    delete gymGauntletOffers[String(event.player.getUuid())];
    const state = readGymGauntletByOwner(event.player.server, String(event.player.getUuid()));
    if (state) {
        state.phase = "aborting";
        saveGymGauntlet(event.player.server, state);
    }
});

PlayerEvents.loggedIn(event => {
    if (event.player.persistentData.contains(GAUNTLET_REWARDS_KEY)) deliverGauntletRewards(event.player);
});

ServerEvents.loaded(event => {
    readGymGauntlets(event.server).forEach(state => {
        if (state.phase === "idle") return;
        state.phase = "aborting";
        saveGymGauntlet(event.server, state);
    });
});

let gymGauntletTicks = 0;
ServerEvents.tick(event => {
    if (++gymGauntletTicks % 20 !== 0) return;
    const server = event.server;
    if (!server.persistentData.contains(GAUNTLET_DATA_KEY)) return;
    readGymGauntlets(server).forEach(state => tickGymGauntlet(server, state));
});

function tickGymGauntlet(server, state) {
    if (state && state.phase === "starting" && state.owner) {
        var pending = global.pendingNpcBattles[state.owner];
        if (pending && !pending.started && Date.now() - pending.requestedAt > 10000 && !gauntletBattleActive(state.owner)) {
            delete global.pendingNpcBattles[state.owner];
            state.phase = "aborting";
            saveGymGauntlet(server, state);
            var timedOutPlayer = gauntletPlayer(server, state.owner);
            if (timedOutPlayer) timedOutPlayer.tell("§cThe Gym Gauntlet battle did not start. The run is being cancelled.");
            console.error("[GYM GAUNTLET] Battle did not start for " + state.owner);
        }
    }
    if (!state || (state.phase !== "advancing" && state.phase !== "aborting")) return;
    if (state.owner && gauntletBattleActive(state.owner)) return;
    const player = state.owner ? gauntletPlayer(server, state.owner) : null;
    if (state.phase === "advancing" && !player) state.phase = "aborting";
    if (state.phase === "advancing") {
        var next = state.round + 1;
        if (next < GAUNTLET_MODES[state.mode].rounds.length) {
            var party = global.getPlayerParty(player);
            if (!party) {
                player.tell("§cCould not heal your Pokémon. Ask an administrator to reset the Gym Gauntlet.");
                console.error("[GYM GAUNTLET] Could not access the challenger's Pokémon party.");
                state.phase = "error";
                saveGymGauntlet(server, state);
                return;
            }
            party.forEach(pokemon => pokemon.heal());
            state.round = next;
            state.phase = "intro";
            var round = gauntletRound(state);
            if (!round) {
                state.phase = "aborting";
                saveGymGauntlet(server, state);
                player.tell("§cThe Gym Gauntlet order is invalid; the run is being cancelled.");
                return;
            }
            if (!replaceGauntletPreset(server, state, gauntletPreset(round))) return;
            saveGymGauntlet(server, state);
            showRoundDialog(server, state, "challenge", 10);
            return;
        }
    }
    if (!replaceGauntletPreset(server, state, GAUNTLET_HOST_PRESET)) return;
    if (player && state.phase === "advancing") {
        var completedMode = GAUNTLET_MODES[state.mode];
        try {
            queueGauntletReward(player, state);
        } catch (error) {
            console.error("[GYM GAUNTLET] Could not queue rewards for " + player.username + ": " + error);
            player.tell("§cYour gauntlet rewards could not be prepared. Contact an administrator and check the server log.");
            state.phase = "error";
            saveGymGauntlet(server, state);
            return;
        }
        completedMode.stages.forEach(stage => player.stages.add(stage));
        player.tell("§aYou completed the " + completedMode.label + "!");
        deliverGauntletRewards(player);
    }
    if (state.owner) {
        var remainingBattle = global.pendingNpcBattles[state.owner];
        if (remainingBattle && remainingBattle.gymGauntlet) delete global.pendingNpcBattles[state.owner];
    }
    state.phase = "idle";
    delete state.owner;
    delete state.runId;
    delete state.order;
    delete state.mode;
    delete state.round;
    saveGymGauntlet(server, state);
}

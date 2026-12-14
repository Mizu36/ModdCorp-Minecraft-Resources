global.handleNpcNurse = (e, level, server, player) => {
    server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} nurse_choice_dialog_need_to_heal`);
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;

  event.register(
    Commands.literal("nurseadvice")
      .executes(ctx => {
        const player = ctx.source.player;

        if (!player) return 0;

        global.showNpcNurseAdvice(ctx.source.server, player);
        return 1;
      })
  );

  event.register(
    Commands.literal("nurseheal")
      .executes(ctx => {
        const player = ctx.source.player;

        if (!player) return 0;

        const server = ctx.source.server;
        server.runCommandSilent(`healpokemon ${player.username}`);
        server.runCommandSilent(`playsound moddcorp:healing player ${player.username} ${player.x} ${player.y} ${player.z} 1 1`);
        server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} nurse_unique_healed`);
        return 1;
      })
  );
});

global.showNpcNurseAdvice = (server, player) => {
  const stage = getCurrentStage(player);
  const variation = getRandomInt(0, 4);
  server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} nurse_unique_advice_stage_${stage}_${variation}`);
};

global.handleNpcClerk = (e, level, server, player) => {
    server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} clerk_choice_dialog_need_to_buy`);
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands, arguments: Arguments } = event;

  event.register(
    Commands.literal("clerkadvice")
      .executes(ctx => {
        const player = ctx.source.player;

        if (!player) return 0;

        global.showNpcClerkAdvice(ctx.source.server, player);
        return 1;
      })
  );

  event.register(
    Commands.literal("clerkshop")
      .executes(ctx => {
        const player = ctx.source.player;

        if (!player) return 0;

        const server = ctx.source.server;
        //Replace with shop command
        //server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} clerk_unique_purchase`);
        server.runCommandSilent(`openshop ${player.username} mart`);
        return 1;
      })
  );

  event.register(
    Commands.literal("recordshop")
      .executes(ctx => {
        const player = ctx.source.player;
        if (!player) return 0;
        const result = ctx.source.server.runCommandSilent(`openshop ${player.username} record_shop`);
        if (Number(result) < 1) {
          console.error(`[RECORD SHOP] Could not open record_shop for ${player.username}.`);
          player.tell("§cCould not open the record shop. Check the server log.");
          return 0;
        }
        return 1;
      })
  );

  event.register(
    Commands.literal("moddcorptravel") // shows the npc's traveling dialog, then teleports to the destination
      .then(Commands.argument("npc", Arguments.STRING.create(event))
        .then(Commands.argument("location", Arguments.STRING.create(event))
          .executes(ctx => {
            const player = ctx.source.player;

            if (!player) return 0;

            const server = ctx.source.server;
            const npc = Arguments.STRING.getResult(ctx, "npc");
            const location = Arguments.STRING.getResult(ctx, "location");
            global.travelToLocation(server, player, npc, location);
            return 1;
          })
        )
      )
  );

  event.register(
    Commands.literal("moddcorpleaguetp")
      .then(Commands.argument("location", Arguments.STRING.create(event))
        .executes(ctx => {
          const player = ctx.source.player;

          if (!player) return 0;

          const server = ctx.source.server;
          const location = Arguments.STRING.getResult(ctx, "location");
          return global.leagueTP(server, player, location) ? 1 : 0;
        })
      )
  );

  event.register(
    Commands.literal("moddcorpreject") // shows the npc's rejected line when travel is declined
      .then(Commands.argument("npc", Arguments.STRING.create(event))
        .executes(ctx => {
          const player = ctx.source.player;

          if (!player) return 0;

          const server = ctx.source.server;
          const npc = Arguments.STRING.getResult(ctx, "npc");
          server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${npc}_unique_rejected`);
          return 1;
        })
      )
  );
});

// The NPC the player last interacted with; its entity anchors where the opposing Pokémon appear
global.npcBattleTargets = global.npcBattleTargets || {};

// NPC key (dialog.npc.<key>.name) -> league encounter fought through /moddcorpbattle
global.gymTrainerEncounters = {
  gym_leader_bug_shino: "bug_leader",
  gym_leader_ground_ashley: "ground_leader",
  gym_leader_water_kamiya: "water_leader",
  gym_leader_poison_kinoko: "poison_leader",
  gym_leader_fire_tim: "fire_leader",
  gym_leader_electric_voltaire: "electric_leader",
  gym_leader_ice_glacia: "ice_leader",
  gym_leader_normal_maddie: "normal_leader",
  gym_leader_bug_shino_rematch: "bug_leader_rematch",
  gym_leader_ground_ashley_rematch: "ground_leader_rematch",
  gym_leader_water_kamiya_rematch: "water_leader_rematch",
  gym_leader_poison_kinoko_rematch: "poison_leader_rematch",
  gym_leader_fire_tim_rematch: "fire_leader_rematch",
  gym_leader_electric_voltaire_rematch: "electric_leader_rematch",
  gym_leader_ice_glacia_rematch: "ice_leader_rematch",
  gym_leader_normal_maddie_rematch: "normal_leader_rematch",
  elite_four_grass_chigusa: "e4_grass",
  elite_four_ghost_acerola: "e4_ghost",
  elite_four_steel_silas: "e4_steel",
  elite_four_dragon_ragnar: "e4_dragon",
  champion_mizu: "champion",
  // Rematch variants reuse the same NPC.
  elite_four_grass_chigusa_rematch: "e4_grass_rematch",
  elite_four_ghost_acerola_rematch: "e4_ghost_rematch",
  elite_four_steel_silas_rematch: "e4_steel_rematch",
  elite_four_dragon_ragnar_rematch: "e4_dragon_rematch",
  champion_mizu_rematch: "champion_rematch",
  super_boss_ceo: "super_boss_ceo",
  super_boss_ceo_rematch: "super_boss_ceo_rematch",
  special_stefan: "stefan",
  master_verity: "master_verity",
  master_willice: "master_willice",
  master_farm: "master_farm",
  master_lucian: "master_lucian",
  master_darya: "master_darya",
  master_morimoto: "master_morimoto",
  master_oaken: "master_oaken",
  master_hanaori: "master_hanaori",
  master_ember: "master_ember",
};

// NPCs that have the full set of state dialogs (<npc>_choice_dialog_<state>); the others only have "challenge"
global.gymTrainerFullDialogs = [
  "gym_leader_bug_shino",
  "gym_leader_ground_ashley",
  "gym_leader_water_kamiya",
  "gym_leader_poison_kinoko",
  "gym_leader_fire_tim",
  "gym_leader_electric_voltaire",
  "gym_leader_ice_glacia",
  "gym_leader_normal_maddie",
  "gym_leader_bug_shino_rematch",
  "gym_leader_ground_ashley_rematch",
  "gym_leader_water_kamiya_rematch",
  "gym_leader_poison_kinoko_rematch",
  "gym_leader_fire_tim_rematch",
  "gym_leader_electric_voltaire_rematch",
  "gym_leader_ice_glacia_rematch",
  "gym_leader_normal_maddie_rematch",
  "elite_four_grass_chigusa",
  "elite_four_ghost_acerola",
  "elite_four_steel_silas",
  "elite_four_dragon_ragnar",
  "champion_mizu",
  "elite_four_grass_chigusa_rematch",
  "elite_four_ghost_acerola_rematch",
  "elite_four_steel_silas_rematch",
  "elite_four_dragon_ragnar_rematch",
  "champion_mizu_rematch",
  "super_boss_ceo",
  "super_boss_ceo_rematch",
  "special_stefan",
  "master_verity",
  "master_willice",
  "master_farm",
  "master_lucian",
  "master_darya",
  "master_morimoto",
  "master_oaken",
  "master_hanaori",
  "master_ember",
];

// Configure counts per NPC and state; variant 0 is unsuffixed except for is_busy.
const gymDialogVariants = {
  special_stefan: { is_busy: 1 },
  super_boss_ceo: { challenge: 18, challenge_again: 27, locked: 8, missing_pokemon: 2, is_busy: 3, battle_start: 3, battle_won: 3, battle_lost: 3 },
  super_boss_ceo_rematch: { challenge: 4, missing_pokemon: 2, is_busy: 3, battle_won: 2, battle_lost: 2 },
  gym_leader_bug_shino: { challenge: 27 },
  gym_leader_ground_ashley: { challenge: 4 },
  gym_leader_water_kamiya: { challenge: 18, locked: 3, completed: 2 },
  gym_leader_poison_kinoko: { challenge: 4, battle_won: 2, battle_lost: 2 },
  gym_leader_fire_tim: { battle_lost: 2 },
  gym_leader_normal_maddie: {
    challenge: 18, // 3 introductions x 2 battle starts x 3 cancellations
    locked: 3,
    completed: 3,
    missing_pokemon: 3,
    is_busy: 3,
    battle_won: 3,
    battle_lost: 2,
  },
};

const eliteFourDialogVariants = {
  challenge: 27,
  completed: 3,
  missing_pokemon: 3,
  is_busy: 3,
  battle_won: 3,
  battle_lost: 3,
};

global.npcBattleKeys = global.npcBattleKeys || {};

global.showGymDialog = (server, player, npcId, state) => {
  const npcVariants = gymDialogVariants[npcId] ||
    (npcId.startsWith("master_") ? { is_busy: 1 } :
    npcId.startsWith("elite_four_") || npcId.startsWith("champion_") ? eliteFourDialogVariants : {});
  const variants = npcVariants[state] || (state === "is_busy" && !(npcId.startsWith("gym_leader_") && npcId.endsWith("_rematch")) ? 2 : 1);
  const variant = Math.floor(Math.random() * variants);
  const suffix = (state === "is_busy" && variants > 1) || variant > 0 ? `_${variant}` : "";
  server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${npcId}_choice_dialog_${state}${suffix}`);
};

const hasHealthyPokemon = (player) => {
  let healthy = false;
  const party = global.getPlayerParty(player);
  if (party) party.forEach((pokemon) => { if (pokemon.getCurrentHealth() > 0) healthy = true; });
  return healthy;
};

const isEncounterBusy = (player, encounterId) => {
  var now = Date.now();
  var BattleRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE;
  var uuids = Object.keys(global.pendingNpcBattles);
  for (var i = 0; i < uuids.length; i++) {
    var uuid = uuids[i];
    var pending = global.pendingNpcBattles[uuid];
    if (pending.gymGauntlet || pending.randomBattle) continue;
    if (pending.encounterId !== encounterId &&
        !(encounterId.startsWith("super_boss_ceo") && pending.encounterId.startsWith("super_boss_ceo"))) continue;
    if (!pending.started) {
      if (now - pending.requestedAt < 10000) return true;
      continue;
    }
    // A started battle that never reported a result (fled, disconnected) must not block the NPC forever
    try {
      if (BattleRegistry.getBattleByParticipatingPlayerId(UUID.fromString(uuid)) != null) return true;
    } catch (err) {
      if (now - pending.requestedAt < 20 * 60 * 1000) return true;
    }
  }
  return false;
};

const getGymEncounterProgressState = (player, encounterId) => {
  var encounter = global.leagueConfig[encounterId];
  const repeatingChampionRematch = encounterId === "champion_rematch" && player.stages.has("challenging_e4_rematch");
  const gymRematch = encounterId.endsWith("_leader_rematch");
  if (encounter.completedStage && player.stages.has(encounter.completedStage) && !repeatingChampionRematch && !gymRematch && !encounterId.startsWith("master_")) return "completed";
  if (encounter.requiredStages && encounter.requiredStages.some((stage) => !player.stages.has(stage))) return "locked";
  return "ready";
};

// Returns "ready" or the dialog state explaining why the player can't battle right now
global.getGymEncounterState = (player, encounterId) => {
  var progressState = getGymEncounterProgressState(player, encounterId);
  if (progressState !== "ready") return progressState;
  if (isEncounterBusy(player, encounterId)) return "is_busy";
  if (!hasHealthyPokemon(player)) return "missing_pokemon";
  return "ready";
};

global.startNpcBattle = (server, player, encounterId) => {
  var encounter = global.leagueConfig[encounterId];
  if (!encounter) return false;

  var playerKey = String(player.uuid);
  var npcId = global.npcBattleKeys[playerKey];
  if (encounterId === "super_boss_ceo" || encounterId === "super_boss_ceo_rematch") {
    var readyStage = encounterId === "super_boss_ceo" ? "ceo_battle_ready" : "ceo_battle_rematch_ready";
    if (!player.stages.has(readyStage) || npcId !== encounterId || !global.npcBattleTargets[playerKey]) {
      global.showGymDialog(server, player, "super_boss_ceo", "waiting_locked");
      return false;
    }
  }
  var gateState = "ready";
  if (npcId && global.gymTrainerFullDialogs.includes(npcId)) {
    gateState = global.getGymEncounterState(player, encounterId);
    if (gateState !== "ready") {
      if (gateState === "locked" && encounterId.endsWith("_leader_rematch")) {
        player.tell("§cYou must complete the Elite Four before challenging a Gym Leader rematch.");
      } else {
        global.showGymDialog(server, player, npcId, gateState);
      }
      return false;
    }
  } else {
    var allowed = true;
    global.handleLeagueInteraction(player, server, { encounterId: encounterId }, { cancel: () => { allowed = false; } });
    if (!allowed) return false;
  }

  // Falls back to the player as the anchor entity (the same thing the duo podium does) if the NPC is unknown
  var anchor = global.npcBattleTargets[playerKey] || playerKey;
  global.pendingNpcBattles[playerKey] = { encounterId: encounterId, requestedAt: Date.now(), started: false, trainerId: encounter.trainerId,
    rematchCompleted: encounterId.endsWith("_leader_rematch") && !!encounter.completedStage && player.stages.has(encounter.completedStage) };
  server.runCommandSilent(`trainers makebattle ${player.username} ${encounter.trainerId} ${anchor}`);
  return true;
};

// Called when an NPC battle ends. Dialog keys are written from the NPC's perspective:
// battle_won = the NPC won, battle_lost = the player won.
global.showNpcBattleResult = (server, player, encounterId, playerWon, rematchCompleted) => {
  const npcId = global.gymTrainerFullDialogs.find((id) => global.gymTrainerEncounters[id] === encounterId);
  if (!npcId) return;
  const resultState = (playerWon ? "battle_lost" : "battle_won") + (rematchCompleted ? "_completed" : "");
  server.scheduleInTicks(40, () => {
    global.showGymDialog(server, player, npcId, resultState);
  });
};

global.handleNpcGymTrainer = (e, level, server, target, player, npcId) => {
  if (npcId === "super_boss_ceo" && (player.stages.has("ceo_battle_ready") || player.stages.has("ceo_battle_rematch_ready"))) {
    var waitingId = player.stages.has("ceo_battle_rematch_ready") ? "super_boss_ceo_rematch" : "super_boss_ceo";
    global.showGymDialog(server, player, waitingId, "challenge_accepted_waiting");
    return;
  }
  // A player on the rematch run (or who has finished it) gets the rematch encounter and dialogs
  const onRematch = npcId === "super_boss_ceo"
    ? player.stages.has("ceo_complete")
    : npcId.startsWith("gym_leader_")
      ? player.stages.has("e4_complete")
      : player.stages.has("challenging_e4_rematch") || player.stages.has("e4_rematch_complete");
  if (onRematch && global.gymTrainerEncounters[`${npcId}_rematch`]) npcId = `${npcId}_rematch`;
  const encounterId = global.gymTrainerEncounters[npcId];
  if (!encounterId) return;
  if (encounterId.startsWith("master_")) global.retryInitialLeagueRewards(player, encounterId);
  if (npcId !== "super_boss_ceo" && npcId !== "super_boss_ceo_rematch") {
    global.npcBattleTargets[String(player.uuid)] = String(target.getUuid());
    global.npcBattleKeys[String(player.uuid)] = npcId;
  } else {
    delete global.npcBattleTargets[String(player.uuid)];
    delete global.npcBattleKeys[String(player.uuid)];
  }
  var dialogState = "challenge";
  var encounterState = "ready";
  if (global.gymTrainerFullDialogs.includes(npcId)) {
    encounterState = encounterId === "super_boss_ceo" || encounterId === "super_boss_ceo_rematch"
      ? getGymEncounterProgressState(player, encounterId)
      : global.getGymEncounterState(player, encounterId);
    if (encounterState !== "ready") dialogState = encounterState;
    else if (encounterId === "super_boss_ceo" && player.stages.has("ceo_loss")) dialogState = "challenge_again";
    else if (encounterId === "stefan" && player.stages.has("stefan_complete")) dialogState = "challenge_again";
    else if (encounterId.startsWith("master_") && player.stages.has(global.leagueConfig[encounterId].completedStage)) dialogState = "challenge_again";
    else if (encounterId.endsWith("_leader_rematch") && player.stages.has(global.leagueConfig[encounterId].completedStage)) dialogState = "challenge_completed";
  }
  global.showGymDialog(server, player, npcId, dialogState);
};

global.handleNpcCeoBattle = (server, target, player) => {
  var encounterId = player.stages.has("ceo_battle_rematch_ready") ? "super_boss_ceo_rematch"
    : player.stages.has("ceo_battle_ready") ? "super_boss_ceo" : null;
  if (!encounterId) {
    global.showGymDialog(server, player, "super_boss_ceo", "waiting_locked");
    return;
  }
  var state = global.getGymEncounterState(player, encounterId);
  if (state !== "ready") {
    global.showGymDialog(server, player, encounterId, state);
    return;
  }
  global.npcBattleTargets[String(player.uuid)] = String(target.getUuid());
  global.npcBattleKeys[String(player.uuid)] = encounterId;
  global.showGymDialog(server, player, encounterId, "battle_start");
};

ServerEvents.commandRegistry(event => {
  const { commands: Commands, arguments: Arguments } = event;

  event.register(
    Commands.literal("moddcorphome") // /moddcorphome <npcType>: gives a villager home bound to that NPC type, no invitation item needed
      .requires(src => src.hasPermission(2))
      .then(Commands.argument("type", Arguments.STRING.create(event))
        .suggests((ctx, builder) => {
          (global.villagerHomeTypes || []).forEach((t) => builder.suggest(String(t)));
          return builder.buildFuture();
        })
        .executes(ctx => {
          const player = ctx.source.player;
          if (!player) return 0;
          const type = Arguments.STRING.getResult(ctx, "type");
          player.give(Item.of("society:villager_home", `{type:"${type}"}`));
          player.tell(Text.of(`Gave a villager home for "${type}". Place it to move the NPC in.`).green());
          return 1;
        })
      )
  );

  event.register(
    Commands.literal("moddcorpceoready")
      .then(Commands.argument("encounter", Arguments.STRING.create(event))
        .executes(ctx => {
          var player = ctx.source.player;
          if (!player) return 0;
          var encounterId = Arguments.STRING.getResult(ctx, "encounter");
          if (encounterId !== "super_boss_ceo" && encounterId !== "super_boss_ceo_rematch") {
            player.tell("Invalid CEO encounter.");
            return 0;
          }
          var state = getGymEncounterProgressState(player, encounterId);
          if (state !== "ready") {
            player.tell("Your CEO challenge is no longer available. Talk to the CEO again.");
            return 0;
          }
          var stage = encounterId === "super_boss_ceo" ? "ceo_battle_ready" : "ceo_battle_rematch_ready";
          player.stages.add(stage);
          return 1;
        })
      )
  );

  event.register(
    Commands.literal("moddcorpbattle") // dialog button: /moddcorpbattle <encounterId>
      .then(Commands.argument("encounter", Arguments.STRING.create(event))
        .executes(ctx => {
          const player = ctx.source.player;
          if (!player) return 0;
          const encounterId = Arguments.STRING.getResult(ctx, "encounter");
          return global.startNpcBattle(ctx.source.server, player, encounterId) ? 1 : 0;
        })
      )
  );
});

global.showNpcClerkAdvice = (server, player) => {
  const stage = getCurrentStage(player);
  const variation = getRandomInt(0, 4);
  server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} clerk_unique_advice_stage_${stage}_${variation}`);
};

global.handleNpcShipmaster = (e, level, server, target, player) => {
  const location = getClosestLocation(target, ["silkbasin", "jewel", "archi"]);
  const stage = getCurrentStage(player);
  if (stage >= 1) {
    if (location === "silkbasin") {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} shipmaster_choice_dialog_need_to_travel_silk_basin`);
    } else if (location === "jewel") {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} shipmaster_choice_dialog_need_to_travel_jewel_desert`);
    } else if (location === "archi"){
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} shipmaster_choice_dialog_need_to_travel_archi`);
    }
  } else {
    server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} shipmaster_unique_not_ready_to_travel`);
  }
};

global.handleNpcSubway = (e, level, server, target, player) => {
  const location = getClosestLocation(target, ["chesnosubway", "polaris", "shiromori"]);
  const stage = getCurrentStage(player);
  if (location === "chesnosubway") {
    if (stage >= 2 && stage <= 4) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_choice_dialog_need_to_travel_chesno_early`);
    } else if (stage > 4) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_choice_dialog_need_to_travel_chesno_late`);
    } else {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_unique_out_of_service`);
    }
  } else if (location === "polaris") {
    if (stage >= 2 && stage <= 4) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_choice_dialog_need_to_travel_polaris_early`);
    } else if (stage > 4) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_choice_dialog_need_to_travel_polaris_late`);
    } else {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_unique_out_of_service`);
    }
  } else if (location === "shiromori") {
    if (stage >= 2 && stage <= 4) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_choice_dialog_need_to_travel_shiromori_early`);
    } else if (stage > 4) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_choice_dialog_need_to_travel_shiromori_late`);
    } else {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} subway_unique_out_of_service`);
    }
  }
};

global.handleNpcAviator = (e, level, server, target, player) => {
  const location = getClosestLocation(target, ["chesnoairship", "stratos", "battlemountain"]);
  const stage = getCurrentStage(player);
  if (location === "chesnoairship") {
    if (stage < 6) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_unique_not_ready_to_travel`);
    } else if (stage >=6 && stage <= 9) {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_choice_dialog_need_to_travel_chesno_early`);
    } else {
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_choice_dialog_need_to_travel_chesno_late`);
    }
  } else if (location === "stratos") {
    if (stage < 9) { //Can only go to chesno
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_choice_dialog_need_to_travel_stratos_early`);
    } else { //Can go to chesno or battle mountain
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_choice_dialog_need_to_travel_stratos_late`);
    }
  } else if (location === "battlemountain") {
    if (stage < 6) { //Can only go to chesno, unique dialog
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_choice_dialog_need_to_travel_battle_mountain_very_early`);
    } else if (stage < 9) { //Can only go to chesno or stratos, unique dialog
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_choice_dialog_need_to_travel_battle_mountain_early`);
    } else { //Can go to chesno or stratos
      server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} aviator_choice_dialog_need_to_travel_battle_mountain_late`);
    }
  }
};

global.handleNpcLeague = (e, level, server, target, player) => {
  const stage = getCurrentStage(player);
  if (player.stages.has("challenging_e4")){ //Remove the challenging_e4 stage if it exists
    (player.stages.remove("challenging_e4"))
  } else if (player.stages.has("challenging_e4_rematch")) { //Remove the challenging_e4_rematch stage if it exists
    (player.stages.remove("challenging_e4_rematch"))
  }
  if (stage < 9) {
    server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} league_dialog_not_ready`); //Player has not completed all gyms and is not ready for the league challenge
  } else if (stage == 9){
    server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} league_choice_dialog_ready`); //Player has completed all gyms and is ready for the league challenge
  } else if (stage == 10) {
    server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} league_choice_dialog_rematch_ready`); //Player has completed the league and is ready for a rematch
  } else if (stage > 10) {
    server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} league_choice_dialog_rematch_completed`); //Can still rematch again, but uses same team as the original rematch challenge
  }
};

global.handleNpcRecord = (e, level, server, player) => {
  const variant = Math.floor(Math.random() * 6);
  const suffix = variant ? `_${variant}` : "";
  const dialogId = `record_dialog_need_to_buy${suffix}`;
  if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${dialogId}`)) < 1) {
    console.error(`[RECORD SHOP] Could not show dialog ${dialogId} for ${player.username}.`);
    player.tell("§cCould not open the record shop dialog. Check the server log.");
  }
};

global.handleNpcMayor = (e, level, server, player) => {
  server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} mayor_nyle_choice_dialog_greeting`);
};

global.handleNpcCourtesan = (server, player, npcId) => {
  const unique = Math.random() < 0.25;
  const index = Math.floor(Math.random() * (unique ? 5 : 20));
  const dialogId = `${npcId}_${unique ? "unique" : "generic"}_chatter_${index}`;
  if (Number(server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${dialogId}`)) < 1) {
    console.error(`[COURTESAN] Could not show dialog ${dialogId} for ${player.username}.`);
    player.tell("§cCould not open this NPC's dialog. Check the server log.");
  }
};

global.travelToLocation = (server, player, npc, location) => {
  server.runCommandSilent(`dialog ${player.getUuid()} show ${player.username} ${npc}_unique_traveling`);
  server.runCommandSilent(`tp ${player.getUuid()} ${locationCoords[location].x} ${locationCoords[location].y} ${locationCoords[location].z}`);
};

global.leagueTP = (server, player, location) => {
  if (location == "chamber"){
    if (player.stages.has("e4_complete")){
      player.stages.add("challenging_e4_rematch")
    } else {
      player.stages.add("challenging_e4")
    }
    server.runCommandSilent(`tp ${player.getUuid()} ${locationCoords["leaguechambers"].x} ${locationCoords["leaguechambers"].y} ${locationCoords["leaguechambers"].z}`);
    return true;
  } else if (location == "entrance") {
    for (const stage of ["e4_one_complete", "e4_two_complete", "e4_three_complete", "e4_four_complete", "challenging_e4", "challenging_e4_rematch"]) { //Remove all stages related to the elite four challenge
      if (player.stages.has(stage)) {
        player.stages.remove(stage);
      }
    }
    server.runCommandSilent(`tp ${player.getUuid()} ${locationCoords["leaguedoor"].x} ${locationCoords["leaguedoor"].y} ${locationCoords["leaguedoor"].z}`);
    return true;
  }
  player.tell(Text.of(`Unknown league location: ${location}`).red());
  return false;
};

function getCurrentStage(player) {
  //Stages
  // 0: No stages
  // 1: gym_bug_complete
  // 2: gym_ground_complete, not gym_water_complete
  // 3: gym_water_complete, not gym_ground_complete
  // 4: gym_water_complete, gym_ground_complete
  // 5: gym_poison_complete
  // 6: gym_fire_complete
  // 7: gym_electric_complete
  // 8: gym_ice_complete
  // 9: gym_normal_complete
  // 10: e4_complete
  // 11: e4_rematch_complete
  //Retrieves the player's current stage to determine what dialog to build
  if (player.stages.has("e4_rematch_complete")) {
    return 11;
  }
  if (player.stages.has("e4_complete")) {
    return 10;
  }
  if (player.stages.has("gym_normal_complete")) {
    return 9;
  }
  if (player.stages.has("gym_ice_complete")) {
    return 8;
  }
  if (player.stages.has("gym_electric_complete")) {
    return 7;
  }
  if (player.stages.has("gym_fire_complete")) {
    return 6;
  }
  if (player.stages.has("gym_poison_complete")) {
    return 5;
  }
  if (player.stages.has("gym_water_complete")) {
    if (player.stages.has("gym_ground_complete")) {
      return 4;
    }
    return 3;
  }
  if (player.stages.has("gym_ground_complete")) {
    return 2;
  }
  if (player.stages.has("gym_bug_complete")) {
    return 1;
  }
  return 0;
}

const locationCoords = {
  silkbasin: {x: 748, z: 1734, y: 63},
  jewel: {x: 895, z: 2465, y: 64},
  archi: {x:-514, z: 2695, y: 63},
  polaris: {x: 334, z: 125, y: 63},
  chesnosubway: {x: 764, z: 426, y: 65},
  shiromori: {x: 2395, z: 707, y: 70},
  chesnoairship: {x: 707, z: 413, y: 72},
  stratos: {x: 1890, z: -256, y: 240},
  battlemountain: {x: 3534, z: 226, y: 129},
  leaguedoor: {x: 3501, z: 224, y: 119},
  leaguechambers: {x: 3503, z: 224, y: 33}
};

function getClosestLocation(entity, candidates) {
  // Compares the NPC entity's own fixed position, not the player's, since multiple
  // entities share the same preset and only their placement tells them apart
  let closestLocation = null;
  let closestDistance = Infinity;
  for (const location of candidates) {
    let coords = locationCoords[location];
    let dx = entity.x - coords.x;
    let dy = entity.y - coords.y;
    let dz = entity.z - coords.z;
    let distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestLocation = location;
    }
  }
  return closestLocation;
}

function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
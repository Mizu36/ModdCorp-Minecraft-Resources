console.info("[MODDCORP] npcBattleWatchdog.js loaded");

// Stops players from holding an NPC "hostage" by starting a battle and walking away or going idle.
const NPC_BATTLE_MAX_DISTANCE = 40; // blocks between player and NPC
const NPC_BATTLE_STALL_MS = 10 * 60 * 1000; // no turn progress for this long ends the battle
const NPC_BATTLE_WARN_MS = 8 * 60 * 1000;

const NpcBattleWatchUUID = Java.loadClass("java.util.UUID");
const NpcBattleWatchRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE;

const abandonNpcBattle = (player, watch, reason) => {
  try {
    watch.battle.end();
  } catch (err) {
    console.warn("[NPC BATTLE] could not end abandoned battle: " + err);
  }
  global.cleanupFledNpcBattle(player);
  player.setStatusMessage(Text.red(reason));
};

var npcBattleWatchTicks = 0;
ServerEvents.tick((event) => {
  if (++npcBattleWatchTicks % 20 !== 0) return;
  var watches = global.npcBattleWatch;
  var uuids = Object.keys(watches);
  for (var i = 0; i < uuids.length; i++) {
    var uuid = uuids[i];
    var watch = watches[uuid];
    var player = event.server.getPlayerList().getPlayer(NpcBattleWatchUUID.fromString(uuid));
    var current = player ? NpcBattleWatchRegistry.getBattleByParticipatingPlayerId(player.getUuid()) : null;
    if (!player || !current || !current.equals(watch.battle)) {
      delete watches[uuid];
      continue;
    }

    var npc = watch.npc;
    if (npc && !npc.isRemoved()) {
      var dx = npc.x - player.x, dy = npc.y - player.y, dz = npc.z - player.z;
      var tooFar = String(npc.level.dimension) !== String(player.level.dimension) ||
        Math.sqrt(dx * dx + dy * dy + dz * dz) > NPC_BATTLE_MAX_DISTANCE;
      if (tooFar) {
        abandonNpcBattle(player, watch, "You wandered too far from your opponent, so the battle was forfeited.");
        continue;
      }
    }

    var turn = Number(current.getTurn());
    if (turn !== watch.lastTurn) {
      watch.lastTurn = turn;
      watch.lastProgressAt = Date.now();
      watch.warned = false;
      continue;
    }
    var idle = Date.now() - watch.lastProgressAt;
    if (idle >= NPC_BATTLE_STALL_MS) {
      abandonNpcBattle(player, watch, "You took too long to act, so the battle was forfeited.");
    } else if (idle >= NPC_BATTLE_WARN_MS && !watch.warned) {
      watch.warned = true;
      player.setStatusMessage(Text.red("Make a move soon or the battle will be forfeited!"));
    }
  }
});

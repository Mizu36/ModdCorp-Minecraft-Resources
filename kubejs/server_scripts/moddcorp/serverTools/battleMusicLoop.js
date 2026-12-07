console.info("[MODDCORP] battleMusicLoop.js loaded");

// Track lengths in seconds. Update this when a battle music file changes or a new one is added;
// tracks missing from this list are played once and not looped.
const BATTLE_MUSIC_SECONDS = {
  "moddcorp:wild_battle_full": 1015.4,
  "moddcorp:wild_battle_alt_full": 942.5,
  "moddcorp:boss_pokemon_battle_full": 953.6,
  "moddcorp:trainer_battle_full": 963.9,
  "moddcorp:trainer_battle_alt_full": 994.1,
  "moddcorp:trainer_battle_remix_full": 938.1,
  "moddcorp:expert_battle_full": 1043.8,
  "moddcorp:player_battle_full": 983.7,
  "moddcorp:gym_leader_battle_full": 971.4,
  "moddcorp:gym_leader_rematch_full": 976.7,
  "moddcorp:elite_four_battle_full": 967.7,
  "moddcorp:elite_four_rematch_full": 983.2,
  "moddcorp:champion_battle_full": 1024.5,
  "moddcorp:champion_rematch_full": 935.4,
  "moddcorp:boss_battle_full": 1983.8,
};
const BATTLE_MUSIC_GAP_MS = 1000;

const BattleMusicUUID = Java.loadClass("java.util.UUID");
const BattleMusicRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE;

global.battleMusicLoop = global.battleMusicLoop || {};

// Plays battle music and remembers it so it can be restarted if the battle outlasts the track
global.playBattleMusic = (player, music) => {
  Utils.server.runCommandSilent("execute at " + player.username + " run playsound " + music + " record " + player.username + " ~ ~ ~");
  global.battleMusicLoop[String(player.uuid)] = { music: String(music), startedAt: Date.now() };
};

var battleMusicTicks = 0;
ServerEvents.tick((event) => {
  if (++battleMusicTicks % 20 !== 0) return;
  var loops = global.battleMusicLoop;
  var uuids = Object.keys(loops);
  for (var i = 0; i < uuids.length; i++) {
    var uuid = uuids[i];
    var loop = loops[uuid];
    var seconds = BATTLE_MUSIC_SECONDS[loop.music];
    var player = event.server.getPlayerList().getPlayer(BattleMusicUUID.fromString(uuid));
    if (!player || !BattleMusicRegistry.getBattleByParticipatingPlayerId(player.getUuid())) {
      delete loops[uuid];
      continue;
    }
    // Keeps vanilla/ambient music from starting over the battle track
    if (battleMusicTicks % 100 === 0) event.server.runCommandSilent("stopsound " + player.username + " music");
    if (!seconds) continue;
    if (Date.now() - loop.startedAt < seconds * 1000 + BATTLE_MUSIC_GAP_MS) continue;
    event.server.runCommandSilent("stopsound " + player.username + " record");
    event.server.runCommandSilent("stopsound " + player.username + " music");
    global.playBattleMusic(player, loop.music);
  }
});

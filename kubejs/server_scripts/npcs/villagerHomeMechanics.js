console.info("[SOCIETY] villagerMechanics.js loaded");

const npcMap = new Map([
  ["carpenter", "humanoid/carpenter"],
  ["market", "humanoid/market"],
  ["blacksmith", "humanoid/blacksmith"],
  ["shepherd", "humanoid_slim/shepherd"],
  ["fisher", "humanoid_slim/fisher"],
  ["banker", "humanoid_slim/banker"],
  ["librarian", "humanoid_slim/librarian"],
  ["witch", "humanoid_slim/witch"],
  ["trader", "humanoid/trader"],
  ["nurse", "humanoid_slim/nurse"],
  ["clerk", "humanoid_slim/clerk"],
  ["shipmaster", "humanoid/shipmaster"],
  ["aviator", "humanoid/aviator"],
  ["subway", "humanoid/subway"],
  ["league", "humanoid/league"],
  ["record", "humanoid_slim/record"],
  ["gym_bug_trainer", "humanoid/gym_bug_trainer"],
  ["gym_leader_bug_shino", "humanoid/gym_leader_bug_shino"],
  ["gym_leader_electric_voltaire", "humanoid/gym_leader_electric_voltaire"],
  ["gym_leader_fire_tim", "humanoid/gym_leader_fire_tim"],
  ["gym_leader_ground_ashley", "humanoid_slim/gym_leader_ground_ashley"],
  ["gym_leader_ice_glacia", "humanoid_slim/gym_leader_ice_glacia"],
  ["gym_leader_normal_maddie", "humanoid_slim/gym_leader_normal_maddie"],
  ["gym_leader_poison_kinoko", "humanoid_slim/gym_leader_poison_kinoko"],
  ["gym_leader_water_kamiya", "humanoid_slim/gym_leader_water_kamiya"],
  ["elite_four_dragon_ragnar", "humanoid/elite_four_dragon_ragnar"],
  ["elite_four_steel_silas", "humanoid/elite_four_steel_silas"],
  ["elite_four_ghost_acerola", "humanoid_slim/elite_four_ghost_acerola"],
  ["elite_four_grass_chigusa", "humanoid_slim/elite_four_grass_chigusa"],
  ["champion_mizu", "humanoid_slim/champion_mizu"],
  ["ceo", "humanoid/super_boss_ceo"],
  ["ceo_battle", "humanoid/super_boss_ceo_battle"],
  ["special_stefan", "humanoid_slim/special_stefan"],
  ["master_farm", "humanoid/master_farm"],
  ["master_lucian", "humanoid/master_lucian"],
  ["master_morimoto", "humanoid/master_morimoto"],
  ["master_oaken", "humanoid/master_oaken"],
  ["master_willice", "humanoid/master_willice"],
  ["master_darya", "humanoid_slim/master_darya"],
  ["master_ember", "humanoid_slim/master_ember"],
  ["master_hanaori", "humanoid_slim/master_hanaori"],
  ["master_verity", "humanoid_slim/master_verity"],
  ["mayor_nyle", "humanoid_slim/mayor_nyle"],
  ["courtesan_housenka", "humanoid_slim/courtesan_housenka"],
  ["courtesan_kaguya", "humanoid_slim/courtesan_kaguya"],
  ["courtesan_reika", "humanoid_slim/courtesan_reika"],
  ["courtesan_ume", "humanoid_slim/courtesan_ume"]
]);
global.villagerHomeTypes = Array.from(npcMap.keys());
const specialHomeTypes = ["nurse", "clerk", "shipmaster", "aviator", "subway", "league", "record", "gym_bug_trainer", "gym_leader_bug_shino",
  "gym_leader_electric_voltaire", "gym_leader_fire_tim", "gym_leader_ground_ashley", "gym_leader_ice_glacia",
  "gym_leader_normal_maddie", "gym_leader_poison_kinoko", "gym_leader_water_kamiya", "elite_four_dragon_ragnar",
  "elite_four_steel_silas", "elite_four_ghost_acerola", "elite_four_grass_chigusa", "champion_mizu", "ceo", "ceo_battle", "special_stefan",
  "master_farm", "master_lucian", "master_morimoto", "master_oaken", "master_willice", "master_darya", "master_ember", "master_hanaori", "master_verity", "mayor_nyle",
  "courtesan_housenka", "courtesan_kaguya", "courtesan_reika", "courtesan_ume"];
const BoundNpcUUID = Java.loadClass("java.util.UUID");
const getBoundNpc = (level, block, boundNpc) => {
  try {
    let found = level.getEntity(BoundNpcUUID.fromString(String(boundNpc)));
    return found && (found.type === "easy_npc:humanoid" || found.type === "easy_npc:humanoid_slim") ? found : -1;
  } catch (err) {
    return -1; // boundNpc missing or not a valid UUID
  }
};

BlockEvents.placed("society:villager_home", (e) => {
  const { player, block, level, server } = e;
  if (player.isFake()) e.cancel();
  const homeNbt = player.getHeldItem("main_hand").getNbt();
  let nbt = block.getEntityData();
  const { x, y, z } = block;
  if (homeNbt) {
    let villagerType = homeNbt.getString("type");
    let isSpecialHome = specialHomeTypes.includes(String(villagerType));

    if (isSpecialHome && !player.isCreative()) {
      e.cancel();
      return;
    }

    let day = global.getDay(level);
    let npcData;
    if (!isSpecialHome) {
      if (!player.persistentData.npcData) player.persistentData.npcData = {}
      npcData = player.persistentData.npcData[villagerType];
      if (!npcData) {
        player.persistentData.npcData[villagerType] = {
          friendship: -1,
          dayLastChatted: -1,
          dayLastGifted: -4,
          dayLastPlaced: -10,
          maxGifted: false,
        }
        npcData = player.persistentData.npcData[villagerType];
      }
      if (!npcData.dayLastPlaced) npcData.dayLastPlaced = -10
    }
    if (isSpecialHome || day > Number(npcData.dayLastPlaced) + 10 || Number(npcData.dayLastPlaced) - day > 1) {
      let nearbyNPCs = level
        .getEntitiesWithin(AABB.ofBlock(block).inflate(4))
        .filter((entityType) => entityType.type === "easy_npc:humanoid" || entityType.type === "easy_npc:humanoid_slim");

      if (player && nearbyNPCs.length == 0) {
        server.runCommandSilent(
          `execute in ${level.dimension} run easy_npc preset import_new custom easy_npc:preset/${npcMap.get(
            String(villagerType)
          )}.npc.nbt ${x} ${y + 0.25} ${z}`
        );
        nearbyNPCs = level
          .getEntitiesWithin(AABB.ofBlock(block).inflate(2))
          .filter((entityType) => entityType.type === "easy_npc:humanoid" || entityType.type === "easy_npc:humanoid_slim");

        level.spawnParticles(
          "ribbits:spell",
          true,
          nearbyNPCs[0].x,
          nearbyNPCs[0].y + 1.5,
          nearbyNPCs[0].z,
          0.2 * rnd(1, 2),
          0.2 * rnd(1, 2),
          0.2 * rnd(1, 2),
          20,
          0.05
        );
        server.runCommandSilent(
          `playsound botania:starcaller block @a ${player.x} ${player.y} ${player.z}`
        );
        server.runCommandSilent(`easy_npc navigation set home ${nearbyNPCs[0].getUuid()} ${x} ${y + 0.25} ${z}`)
        nbt.merge({
          data: {
            type: villagerType,
            boundNpc: nearbyNPCs[0].getUuid().toString(),
            placer: player.getUuid().toString(),
          },
        });
        global.setBlockEntityData(block, nbt)
        player.tell(
          Text.translatable(
            "society.villager_home.moved_in",
            Text.translatable(`dialog.npc.${villagerType}.name`).gold()
          )
        );
        if (!isSpecialHome) npcData.dayLastPlaced = day
      } else {
        player.tell(Text.translatable("society.villager_home.too_close").red());
        player.inventoryMenu.broadcastFullState();
        e.cancel();
      }
    } else {
      player.tell(Text.translatable("society.villager_home.recently_moved_in").red());
      player.inventoryMenu.broadcastFullState();
      e.cancel();
    }
  } else {
    player.tell(Text.translatable("society.villager_home.error").red());
    player.inventoryMenu.broadcastFullState();
    e.cancel();
  }
});
BlockEvents.broken("society:villager_home", (e) => {
  const { block, player, level, server } = e;
  let nbt = block.getEntityData();
  const { type, placer, boundNpc } = nbt.data;
  if (player.getUuid().toString() !== placer && placer != -1 && !player.isCreative()) {
    player.tell(
      Text.translatable(
        "society.villager_home.not_invited_by_you",
        Text.translatable(`dialog.npc.${type}.name`).gold()
      ).red()
    );
    e.cancel();
  }

  let foundNpc = getBoundNpc(level, block, boundNpc);
  if (foundNpc != -1) {
    foundNpc.setRemoved("unloaded_to_chunk");
    level.spawnParticles(
      "windswept:feather_cloak",
      true,
      foundNpc.x,
      foundNpc.y + 1.5,
      foundNpc.z,
      0.2 * rnd(1, 2),
      0.2 * rnd(1, 2),
      0.2 * rnd(1, 2),
      20,
      0.05
    );
    server.runCommandSilent(
      `playsound windswept:block.pinecone.note block @a ${player.x} ${player.y} ${player.z}`
    );
    player.tell(
      Text.translatable(
        "society.villager_home.moved_out",
        Text.translatable(`dialog.npc.${type}.name`).gold()
      )
    );
    block.popItem(Item.of(block.id, `{type:${type}}`));
    if (!specialHomeTypes.includes(String(type))) player.persistentData.npcData[type].dayLastPlaced = -10
  } else {
    if (!(type == undefined || placer == undefined || boundNpc == undefined)) {
      if (!player.isCreative()) {
        e.cancel();
      } else {
        player.tell("Unbound villager to home! If the villager still exists, run /easy_npc delete @e")
      }
    }
  }
});

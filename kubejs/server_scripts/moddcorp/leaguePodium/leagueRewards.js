console.info("[MODDCORP] leagueRewards.js loaded");

global.wildBattleMusic = ["moddcorp:wild_battle_full"];
global.legendaryBattleMusic = ["moddcorp:boss_pokemon_battle_full"];
global.trainerBattleMusic = ["moddcorp:trainer_battle_full"];
global.playerBattleMusic = ["moddcorp:player_battle_full"];
global.leaderBattleMusic =  ["moddcorp:gym_leader_battle_full"];
// Every registered "_full" battle track, including alt, remix and rematch versions
global.randomBattleMusic = [
    "moddcorp:wild_battle_full", "moddcorp:wild_battle_alt_full", "moddcorp:boss_pokemon_battle_full",
    "moddcorp:trainer_battle_full", "moddcorp:trainer_battle_alt_full", "moddcorp:trainer_battle_remix_full",
    "moddcorp:expert_battle_full", "moddcorp:player_battle_full",
    "moddcorp:gym_leader_battle_full", "moddcorp:gym_leader_rematch_full",
    "moddcorp:elite_four_battle_full", "moddcorp:elite_four_rematch_full",
    "moddcorp:champion_battle_full", "moddcorp:champion_rematch_full",
    "moddcorp:boss_battle_full"
];
global.legendaryPokemon = [
    "articuno", "zapdos", "moltres", "mewtwo", "mew",
    "raikou", "entei", "suicune", "lugia", "hooh", "celebi",
    "regirock", "regice", "registeel", "latias", "latios", "kyogre", "groudon", "rayquaza", "jirachi", "deoxys", "phione", "manaphy",
    "uxie", "mesprit", "azelf", "dialga", "palkia", "heatran", "regigigas", "giratina", "cresselia", "darkrai", "shaymin", "arceus",
    "cobalion", "terrakion", "virizion", "tornadus", "thundurus", "landorus", "reshiram", "zekrom", "kyurem", "victini", "keldeo", "meloetta", "genesect",
    "xerneas", "yveltal", "zygarde", "diancie", "hoopa", "volcanion",
    "typenull", "silvally", "tapukoko", "tapulele", "tapubulu", "tapufini", "magearna",
    "cosmog", "cosmoem", "solgaleo", "lunala", "necrozma", "marshadow",
    "nihilego", "buzzwole", "pheromosa", "xurkitree", "celesteela", "kartana", "guzzlord", "poipole", "naganadel", "stakataka", "blacephalon",
    "zacian", "zamazenta", "eternatus", "kubfu", "urshifu", "regieleki", "regidrago", "zeraora", "meltan", "melmetal",
    "glastrier", "spectrier", "calyrex", "enamorus",
    "wochien", "chienpao", "tinglu", "chiyu", "koraidon", "miraidon",
    "ogerpon", "terapagos", "okidogi", "munkidori", "fezandipiti", "zarude", "pecharunt"
];

//==================================================
// Expand command placeholders
//==================================================

global.expandLeagueCommand = function(command, player, encounterId) {

    let encounter = global.leagueConfig[encounterId];

    if (!encounter)
        return command;

    command = command.split("%player%").join(player.username);
    command = command.split("%trainer%").join(encounter.displayName);
    command = command.split("%encounter%").join(encounterId);

    return command;

};

global.runMusicForEncounter = function(player){
    let music = getRandomSong(false);
    Utils.server.runCommandSilent("stopsound " + player.username + " music");
    Utils.server.runCommandSilent("stopsound " + player.username + " record");
    global.playBattleMusic(player, music);
}

// Plays one of the trainer's own battle themes from leagueConfig (encounterKey is a *_gauntlet entry)
global.runMusicForDailyBattle = function(player, encounterKey){
    let encounter = global.leagueConfig[encounterKey];
    let list = encounter && encounter.battle_music && encounter.battle_music.length ? encounter.battle_music : global.leaderBattleMusic;
    let music = list[Math.floor(Math.random() * list.length)];
    Utils.server.runCommandSilent("stopsound " + player.username + " music");
    Utils.server.runCommandSilent("stopsound " + player.username + " record");
    global.playBattleMusic(player, music);
}

global.runMusicForRandomBattle = function(player){
    let music = global.randomBattleMusic[Math.floor(Math.random() * global.randomBattleMusic.length)];
    Utils.server.runCommandSilent("stopsound " + player.username + " music");
    Utils.server.runCommandSilent("stopsound " + player.username + " record");
    global.playBattleMusic(player, music);
}

global.isWildLegendaryBattle = function(battle) {
    let isLegendary = false;
    battle.getActors().forEach((actor) => {
        if (String(actor.getType()) !== "WILD") return;
        actor.getPokemonList().forEach((battlePokemon) => {
            let species = String(battlePokemon.originalPokemon.species.resourceIdentifier.path);
            if (global.legendaryPokemon.includes(species)) isLegendary = true;
        });
    });
    return isLegendary;
};

global.runMusicForWildEncounter = function(player, battle) {
    let musicList = global.isWildLegendaryBattle(battle) ? global.legendaryBattleMusic : global.wildBattleMusic;
    let music = musicList[Math.floor(Math.random() * musicList.length)];
    Utils.server.runCommandSilent("stopsound " + player.username + " music");
    Utils.server.runCommandSilent("stopsound " + player.username + " record");
    global.playBattleMusic(player, music);
};

global.runMusicForPlayerBattle = function(players) {
    let music = global.playerBattleMusic[Math.floor(Math.random() * global.playerBattleMusic.length)];
    players.forEach((player) => {
        Utils.server.runCommandSilent("stopsound " + player.username + " music");
        Utils.server.runCommandSilent("stopsound " + player.username + " record");
        global.playBattleMusic(player, music);
    });
};

global.runMusicForLeagueEncounter = function(player, encounterId) {

    let encounter = global.leagueConfig[encounterId];

    if (!encounter) //Play default music if no encounter is found
        return false;

    let command;

    command = global.expandLeagueCommand("stopsound %player% music", player, encounterId);
    Utils.server.runCommandSilent(command);
    command = global.expandLeagueCommand("stopsound %player% record", player, encounterId);
    Utils.server.runCommandSilent(command);
    
    if (encounter.battle_music && encounter.battle_music.length > 0) {
        let music = encounter.battle_music[Math.floor(Math.random() * encounter.battle_music.length)];
        global.playBattleMusic(player, music);
    } else {
        let music = getRandomSong(encounter.isLeader);
        global.playBattleMusic(player, music);
    }
}

//==================================================
// Reward a league encounter
//==================================================

const InitialRewardProperties = Java.loadClass("com.cobblemon.mod.common.api.pokemon.PokemonProperties");
const InitialRewardSpecies = Java.loadClass("com.cobblemon.mod.common.api.pokemon.PokemonSpecies").INSTANCE;
const InitialRewardStats = Java.loadClass("com.cobblemon.mod.common.api.pokemon.stats.Stats");
const InitialRewardCobblemon = Java.loadClass("com.cobblemon.mod.common.Cobblemon").INSTANCE;
const InitialRewardBattleRegistry = Java.loadClass("com.cobblemon.mod.common.battles.BattleRegistry").INSTANCE;
const InitialRewardResourceLocation = Java.loadClass("net.minecraft.resources.ResourceLocation");
const INITIAL_REWARDS_KEY = "moddcorp_initial_league_rewards";

function readInitialLeagueRewards(player) {
    let data = player.persistentData;
    return data.contains(INITIAL_REWARDS_KEY) ? JSON.parse(String(data.getString(INITIAL_REWARDS_KEY))) : {};
}

function saveInitialLeagueRewards(player, rewards) {
    player.persistentData.putString(INITIAL_REWARDS_KEY, JSON.stringify(rewards));
}

function createInitialRewardPokemon(reward) {
    if (!reward || typeof reward !== "object" || Array.isArray(reward)) throw new Error("Invalid reward Pokémon configuration");
    for (let key of Object.keys(reward)) {
        if (!["id", "level", "gender", "attributes", "ivs"].includes(key)) throw new Error("Unsupported reward Pokémon property: " + key);
    }
    if (typeof reward.id !== "string" || !/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(reward.id) ||
        !InitialRewardSpecies.getByIdentifier(new InitialRewardResourceLocation(reward.id))) {
        throw new Error("Invalid reward Pokémon species: " + reward.id);
    }
    let properties = "species=" + reward.id;
    if (reward.level != null) {
        if (!Number.isInteger(reward.level) || reward.level < 1 || reward.level > 100) throw new Error("Invalid reward Pokémon level");
        properties += " level=" + reward.level;
    }
    if (reward.gender != null) {
        if (!["MALE", "FEMALE", "GENDERLESS"].includes(reward.gender)) throw new Error("Invalid reward Pokémon gender: " + reward.gender);
        properties += " gender=" + reward.gender.toLowerCase();
    }
    if (reward.attributes != null) {
        if (!Array.isArray(reward.attributes)) throw new Error("Reward Pokémon attributes must be an array");
        for (let attribute of reward.attributes) {
            if (typeof attribute !== "string" || !/^[a-z][a-z0-9_]*$/.test(attribute)) throw new Error("Invalid reward Pokémon attribute: " + attribute);
        }
    }
    if (reward.ivs != null) {
        if (typeof reward.ivs !== "object" || Array.isArray(reward.ivs)) throw new Error("Invalid reward Pokémon IVs");
        const stats = ["hp", "attack", "defence", "special_attack", "special_defence", "speed"];
        for (let stat of Object.keys(reward.ivs)) {
            let value = reward.ivs[stat];
            if (!stats.includes(stat) || !Number.isInteger(value) || value < 0 || value > 31) throw new Error("Invalid reward Pokémon IV: " + stat);
            properties += " " + stat + "_iv=" + value;
        }
    }
    let pokemon = InitialRewardProperties.Companion.parse(properties).create();
    if (String(pokemon.getSpecies().getResourceIdentifier()) !== reward.id) throw new Error("Reward Pokémon species did not match " + reward.id);
    if (reward.attributes != null) {
        // Species features must be applied after create(), which applies custom properties before setting the species.
        for (let attribute of reward.attributes) {
            InitialRewardProperties.Companion.parse(attribute + "=true").apply(pokemon);
        }
    }
    if (reward.level != null && Number(pokemon.getLevel()) !== reward.level) throw new Error("Reward Pokémon level did not match");
    if (reward.gender != null && String(pokemon.getGender()) !== reward.gender) throw new Error("Reward Pokémon gender did not match");
    if (reward.attributes != null) {
        for (let attribute of reward.attributes) {
            if (!pokemon.getAspects().contains(attribute) || !pokemon.getForm().getAspects().contains(attribute)) {
                throw new Error("Reward Pokémon form attribute did not match: " + attribute);
            }
        }
    }
    if (reward.ivs != null) {
        for (let stat of Object.keys(reward.ivs)) {
            if (Number(pokemon.getIvs().get(InitialRewardStats.valueOf(stat.toUpperCase()))) !== reward.ivs[stat]) {
                throw new Error("Reward Pokémon IV did not match: " + stat);
            }
        }
    }
    return pokemon;
}

global.retryInitialLeagueRewards = function(player, encounterId) {
    try {
        let rewards = readInitialLeagueRewards(player);
        let pending = rewards[encounterId];
        if (!pending) return true;
        if (InitialRewardBattleRegistry.getBattleByParticipatingPlayerId(player.getUuid()) != null) {
            player.tell("§eYour first-win reward is pending. Speak to this trainer after your battle ends.");
            return false;
        }
        while (pending.itemIndex < pending.items.length) {
            let item = pending.items[pending.itemIndex];
            if (!item || typeof item.id !== "string" || !Number.isInteger(item.count) || item.count < 1) throw new Error("Invalid initial reward item");
            let stack = Item.of(item.id, item.count);
            if (stack.isEmpty()) throw new Error("Invalid initial reward item: " + item.id);
            player.give(stack);
            pending.itemIndex++;
            saveInitialLeagueRewards(player, rewards);
        }
        if (pending.pokemon) {
            let pokemon = createInitialRewardPokemon(pending.pokemon);
            if (!InitialRewardCobblemon.getStorage().getParty(player.getUuid()).add(pokemon)) {
                player.tell("§cYour reward Pokémon could not be stored. Free space in your party or PC, then speak to this trainer again.");
                console.error("[LEAGUE] Could not store initial reward Pokémon for " + player.username + " (" + encounterId + ").");
                return false;
            }
            pending.pokemon = null;
            saveInitialLeagueRewards(player, rewards);
        }
        delete rewards[encounterId];
        saveInitialLeagueRewards(player, rewards);
        return true;
    } catch (error) {
        console.error("[LEAGUE] Initial reward delivery failed for " + player.username + " (" + encounterId + "): " + error);
        player.tell("§cYour first-win reward could not be delivered. Contact an administrator and check the server log.");
        return false;
    }
};

global.rewardLeagueEncounter = function(player, encounterId) {

    let encounter = global.leagueConfig[encounterId];

    if (!encounter)
        return false;

    let queuedInitialReward = false;
    if (encounter.initialRewardItems || encounter.initialRewardPokemon) {
        try {
            if (!encounter.completedStage || !encounter.rewardStages || !encounter.rewardStages.includes(encounter.completedStage)) {
                throw new Error("Initial rewards require a completedStage included in rewardStages");
            }
            if (encounter.initialRewardItems != null && !Array.isArray(encounter.initialRewardItems)) {
                throw new Error("initialRewardItems must be an array");
            }
            if (!player.stages.has(encounter.completedStage)) {
                let rewards = readInitialLeagueRewards(player);
                if (!rewards[encounterId]) {
                    rewards[encounterId] = {
                        items: encounter.initialRewardItems || [],
                        itemIndex: 0,
                        pokemon: encounter.initialRewardPokemon || null
                    };
                    saveInitialLeagueRewards(player, rewards);
                }
                queuedInitialReward = true;
            }
        } catch (error) {
            console.error("[LEAGUE] Could not queue initial rewards for " + encounterId + ": " + error);
            player.tell("§cFirst-win rewards could not be queued. Contact an administrator.");
            return false;
        }
    }

    let commands = [];

    if (encounter.isLeader) {
        commands.push(global.expandLeagueCommand("execute at %player% run playsound minecraft:ui.toast.challenge_complete master %player% ~ ~ ~", player, encounterId));
        commands.push(global.expandLeagueCommand("tellraw %player% {\"text\":\"You defeated %trainer%!\",\"color\":\"gold\"}", player, encounterId));
        commands.push(global.expandLeagueCommand("say %player% has defeated %trainer%!", player, encounterId));
    }

    //==============================================
    // Run commands
    //==============================================

    if (encounter.onVictory) {

        for (let i = 0; i < encounter.onVictory.length; i++) {
            let command = encounter.onVictory[i];
            commands.push(global.expandLeagueCommand(command, player, encounterId));
        }

        for (let i = 0; i < commands.length; i++) {
            let command = commands[i];
            Utils.server.runCommandSilent(command);
        }

    }

    //==============================================
    // Give stages
    //==============================================

    if (encounter.rewardStages) {

        for (let i = 0; i < encounter.rewardStages.length; i++) {

            let stage = encounter.rewardStages[i];

            player.stages.add(stage);

            console.info("[LEAGUE] Added stage " + stage);

        }

    }

    //==============================================
    // Remove stages
    //==============================================

    if (encounter.removeStages) {

        for (let i = 0; i < encounter.removeStages.length; i++) {
            let stage = encounter.removeStages[i];

            player.stages.remove(stage);

            console.info("[LEAGUE] Removed stage " + stage);

        }

    }

    //==============================================
    // Give items
    //==============================================

    if (encounter.rewardItems) {

        for (let i = 0; i < encounter.rewardItems.length; i++) {

            let item = encounter.rewardItems[i];

            player.give(
                Item.of(item.id, item.count)
            );

            console.info("[LEAGUE] Gave " + item.count + "x " + item.id);

        }

    }

    //==============================================
    // Run optional function
    //==============================================

    if (encounter.rewardFunction)
        Utils.server.runCommandSilent("execute as " + player.username + " run function " + encounter.rewardFunction);

    if (queuedInitialReward) {
        let server = player.getServer();
        let playerId = player.getUuid();
        server.scheduleInTicks(40, () => {
            let onlinePlayer = server.getPlayerList().getPlayer(playerId);
            if (onlinePlayer) global.retryInitialLeagueRewards(onlinePlayer, encounterId);
        });
    }

    return true;

};

global.getLeagueEncounter = function(trainer) {

    if (!trainer)
        return null;

    let encounterId = trainer.persistentData.encounterId;

    if (!encounterId)
        return null;

    return global.leagueConfig[encounterId];

};

global.handleLeagueBattleStart = function(player, encounterId) {

    let encounter = global.leagueConfig[encounterId];

    if (!encounter)
        return false;

    if (encounter.onBattleStart) {

        for (let i = 0; i < encounter.onBattleStart.length; i++) {

            let command = encounter.onBattleStart[i];

            command = global.expandLeagueCommand(command, player, encounterId);

            Utils.server.runCommandSilent(command);

        }

    }

    return true;

};

global.handleLeagueBattleEnd = function(player, encounterId) {

    let encounter = global.leagueConfig[encounterId];

    if (!encounter)
        return false;

    Utils.server.runCommandSilent(
        global.expandLeagueCommand("stopsound %player% record", player, encounterId)
    );

    if (encounter.onBattleEnd) {

        for (let i = 0; i < encounter.onBattleEnd.length; i++) {

            let command = encounter.onBattleEnd[i];

            command = global.expandLeagueCommand(
                command,
                player,
                encounterId
            );

            Utils.server.runCommandSilent(command);

        }

    }

    return true;

};

global.handleLeagueLoss = function(player, amount) {

    let account = global.getPersonalOrCurioAccount(
        player.level,
        player
    );

    let balance = account.getBalance() || 0;

    if (balance < amount) {

        const UUID = player.getUuid();
        let server = player.getServer();

        if (!server.persistentData.debts)
            server.persistentData.debts = [];

        let found = false;

        for (let i = 0; i < server.persistentData.debts.length; i++) {

            let debt = server.persistentData.debts[i];

            if (String(debt.uuid) === String(UUID)) {

                debt.amount = Number(debt.amount) + amount;
                found = true;
                break;

            }

        }

        if (!found) {

            server.persistentData.debts.push({
                uuid: UUID.toString(),
                amount: amount
            });

        }

    } else {

        account.setBalance(balance - amount);

    }

    player.setStatusMessage(
        Text.translatable(
            "sunlit_cobblemon.loss.fee",
            global.formatPrice(amount.toFixed())
        ).red()
    );

};

function getRandomSong(isLeader){
    if (isLeader) {
        return global.leaderBattleMusic[Math.floor(Math.random() * global.leaderBattleMusic.length)];
    } else {
        return global.trainerBattleMusic[Math.floor(Math.random() * global.trainerBattleMusic.length)];
    }
}
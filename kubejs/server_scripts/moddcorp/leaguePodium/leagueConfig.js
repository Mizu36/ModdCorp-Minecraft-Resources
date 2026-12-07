console.info("[MODDCORP] leagueConfig.js loaded");

/**
 * League Trainer Configuration
 *
 * Every League Podium stores a encounterId.
 *
 * Example:
 *
 * encounterId = "bug"
 *
 * The podium then looks up:
 *
 * global.leagueConfig["bug"]
 *
 * Optional maxPlayerLevel caps only higher-level player party Pokémon for this
 * encounter. It disables averageAboveLevel scaling and battle experience.
 * Level-cap backups are retained on each Pokémon; see README for recovery limits.
 *
 */

global.leagueConfig = {

    //==============================================
    // Bug Gym (No Requirements)
    //==============================================

    bug_leader: {

        trainerId: "gym_leader_bug_shino",
        displayName: "Gym Leader Shino",
        isLeader: true,
        averageAboveLevel: 18,

        requiredStages: ["gym_bug_trainer_01_complete"],
        blockedStages: [],
        rewardStages: ["gym_bug_complete"],
        removeStages: ["gym_bug_trainer_01_complete"],
        completedStage: "gym_bug_complete",
        gymCompletedStage: "gym_bug_complete",

        lockedMessage:
            "Defeat every trainer in my gym before challenging me.",
        blockedMessage: //Occurs when player tries to challenge but has a blocked stage
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (bug_leader blocked message)",
        completedMessage: //Occurs after the player has completed the encounter and tries to battle again before the npc respawns after battle
            "Our battle was intense. I can't wait to see you mature as a trainer! Come see me at the Battle Dojo if you want a rematch.",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_electroweb",
                count: 1,
            }
        ],
        moneyReward: 3000,
        moneyLoss: 696,

        battle_music: [], //Can be used to specify custom battle music for this encounter

        onBattleStart: [], //Can be used to trigger commands when battle starts

        onBattleEnd: [], //Can be used to trigger commands when battle ends
        
        onVictory: [], //Can be used to trigger commands when player wins battle

    },

    bug_trainer_01: {
        
        trainerId: "gym_bug_trainer_01",
        displayName: "Bug Lover Franklavelt",
        isLeader: false,

        requiredStages: null,
        rewardStages: ["gym_bug_trainer_01_complete"],
        completedStage: "gym_bug_trainer_01_complete",
        gymCompletedStage: "gym_bug_complete",

        lockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (bug_trainer_01 locked message)",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (bug_trainer_01 blocked message)",
        completedMessage:
            "I can't believe you hurt my poor little friends. I hope you feel bad about it.",
        gymCompletedMessage:
            "I'm not surprised you beat the gym leader, you are a ruthless bug stomper after all. I hope you don't hurt any more bugs on your journey.",

        moneyReward: 1000,
        moneyLoss: 200,
    },

    //==============================================
    // Ground Gym (Requires Bug Gym beaten)
    //==============================================

    ground_leader: {

        trainerId: "gym_leader_ground_ashley",
        displayName: "Gym Leader Ashley",
        isLeader: true,
        averageAboveLevel: 27,

        requiredStages: ["gym_ground_trainer_01_complete", "gym_ground_trainer_02_complete", "gym_ground_trainer_03_complete"],
        rewardStages: ["gym_ground_complete"],
        removeStages: ["gym_ground_trainer_01_complete", "gym_ground_trainer_02_complete", "gym_ground_trainer_03_complete"],
        completedStage: "gym_ground_complete",
        gymCompletedStage: "gym_ground_complete",

        lockedMessage:
            "Don't bother challenging me yet, you must first defeat all three of my trainers. You can find them in each tower.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ground_leader blocked message)",
        completedMessage:
            "Thank you for the treat! Good luck on your journey!",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_bulldoze",
                count: 1,
            }
        ],
        moneyReward: 4000,
        moneyLoss: 750,
    },

    ground_trainer_01: {

        trainerId: "gym_ground_trainer_01",
        displayName: "Tower Keeper Kieran",
        isLeader: false,

        requiredStages: ["gym_bug_complete"],
        rewardStages: ["gym_ground_trainer_01_complete"],
        completedStage: "gym_ground_trainer_01_complete",
        gymCompletedStage: "gym_ground_complete",

        lockedMessage:
            "You are here a little early, go back to Silk Basin and defeat the gym there, then we'll talk.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ground_trainer_01 blocked message)",
        completedMessage:
            "Hm, you ain't bad.",
        gymCompletedMessage:
            "Your battle against the chief was awesome!",

        moneyReward: 1500,
        moneyLoss: 500,
    },

    ground_trainer_02: {

        trainerId: "gym_ground_trainer_02",
        displayName: "Tower Keeper Lilia",
        isLeader: false,

        requiredStages: ["gym_bug_complete"],
        rewardStages: ["gym_ground_trainer_02_complete"],
        completedStage: "gym_ground_trainer_02_complete",
        gymCompletedStage: "gym_ground_complete",

        lockedMessage:
            "I think you still need to battle the first gym, yeah?",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ground_trainer_02 blocked message)",
        completedMessage:
            "Whew, that was a dangerous battle, maybe I should ask for a raise.",
        gymCompletedMessage:
            "I'm too scared to climb down, y'know? I hope you don't fall down the tower.",

        moneyReward: 1500,
        moneyLoss: 500,
    },

    ground_trainer_03: {

        trainerId: "gym_ground_trainer_03",
        displayName: "Tower Keeper Borf",
        isLeader: false,

        requiredStages: ["gym_bug_complete"],
        rewardStages: ["gym_ground_trainer_03_complete"],
        completedStage: "gym_ground_trainer_03_complete",
        gymCompletedStage: "gym_ground_complete",

        lockedMessage:
            "SORRY! I CAN'T HEAR YOU OVER THE WIND! I THINK YOU NEED TO BATTLE THE FIRST GYM!",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ground_trainer_03 blocked message)",
        completedMessage:
            "I COULDN'T FOCUS BECAUSE OF THIS HORRIBLE WIND. WHAT A TERRIBLE ENVIRONMENT TO BATTLE IN.",
        gymCompletedMessage:
            "IT'S SO WINDY UP HERE!",

        moneyReward: 1500,
        moneyLoss: 500,
    },

    //==============================================
    // Water Gym (Requires Bug Gym beaten)
    //==============================================
    
    water_leader: {

        trainerId: "gym_leader_water_kamiya",
        displayName: "Gym Leader Kamiya",
        isLeader: true,
        averageAboveLevel: 27,

        requiredStages: ["gym_water_trainer_01_complete", "gym_water_trainer_02_complete", "gym_water_trainer_03_complete"],
        rewardStages: ["gym_water_complete"],
        removeStages: ["gym_water_trainer_01_complete", "gym_water_trainer_02_complete", "gym_water_trainer_03_complete"],
        completedStage: "gym_water_complete",
        gymCompletedStage: "gym_water_complete",

        lockedMessage:
            "You missed a trainer or two in my gym, please defeat them before challenging me.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (water_leader blocked message)",
        completedMessage:
            "Looks like I have so much more to learn. Thank you for the experience.",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_waterpulse",
                count: 1,
            }
        ],
        moneyReward: 4000,
        moneyLoss: 750,
    },

    water_trainer_01: {

        trainerId: "gym_water_trainer_01",
        displayName: "Diver Kevin",
        isLeader: false,

        requiredStages: ["gym_bug_complete"],
        rewardStages: ["gym_water_trainer_01_complete"],
        completedStage: "gym_water_trainer_01_complete",
        gymCompletedStage: "gym_water_complete",

        lockedMessage:
            "Sorry small person, you can't be here without beating Silk Basin's gym first. Leave...",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (water_trainer_01 blocked message)",
        completedMessage:
            "For just a lil guy, you sure are strong. I hope you don't drown in the water gym... It'll be easier if you bring diving gear.",
        gymCompletedMessage:
            "I knew you could do it small person. Make sure you go beat those posers at the Jewel of the Desert gym, if you haven't already!",

        moneyReward: 1500,
        moneyLoss: 500,
    },

    water_trainer_02: {

        trainerId: "gym_water_trainer_02",
        displayName: "Snorkler Sam",
        isLeader: false,

        requiredStages: ["gym_bug_complete"],
        rewardStages: ["gym_water_trainer_02_complete"],
        completedStage: "gym_water_trainer_02_complete",
        gymCompletedStage: "gym_water_complete",

        lockedMessage:
            "Uuuh, did Kevin not stop you? You haven't even been cleared to battle this gym yet. Silk Basin should be your first stop.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (water_trainer_02 blocked message)",
        completedMessage:
            "Snorkeling has failed me once again, mother was right...",
        gymCompletedMessage:
            "Hey, you beat Kamiya! And you didn't even use a snorkel!",

        moneyReward: 1500,
        moneyLoss: 500,
    },

    water_trainer_03: {

        trainerId: "gym_water_trainer_03",
        displayName: "Surfer Plorb",
        isLeader: false,

        requiredStages: ["gym_bug_complete"],
        rewardStages: ["gym_water_trainer_03_complete"],
        completedStage: "gym_water_trainer_03_complete",
        gymCompletedStage: "gym_water_complete",

        lockedMessage:
            "You shouldn't be here...",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (water_trainer_03 blocked message)",
        completedMessage:
            "Thank you...",
        gymCompletedMessage:
            "Amazing...",

        moneyReward: 1500,
        moneyLoss: 500,
    },

    //==============================================
    // Grass/Poison Gym (Requires Ground and Water Gyms beaten)
    //==============================================

    poison_leader: {

        trainerId: "gym_leader_poison_kinoko",
        displayName: "Gym Leader Kinoko",
        isLeader: true,
        averageAboveLevel: 37,

        requiredStages: ["gym_poison_trainer_01_complete", "gym_poison_trainer_02_complete", "gym_poison_trainer_03_complete"],
        rewardStages: ["gym_poison_complete"],
        removeStages: ["gym_poison_trainer_01_complete", "gym_poison_trainer_02_complete", "gym_poison_trainer_03_complete"],
        completedStage: "gym_poison_complete",

        lockedMessage:
            "Shroom... you haven't beaten all my spores yet. Find them in the maze and defeat them before you come challenge me.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (poison_leader blocked message)",
        completedMessage:
            "Ohh, what a bloom of a battle, shroom. Let's battle again one day shroom.",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_venoshock",
                count: 1,
            }
        ],
        moneyReward: 7500,
        moneyLoss: 750,
    },

    poison_trainer_01: {

        trainerId: "gym_poison_trainer_01",
        displayName: "Spore Kidd",
        isLeader: false,

        requiredStages: ["gym_ground_complete", "gym_water_complete"],
        rewardStages: ["gym_poison_trainer_01_complete"],
        completedStage: "gym_poison_trainer_01_complete",
        gymCompletedStage: "gym_poison_complete",

        lockedMessage:
            "Don't bother feeling your way around here, you haven't beaten enough gyms yet.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (poison_trainer_01 blocked message)",
        completedMessage:
            "Try feeling around for a staircase in the next room. It's more of a pillar though.",
        gymCompletedMessage:
            "How was your battle with Kinoko? Did you win?",

        moneyReward: 2850,
        moneyLoss: 1250,
    },

    poison_trainer_02: {

        trainerId: "gym_poison_trainer_02",
        displayName: "Spore Tanaka",
        isLeader: false,

        requiredStages: ["gym_ground_complete", "gym_water_complete"],
        rewardStages: ["gym_poison_trainer_02_complete"],
        completedStage: "gym_poison_trainer_02_complete",
        gymCompletedStage: "gym_poison_complete",

        lockedMessage:
            "You are here too early. Are you just practicing the maze?",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (poison_trainer_02 blocked message)",
        completedMessage:
            "Behind me is the path to the next trainer. If you are struggling, remember to slow down and feel around for the path. You should be able to avoid falling.",
        gymCompletedMessage:
            "It doesn't surprise me you were able to beat Kinoko. Half of her Pokemon aren't even Poison types, what a mockery...",

        moneyReward: 2850,
        moneyLoss: 1250,
    },

    poison_trainer_03: {

        trainerId: "gym_poison_trainer_03",
        displayName: "Spore Chanterelle",
        isLeader: false,

        requiredStages: ["gym_ground_complete", "gym_water_complete"],
        rewardStages: ["gym_poison_trainer_03_complete"],
        completedStage: "gym_poison_trainer_03_complete",
        gymCompletedStage: "gym_poison_complete",

        lockedMessage:
            "You got so far into the maze, but you haven't beaten enough gyms yet. Sorry, but please come back after you've challenged more gyms.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (poison_trainer_03 blocked message)",
        completedMessage:
            "Just head straight behind me, you'll fall straight into Kinoko's lair.",
        gymCompletedMessage:
            "Amazing! You were able to overcome Kinoko's mushroom themed party! Now the question is, how did she get an Amoonguss at that level?",

        moneyReward: 2850,
        moneyLoss: 1250,
    },

    //==============================================
    // Fire Gym (Requires Poison Gym beaten)
    //==============================================

    fire_leader: {

        trainerId: "gym_leader_fire_tim",
        displayName: "Gym Leader Tim",
        isLeader: true,
        averageAboveLevel: 37,

        requiredStages: ["gym_fire_trainer_01_complete", "gym_fire_trainer_02_complete", "gym_fire_trainer_03_complete"],
        rewardStages: ["gym_fire_complete"],
        removeStages: ["gym_fire_trainer_01_complete", "gym_fire_trainer_02_complete", "gym_fire_trainer_03_complete"],
        completedStage: "gym_fire_complete",

        lockedMessage:
            "Taking a shortcut? You need to beat my peculiarly named trainers first.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (fire_leader blocked message)",
        completedMessage:
            "If somehow you lost your wrench, you can get a free replacement by the exit. Don't abuse my generosity.",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_burningjealousy",
                count: 1,
            }
        ],
        moneyReward: 7500,
        moneyLoss: 750,
    },

    fire_trainer_01: {

        trainerId: "gym_fire_trainer_01",
        displayName: "The Architect",
        isLeader: false,

        requiredStages: ["gym_poison_complete"],
        rewardStages: ["gym_fire_trainer_01_complete"],
        completedStage: "gym_fire_trainer_01_complete",
        gymCompletedStage: "gym_fire_complete",

        lockedMessage:
            "Welcome trainer! Looks like you haven't beaten the Kuromori Gym yet. Please return after doing so.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (fire_trainer_01 blocked message)",
        completedMessage:
            "Be careful on the chains. If you stop holding your wrench midway, you'll fall!",
        gymCompletedMessage:
            "I hope you had fun traversing the chains!",

        moneyReward: 3000,
        moneyLoss: 1500,
    },

    fire_trainer_02: {

        trainerId: "gym_fire_trainer_02",
        displayName: "The Pyromaniac",
        isLeader: false,

        requiredStages: ["gym_poison_complete"],
        rewardStages: ["gym_fire_trainer_02_complete"],
        completedStage: "gym_fire_trainer_02_complete",
        gymCompletedStage: "gym_fire_complete",

        lockedMessage:
            "Haha you can't be here, you'r not ready for my flames!",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (fire_trainer_02 blocked message)",
        completedMessage:
            "These chains were The Architect's idea. Don't worry too much about falling off, you'll probably die, but you won't fall into the lava.",
        gymCompletedMessage:
            "Our flames have been extinguished! :C",

        moneyReward: 3000,
        moneyLoss: 1500,
    },

    fire_trainer_03: {

        trainerId: "gym_fire_trainer_03",
        displayName: "The Inferno",
        isLeader: false,

        requiredStages: ["gym_poison_complete"],
        rewardStages: ["gym_fire_trainer_03_complete"],
        completedStage: "gym_fire_trainer_03_complete",
        gymCompletedStage: "gym_fire_complete",

        lockedMessage:
            "You think you can challenge The Inferno at your level? HA! Come back when you've beaten four other gyms!",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (fire_trainer_03 blocked message)",
        completedMessage:
            "The lava down there is covered up with the world's clearest glass, so you can safely admire the molten beauty without getting burned.",
        gymCompletedMessage:
            "The Inferno is impressed! You whipped up into a fire devil and blew this place down!",

        moneyReward: 3000,
        moneyLoss: 1500,
    },

    //==============================================
    // Electric Gym (Requires Fire Gym beaten)
    //==============================================


    electric_leader: {

        trainerId: "gym_leader_electric_voltaire",
        displayName: "Gym Leader Voltaire",
        isLeader: true,
        averageAboveLevel: 43,

        requiredStages: ["key_card_leader"],
        rewardStages: ["gym_electric_complete"],
        removeStages: ["gym_electric_trainer_01_complete", "gym_electric_trainer_02_complete", "gym_electric_trainer_03_complete", "gym_electric_trainer_04_complete", "gym_electric_trainer_05_complete"],
        completedStage: "gym_electric_complete",

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (electric_leader blocked message)",
        completedMessage:
            "",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_electroball",
                count: 1,
            }
        ],
        moneyReward: 8000,
        moneyLoss: 1000,
    },

    electric_trainer_01: {

        trainerId: "gym_electric_trainer_01",
        displayName: "Receptionist Giga",
        isLeader: false,

        requiredStages: ["gym_fire_complete"],
        rewardStages: ["gym_electric_trainer_01_complete", "key_card_floor_1"],
        completedStage: "gym_electric_trainer_01_complete",
        gymCompletedStage: "gym_electric_complete",

        lockedMessage:
            "I'm so sorry, but we aren't taking any walk-ins today. I hope you understand.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (electric_trainer_01 blocked message)",
        completedMessage:
            "I let the staff know that you are allowed to enter. Use this key card at the stair case in the corner, past the bathrooms and model propeller.",
        gymCompletedMessage:
            "Congratulations on defeating Gym Leader Voltaire! You can come and go as you like, you're key cards will continue to work even after you leave.",

        moneyReward: 3600,
        moneyLoss: 1500,
    },

    electric_trainer_02: {

        trainerId: "gym_electric_trainer_02",
        displayName: "Electrician Gazpacho",
        isLeader: false,

        requiredStages: ["gym_fire_complete"],
        rewardStages: ["gym_electric_trainer_02_complete"],
        completedStage: "gym_electric_trainer_02_complete",
        gymCompletedStage: "gym_electric_complete",

        lockedMessage:
            "You aren't supposed to be here. Leave before I call security.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (electric_trainer_02 blocked message)",
        completedMessage:
            "You are truly a superb trainer! Unfortunately, I don't have the credentials to allow you access to the next floor.",
        gymCompletedMessage:
            "Feel free to look around. You've earned all our respect.",

        moneyReward: 3600,
        moneyLoss: 1500,
    },

    electric_trainer_03: {

        trainerId: "gym_electric_trainer_03",
        displayName: "Engineer Martin",
        isLeader: false,

        requiredStages: ["gym_fire_complete"],
        rewardStages: ["gym_electric_trainer_03_complete", "key_card_floor_2"],
        completedStage: "gym_electric_trainer_03_complete",
        gymCompletedStage: "gym_electric_complete",

        lockedMessage:
            "Why are you here? You don't have the required key card. Did someone let you in?",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (electric_trainer_03 blocked message)",
        completedMessage:
            "I wasn't expecting to lose. I've given you access to the Administration floor. Interact with the card scanner at the staircase to proceed.",
        gymCompletedMessage:
            "Beating me was one thing, but defeating Voltaire? You have really defied my expectations.",

        moneyReward: 3600,
        moneyLoss: 1500,
    },

    electric_trainer_04: {

        trainerId: "gym_electric_trainer_04",
        displayName: "Technician Tessa",
        isLeader: false,

        requiredStages: ["gym_fire_complete"],
        rewardStages: ["gym_electric_trainer_04_complete"],
        completedStage: "gym_electric_trainer_04_complete",
        gymCompletedStage: "gym_electric_complete",

        lockedMessage:
            "I am curious how you got in here, but you should leave, quickly.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (electric_trainer_04 blocked message)",
        completedMessage:
            "Now that was an exhilerating battle, but, uh, I'm don't have a way to give you access to the Admin floor. Sorry.'",
        gymCompletedMessage:
            "Good to see you again. How was your battle with Voltaire?",

        moneyReward: 3600,
        moneyLoss: 1500,
    },

    electric_trainer_05: {

        trainerId: "gym_electric_trainer_05",
        displayName: "Admin Max",
        isLeader: false,

        requiredStages: ["gym_fire_complete"],
        rewardStages: ["gym_electric_trainer_05_complete", "key_card_leader"],
        completedStage: "gym_electric_trainer_05_complete",
        gymCompletedStage: "gym_electric_complete",

        lockedMessage:
            "Get out of here before I call security.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (electric_trainer_05 blocked message)",
        completedMessage:
            "I've given you the necessary permissions to see the Gym Leader. He's in the next room over. Now please leave me be.",
        gymCompletedMessage:
            "Are you still here? Please leave, I have a lot of work to do.",

        moneyReward: 3600,
        moneyLoss: 1500,
    },

    //==============================================
    // Ice Gym (Requires Electric Gym beaten)
    //==============================================

    ice_leader: {

        trainerId: "gym_leader_ice_glacia",
        displayName: "Gym Leader Glacia",
        isLeader: true,
        averageAboveLevel: 48,

        requiredStages: ["gym_ice_trainer_01_complete", "gym_ice_trainer_02_complete", "gym_ice_trainer_03_complete", "gym_ice_trainer_04_complete"],
        rewardStages: ["gym_ice_complete"],
        removeStages: ["gym_ice_trainer_01_complete", "gym_ice_trainer_02_complete", "gym_ice_trainer_03_complete", "gym_ice_trainer_04_complete"],
        completedStage: "gym_ice_complete",

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ice_leader blocked message)",
        completedMessage:
            "",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_iceshard",
                count: 1,
            }
        ],
        moneyReward: 8500,
        moneyLoss: 1250,
    },

    ice_trainer_01: {

        trainerId: "gym_ice_trainer_01",
        displayName: "Snowmancer Chione",
        isLeader: false,

        requiredStages: ["gym_electric_complete"],
        rewardStages: ["gym_ice_trainer_01_complete"],
        completedStage: "gym_ice_trainer_01_complete",
        gymCompletedStage: "gym_ice_complete",

        lockedMessage:
            "Welcome, challenger! Unfortunately, you won't be allowed to challenge this gym until you've beaten Voltaire in Stratos. Come to think of it, how did you even get here without doing that?",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ice_trainer_01 blocked message)",
        completedMessage:
            "Glacia lets us choose our titles here, I thought Snowmancer sounded cool.",
        gymCompletedMessage:
            "You did it! You beat Glacia! Good luck on the rest of your journey!",

        moneyReward: 3800,
        moneyLoss: 1600,
    },

    ice_trainer_02: {

        trainerId: "gym_ice_trainer_02",
        displayName: "Icesmith Crystal",
        isLeader: false,

        requiredStages: ["gym_electric_complete"],
        rewardStages: ["gym_ice_trainer_02_complete"],
        completedStage: "gym_ice_trainer_02_complete",
        gymCompletedStage: "gym_ice_complete",

        lockedMessage:
            "You probably shouldn't be down here. This place is hard to navigate, and Glacia will turn you away since you haven't beaten the other six gyms yet.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ice_trainer_02 blocked message)",
        completedMessage:
            "I produce the ice you may have seen around town. It's my job to create enough for everyone in order to make this place habitable. I also pipe it through the ground to cool off the roads.",
        gymCompletedMessage:
            "You may have defeated Glacia, but I hope you stick around in Antares for a while. We've worked really hard to make it a comfortable place for everyone.",

        moneyReward: 3800,
        moneyLoss: 1600,
    },

    ice_trainer_03: {

        trainerId: "gym_ice_trainer_03",
        displayName: "Snowrunner Eira",
        isLeader: false,

        requiredStages: ["gym_electric_complete"],
        rewardStages: ["gym_ice_trainer_03_complete"],
        completedStage: "gym_ice_trainer_03_complete",
        gymCompletedStage: "gym_ice_complete",

        lockedMessage:
            "Come back when you've beaten six other gyms. Now if you'll excuse me, I need to deliver some fresh snow.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ice_trainer_03 blocked message)",
        completedMessage:
            "I often have to leave my post to supply the town with fresh snow or ice. Honestly it messes with my body temperature a lot.",
        gymCompletedMessage:
            "Good job beating Glacia. Do you need help getting out of here? The exit is through Glacia's chamber.",

        moneyReward: 3800,
        moneyLoss: 1600,
    },

    ice_trainer_04: {

        trainerId: "gym_ice_trainer_04",
        displayName: "Cold Person Amelia",
        isLeader: false,

        requiredStages: ["gym_electric_complete"],
        rewardStages: ["gym_ice_trainer_04_complete"],
        completedStage: "gym_ice_trainer_04_complete",
        gymCompletedStage: "gym_ice_complete",

        lockedMessage:
            "I need more layers...",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ice_trainer_04 blocked message)",
        completedMessage:
            "I need a hot chocolate...",
        gymCompletedMessage:
            "I want to go home and crawl into bed.",

        moneyReward: 3800,
        moneyLoss: 1600,
    },

    //==============================================
    // Normal Gym (Requires Ice Gym beaten)
    //==============================================

    normal_leader: {

        trainerId: "gym_leader_normal_maddie",
        displayName: "Secretary MaddiePly",
        isLeader: true,
        averageAboveLevel: 53,

        requiredStages: ["gym_normal_trainer_01_complete", "gym_normal_trainer_02_complete", "gym_normal_trainer_03_complete", "gym_normal_trainer_04_complete", "gym_normal_trainer_05_complete"],
        rewardStages: ["gym_normal_complete"],
        removeStages: ["gym_normal_trainer_01_complete", "gym_normal_trainer_02_complete", "gym_normal_trainer_03_complete", "gym_normal_trainer_04_complete", "gym_normal_trainer_05_complete"],
        completedStage: "gym_normal_complete",

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (normal_leader blocked message)",
        completedMessage:
            "",

        rewardItems: [
            {
                id: "sunlit_cobblemon:sunlit_league_medallion",
                count: 1,
            },
            {
                id: "simpletms:tm_fakeout",
                count: 1,
            }
        ],
        moneyReward: 5000,
        moneyLoss: 2000,
    },

    normal_trainer_01: {

        trainerId: "gym_normal_trainer_01",
        displayName: "Receptionist Bibi",
        isLeader: false,

        requiredStages: ["gym_ice_complete"],
        rewardStages: ["gym_normal_trainer_01_complete"],
        completedStage: "gym_normal_trainer_01_complete",
        gymCompletedStage: "gym_normal_complete",

        lockedMessage:
            "Welcome to ModdCorp! Unfortunately, you don't meet our battle requirements! But you're welcome to look around! Isn't that WONDERFUL?",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (normal_trainer_01 blocked message)",
        completedMessage:
            "Congratulations on your victory! Please enjoy your complimentary access to the rest of the building! Complimentary means free!",
        gymCompletedMessage:
            "You've beaten all eight gyms? You're ready to face the Cobblemon League!",

        moneyReward: 2000,
        moneyLoss: 2000,
    },

    normal_trainer_02: {

        trainerId: "gym_normal_trainer_02",
        displayName: "Salaryman George",
        isLeader: false,

        requiredStages: ["gym_ice_complete"],
        rewardStages: ["gym_normal_trainer_02_complete"],
        completedStage: "gym_normal_trainer_02_complete",
        gymCompletedStage: "gym_normal_complete",

        lockedMessage:
            "Y-you can't battle here yet! You need to defeat the other gyms first! Wait... did the CEO send you to test me?!",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (normal_trainer_02 blocked message)",
        completedMessage:
            "Y-you won! That's fine! Everything's fine! Just... please don't tell the CEO how badly I lost!",
        gymCompletedMessage:
            "YOU BEAT MADDIEPLY?! Keep your voice down! The CEO might HEAR you!",

        moneyReward: 2000,
        moneyLoss: 2000,
    },

    normal_trainer_03: {

        trainerId: "gym_normal_trainer_03",
        displayName: "Salaryman Florence",
        isLeader: false,

        requiredStages: ["gym_ice_complete"],
        rewardStages: ["gym_normal_trainer_03_complete"],
        completedStage: "gym_normal_trainer_03_complete",
        gymCompletedStage: "gym_normal_complete",

        lockedMessage:
            "You need to beat seven gyms before we can battle? Great. Guess I'll get back to these 400 reports.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (normal_trainer_03 blocked message)",
        completedMessage:
            "That was a nice break. Thanks. Now, if you'll excuse me, these reports won't falsify themselves.",
        gymCompletedMessage:
            "You beat MaddiePly? Any chance the CEO didn't notice?",

        moneyReward: 2000,
        moneyLoss: 2000,
    },

    normal_trainer_04: {

        trainerId: "gym_normal_trainer_04",
        displayName: "Salaryman Porridge",
        isLeader: false,

        requiredStages: ["gym_ice_complete"],
        rewardStages: ["gym_normal_trainer_04_complete"],
        completedStage: "gym_normal_trainer_04_complete",
        gymCompletedStage: "gym_normal_complete",

        lockedMessage:
            "You have to beat seven gyms first, apparently. Anyway, could you stand over there? You're blocking my screen.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (normal_trainer_04 blocked message)",
        completedMessage:
            "Nice one. Hey, while you're upstairs, could you tell Maddie that I'm working really hard?",
        gymCompletedMessage:
            "You beat MaddiePly? Cool. Think you could get her to unblock the games website?",

        moneyReward: 2000,
        moneyLoss: 2000,
    },

    normal_trainer_05: {

        trainerId: "gym_normal_trainer_05",
        displayName: "Salaryman Steve",
        isLeader: false,

        requiredStages: ["gym_ice_complete"],
        rewardStages: ["gym_normal_trainer_05_complete"],
        completedStage: "gym_normal_trainer_05_complete",
        gymCompletedStage: "gym_normal_complete",

        lockedMessage:
            "Unfortunately, HR says you need to defeat seven gyms before I can fight you. I miss when I could just punch things.",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (normal_trainer_05 blocked message)",
        completedMessage:
            "Well, that's my job done. The Gym Leader is waiting for you up on the roof. I'd wish you luck, but I'm pretty sure that's against company policy.",
        gymCompletedMessage:
            "Well, that's it. You're officially above my pay grade. Not that I get paid enough to begin with.",

        moneyReward: 2000,
        moneyLoss: 2000,
    },

    super_boss_ceo:{

        trainerId: "super_boss_ceo",
        displayName: "The CEO",
        isLeader: false,

        giveStageOnLoss: ["ceo_loss"],
        removeStagesOnLoss: ["ceo_battle_ready"],
        requiredStages: ["gym_normal_complete"],
        rewardStages: ["ceo_complete"],
        completedStage: "ceo_complete",
        removeStages: ["ceo_loss", "ceo_battle_ready"],

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (super_boss_ceo blocked message)",
        completedMessage:
            "",

        moneyReward: 10000,
        moneyLoss: 5000,

        battle_music: ["moddcorp:boss_battle_full"]
    },

    super_boss_ceo_rematch:{

        trainerId: "super_boss_ceo_rematch",
        displayName: "The CEO",
        isLeader: false,

        requiredStages: ["ceo_complete"],
        removeStages: ["ceo_battle_rematch_ready"],
        removeStagesOnLoss: ["ceo_battle_rematch_ready"],

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (super_boss_ceo_rematch blocked message)",
        completedMessage:
            "",

        moneyReward: 2500,
        moneyLoss: 1000,

        battle_music: ["moddcorp:boss_battle_full"]
    },

    //==============================================
    // League
    //==============================================

    e4_grass:{

        trainerId: "elite_four_grass_chigusa",
        displayName: "Elite Four Chigusa",

        requiredStages: ["challenging_e4", "gym_normal_complete"],
        blockedStages: ["e4_complete"], //Should trigger different team if this stage is blocked
        rewardStages: ["e4_one_complete"],
        completedStage: "e4_one_complete",
        removeStagesOnLoss: ["challenging_e4"],

        lockedMessage:
            "How did you get here?",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (e4_one blocked message)",
        completedMessage:
            "",

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_battle_full"]
    },

    e4_ghost:{

        trainerId: "elite_four_ghost_acerola",
        displayName: "Elite Four Acerola",

        requiredStages: ["challenging_e4", "e4_one_complete"],
        blockedStages: ["e4_complete"], //Should trigger different team if this stage is blocked
        rewardStages: ["e4_two_complete"],
        completedStage: "e4_two_complete",
        removeStagesOnLoss: ["challenging_e4", "e4_one_complete"],

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (e4_two blocked message)",
        completedMessage:
            "",

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_battle_full"]
    },

    e4_steel:{

        trainerId: "elite_four_steel_silas",
        displayName: "Elite Four Silas",

        requiredStages: ["challenging_e4", "e4_one_complete", "e4_two_complete"],
        blockedStages: ["e4_complete"], //Should trigger different team if this stage is blocked
        rewardStages: ["e4_three_complete"],
        completedStage: "e4_three_complete",
        removeStagesOnLoss: ["challenging_e4", "e4_one_complete", "e4_two_complete"],

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (e4_three blocked message)",
        completedMessage:
            "",

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_battle_full"]
    },

    e4_dragon:{

        trainerId: "elite_four_dragon_ragnar",
        displayName: "Elite Four Ragnar",

        requiredStages: ["challenging_e4", "e4_one_complete", "e4_two_complete", "e4_three_complete"],
        blockedStages: ["e4_complete"], //Should trigger different team if this stage is blocked
        rewardStages: ["e4_four_complete"],
        completedStage: "e4_four_complete",
        removeStagesOnLoss: ["challenging_e4", "e4_one_complete", "e4_two_complete", "e4_three_complete"],

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (e4_four blocked message)",
        completedMessage:
            "",

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_battle_full"]
    },

    champion:{

        trainerId: "champion_mizu",
        displayName: "Champion Mizu",

        requiredStages: ["challenging_e4", "e4_one_complete", "e4_two_complete", "e4_three_complete", "e4_four_complete"],
        blockedStages: ["e4_complete"], //Should trigger different team if this stage is blocked
        rewardStages: ["e4_complete"],
        removeStages: ["e4_one_complete", "e4_two_complete", "e4_three_complete", "e4_four_complete", "challenging_e4"],
        completedStage: "e4_complete",
        removeStagesOnLoss: ["challenging_e4", "e4_one_complete", "e4_two_complete", "e4_three_complete", "e4_four_complete"],

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (champion blocked message)",
        completedMessage:
            "",
        
        moneyReward: 10000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:champion_battle_full"]
    },

    //==============================================
    // Rematches
    //==============================================

    bug_leader_rematch: {

        trainerId: "gym_leader_bug_shino_rematch",
        displayName: "Gym Leader Shino",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_bug_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_bug_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_lunge",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    ground_leader_rematch: {

        trainerId: "gym_leader_ground_ashley_rematch",
        displayName: "Gym Leader Ashley",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_ground_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_ground_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_earthpower",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    water_leader_rematch: {

        trainerId: "gym_leader_water_kamiya_rematch",
        displayName: "Gym Leader Kamiya",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_water_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_water_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_liquidation",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    poison_leader_rematch: {

        trainerId: "gym_leader_poison_kinoko_rematch",
        displayName: "Gym Leader Kinoko",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_poison_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_poison_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_sludgewave",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    fire_leader_rematch: {

        trainerId: "gym_leader_fire_tim_rematch",
        displayName: "Gym Leader Tim",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_fire_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_fire_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_lavaplume",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    electric_leader_rematch: {

        trainerId: "gym_leader_electric_voltaire_rematch",
        displayName: "Gym Leader Voltaire",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_electric_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_electric_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_discharge",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    ice_leader_rematch: {

        trainerId: "gym_leader_ice_glacia_rematch",
        displayName: "Gym Leader Glacia",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_ice_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_ice_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_iciclecrash",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    normal_leader_rematch: {

        trainerId: "gym_leader_normal_maddie_rematch",
        displayName: "Gym Leader MaddiePly",
        averageAboveLevel: 80,

        requiredStages: ["e4_complete"],
        rewardStages: ["gym_normal_rematch_complete", "first_rematch_complete"],
        completedStage: "gym_normal_rematch_complete",

        rewardItems: [
            {
                id: "simpletms:tr_honeclaws",
                count: 1,
            }
        ],

        moneyReward: 5000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:gym_leader_rematch_full"],
    },

    e4_grass_rematch:{

        trainerId: "elite_four_grass_chigusa_rematch",
        displayName: "Elite Four Chigusa",
        averageAboveLevel: 74,

        requiredStages: ["challenging_e4_rematch"],
        rewardStages: ["e4_one_complete"],
        completedStage: "e4_one_complete",
        removeStagesOnLoss: ["challenging_e4_rematch"],

        moneyReward: 7500,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_rematch_full"]
    },

    e4_ghost_rematch:{

        trainerId: "elite_four_ghost_acerola_rematch",
        displayName: "Elite Four Acerola",
        averageAboveLevel: 75,

        requiredStages: ["challenging_e4_rematch", "e4_one_complete"],
        rewardStages: ["e4_two_complete"],
        completedStage: "e4_two_complete",
        removeStagesOnLoss: ["challenging_e4_rematch", "e4_one_complete"],

        moneyReward: 7500,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_rematch_full"]
    },

    e4_steel_rematch:{

        trainerId: "elite_four_steel_silas_rematch",
        displayName: "Elite Four Silas",
        averageAboveLevel: 76,

        requiredStages: ["challenging_e4_rematch", "e4_one_complete", "e4_two_complete"],
        rewardStages: ["e4_three_complete"],
        completedStage: "e4_three_complete",
        removeStagesOnLoss: ["challenging_e4_rematch", "e4_one_complete", "e4_two_complete"],

        moneyReward: 7500,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_rematch_full"]
    },

    e4_dragon_rematch:{

        trainerId: "elite_four_dragon_ragnar_rematch",
        displayName: "Elite Four Ragnar",
        averageAboveLevel: 78,

        requiredStages: ["challenging_e4_rematch", "e4_one_complete", "e4_two_complete", "e4_three_complete"],
        rewardStages: ["e4_four_complete"],
        completedStage: "e4_four_complete",
        removeStagesOnLoss: ["challenging_e4_rematch", "e4_one_complete", "e4_two_complete", "e4_three_complete"],

        moneyReward: 7500,
        moneyLoss: 1000,

        battle_music: ["moddcorp:elite_four_rematch_full"]
    },

    champion_rematch:{

        trainerId: "champion_mizu_rematch",
        displayName: "Champion Mizu",
        averageAboveLevel: 80,

        requiredStages: ["challenging_e4_rematch", "e4_one_complete", "e4_two_complete", "e4_three_complete", "e4_four_complete"],
        rewardStages: ["e4_rematch_complete"],
        removeStages: ["e4_one_complete", "e4_two_complete", "e4_three_complete", "e4_four_complete", "challenging_e4_rematch"],
        completedStage: "e4_rematch_complete",
        removeStagesOnLoss: ["challenging_e4_rematch", "e4_one_complete", "e4_two_complete", "e4_three_complete", "e4_four_complete"],

        moneyReward: 15000,
        moneyLoss: 1000,

        battle_music: ["moddcorp:champion_rematch_full"]
    },

    //==============================================
    // Battle Dojo
    //==============================================

    bug_leader_gauntlet: {

        trainerId: "gym_leader_bug_shino_gauntlet",
        displayName: "Gym Leader Shino",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    ground_leader_gauntlet: {

        trainerId: "gym_leader_ground_ashley_gauntlet",
        displayName: "Gym Leader Ashley",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    water_leader_gauntlet: {

        trainerId: "gym_leader_water_kamiya_gauntlet",
        displayName: "Gym Leader Kamiya",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    poison_leader_gauntlet: {

        trainerId: "gym_leader_poison_kinoko_gauntlet",
        displayName: "Gym Leader Kinoko",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    fire_leader_gauntlet: {

        trainerId: "gym_leader_fire_tim_gauntlet",
        displayName: "Gym Leader Tim",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    electric_leader_gauntlet: {

        trainerId: "gym_leader_electric_voltaire_gauntlet",
        displayName: "Gym Leader Voltaire",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    ice_leader_gauntlet: {

        trainerId: "gym_leader_ice_glacia_gauntlet",
        displayName: "Gym Leader Glacia",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    normal_leader_gauntlet: {

        trainerId: "gym_leader_normal_maddie_gauntlet",
        displayName: "Gym Leader MaddiePly",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:gym_leader_rematch_full", "moddcorp:gym_leader_battle_full"],
    },

    e4_grass_gauntlet:{

        trainerId: "elite_four_grass_chigusa_gauntlet",
        displayName: "Elite Four Chigusa",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:elite_four_rematch_full", "moddcorp:elite_four_battle_full"]
    },

    e4_ghost_gauntlet:{

        trainerId: "elite_four_ghost_acerola_gauntlet",
        displayName: "Elite Four Acerola",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:elite_four_rematch_full", "moddcorp:elite_four_battle_full"]
    },

    e4_steel_gauntlet:{

        trainerId: "elite_four_steel_silas_gauntlet",
        displayName: "Elite Four Silas",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:elite_four_rematch_full", "moddcorp:elite_four_battle_full"]
    },

    e4_dragon_gauntlet:{

        trainerId: "elite_four_dragon_ragnar_gauntlet",
        displayName: "Elite Four Ragnar",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:elite_four_rematch_full", "moddcorp:elite_four_battle_full"]
    },

    champion_gauntlet:{

        trainerId: "champion_mizu_gauntlet",
        displayName: "Champion Mizu",
        maxPlayerLevel: 50,

        moneyReward: 0,
        moneyLoss: 0,

        battle_music: ["moddcorp:champion_rematch_full", "moddcorp:champion_battle_full"]
    },

    //==============================================
    // Master & Special Trainers
    //==============================================

    stefan: { //kuromori, shiromori

        trainerId: "special_stefan",
        displayName: "Stefan",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["stefan_complete"],

        moneyReward: 5000,
        moneyLoss: 1250,

        battle_music: ["moddcorp:trainer_battle_remix_full"]
    },

    master_verity: { //stillwater, church priestess, female

        trainerId: "master_verity",
        displayName: "Verity",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_verity_complete", "first_expert_battle"],
        completedStage: "master_verity_complete",

        initialRewardItems: [
            {
                id: "simpletms:tm_moonblast",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:ralts",
            gender: "MALE",
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_willice: { //silk basin, crazy ice guy, male
        trainerId: "master_willice",
        displayName: "Willice",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_willice_complete", "first_expert_battle"],
        completedStage: "master_willice_complete",

        initialRewardItems: [
            {
                id: "simpletms:tm_stickyweb",
                count: 1
            },
            {
                id: "refurbished_furniture:light_stove",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:glimmet",
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_farm: { //farmville, farmerman, gift level 5 perfect ivs mudbray, male

        trainerId: "master_farm",
        displayName: "Mr. Farm",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_farm_complete", "first_expert_battle"],
        completedStage: "master_farm_complete",

        moneyReward: 10000,
        moneyLoss: 2500,

        initialRewardItems: [
            {
                id: "whimsy_deco:orange_lawn_mower",
                count: 1,
            },
            {
                id: "simpletms:tm_bodypress",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:mudbray",
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_lucian: { //archi, resort owner, male

        trainerId: "master_lucian",
        displayName: "Lucian",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_lucian_complete", "first_expert_battle"],
        completedStage: "master_lucian_complete",

        initialRewardItems: [
            {
                id: "cobblemon:relic_coin",
                count: 50,
            },
            {
                id: "simpletms:tm_flipturn",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:gimmighoul",
            attributes: ["roaming"],
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_darya: { //jewel of the desert, desert explorer, female

        trainerId: "master_darya",
        displayName: "Darya",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_darya_complete", "first_expert_battle"],
        completedStage: "master_darya_complete",

        initialRewardItems: [
            {
                id: "simpletms:tm_earthquake",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:trapinch",
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_morimoto: { //kuromori, shiromori, grass and fighting guru, male //might not work, check if urshifurs works later for pokemon 5
        trainerId: "master_morimoto",
        displayName: "Morimoto",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_morimoto_complete", "first_expert_battle"],
        completedStage: "master_morimoto_complete",

        initialRewardItems: [
            {
                id: "simpletms:tm_shadowclaw",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:poltchageist",
            attributes: ["artisan"],
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_oaken: { //polaris, lumberjack, male

        trainerId: "master_oaken",
        displayName: "Oaken",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_oaken_complete", "first_expert_battle"],
        completedStage: "master_oaken_complete",

        initialRewardItems: [
            {
                id: "simpletms:tm_icespinner",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:scyther",
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_hanaori: { //stratos, oiran, female

        trainerId: "master_hanaori",
        displayName: "Oiran Hanaori",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_hanaori_complete", "first_expert_battle"],
        completedStage: "master_hanaori_complete",

        initialRewardItems: [
            {
                id: "simpletms:tm_dazzlinggleam",
                count: 1
            },
            {
                id: "cobblemon:prism_scale",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:feebas",
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    master_ember: { //antares, witches slightly cooler sister, female

        trainerId: "master_ember",
        displayName: "Ember",
        maxPlayerLevel: 50,

        requiredStages: ["e4_complete"],
        rewardStages: ["master_ember_complete", "first_expert_battle"],
        completedStage: "master_ember_complete",

        initialRewardItems: [
            {
                id: "simpletms:tm_psychic",
                count: 1
            }
        ],

        initialRewardPokemon: {
            id: "cobblemon:milcery",
            level: 5,
            ivs: {
                hp: 31,
                attack: 31,
                defence: 31,
                special_attack: 31,
                special_defence: 31,
                speed: 31
            }
        },

        moneyReward: 10000,
        moneyLoss: 2500,

        battle_music: ["moddcorp:expert_battle_full"]
    },

    //==============================================
    // Cameos
    //==============================================

    ado_cameo: {

        trainerId: "cameo_ado",
        displayName: "Ado",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ado_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    giovanni_cameo: {

        trainerId: "cameo_giovanni",
        displayName: "Giovanni",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (giovanni_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    archie_cameo: {

        trainerId: "cameo_archie",
        displayName: "Archie",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (archie_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    maxie_cameo: {

        trainerId: "cameo_maxie",
        displayName: "Maxie",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (maxie_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    evice_cameo: {

        trainerId: "cameo_evice",
        displayName: "Evice",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (evice_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    greevil_cameo: {

        trainerId: "cameo_greevil",
        displayName: "Greevil",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (greevil_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    cyrus_cameo: {

        trainerId: "cameo_cyrus",
        displayName: "Cyrus",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (cyrus_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    ghetsis_cameo: {

        trainerId: "cameo_ghetsis",
        displayName: "Ghetsis",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (ghetsis_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    n_cameo: {

        trainerId: "cameo_n",
        displayName: "N",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (n_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    lysandre_cameo: {

        trainerId: "battle_dojo_lysandre",
        displayName: "Lysandre",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (lysandre_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    guzma_cameo: {

        trainerId: "battle_dojo_guzma",
        displayName: "Guzma",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (guzma_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    lusamine_cameo: {

        trainerId: "battle_dojo_lusamine",
        displayName: "Lusamine",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (lusamine_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    rose_cameo: {

        trainerId: "battle_dojo_rose",
        displayName: "Chairman Rose",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (rose_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    sada_cameo: {

        trainerId: "battle_dojo_sada",
        displayName: "Sada",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (sada_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    },

    turo_cameo: {

        trainerId: "battle_dojo_turo",
        displayName: "Turo",
        maxPlayerLevel: 50,

        lockedMessage:
            "",
        blockedMessage:
            "If you are seeing this message, report it to Mizu on Discord. This is a bug. (turo_cameo blocked message)",
        completedMessage:
            "",

        moneyReward: 3000,
        moneyLoss: 696,
    }
};
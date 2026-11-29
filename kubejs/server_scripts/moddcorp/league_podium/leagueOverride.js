console.info("[MODDCORP] leagueOverride.js loaded");

BlockEvents.placed("moddcorp:league_podium", event => {
    const { block, player } = event;

    // Find the item that was just placed
    let item = player.getHeldItem("main_hand");

    if (item.id !== "moddcorp:league_podium") {
        item = player.getHeldItem("off_hand");
    }

    if (item.id !== "moddcorp:league_podium")
        return;

    let itemNBT = item.getNbt();

    if (!itemNBT || itemNBT.isEmpty())
        return;

    let blockNBT = block.getEntityData();

    blockNBT.merge({

        data: {
            encounterId: itemNBT.getString("encounterId")
        }

    });

    global.setBlockEntityData(block, blockNBT);

    console.info("[LEAGUE] encounterId = " + itemNBT.getString("encounterId"));
});

global.handleLeagueInteraction = function(player, server, blockData, e){
    let encounter = global.leagueConfig[blockData.encounterId];
    if (!encounter) {
        e.cancel();
        return;
    }
    if (encounter.gymCompletedMessage && encounter.gymCompletedStage && player.stages.has(encounter.gymCompletedStage)) {
        player.setStatusMessage(Text.of(encounter.gymCompletedMessage));
        e.cancel();
        return;
    }
    if (encounter.completedStage && player.stages.has(encounter.completedStage)) {
        player.setStatusMessage(Text.of(encounter.completedMessage));
        e.cancel();
        return;
    }
    if (encounter.blockedStages) {
        for (let i = 0; i < encounter.blockedStages.length; i++) {
            let stage = encounter.blockedStages[i];
            if (player.stages.has(stage)) {
                player.setStatusMessage(Text.of(encounter.blockedMessage));
                e.cancel();
                return;
            }
        }
    }
    if (encounter.requiredStages) {
        for (let i = 0; i < encounter.requiredStages.length; i++) {
            let stage = encounter.requiredStages[i];
            if (!player.stages.has(stage)) {
                player.setStatusMessage(Text.of(encounter.lockedMessage));
                e.cancel();
                return;
            }
        }
    }
}
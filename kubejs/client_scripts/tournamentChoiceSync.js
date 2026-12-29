const TournamentChoiceClient = Java.loadClass("com.cobblemon.mod.common.client.CobblemonClient").INSTANCE
const TournamentBattleGui = Java.loadClass("com.cobblemon.mod.common.client.gui.battle.BattleGUI")

NetworkEvents.dataReceived("moddcorp.tournament_choice", event => {
    let data = event.getData()
    let battle = TournamentChoiceClient.getBattle()
    if (!data || !battle || String(battle.getBattleId()) !== String(data.battleId)) return
    battle.setMustChoose(false)
    if (Client.screen instanceof TournamentBattleGui) Client.screen.changeActionSelection(null)
})

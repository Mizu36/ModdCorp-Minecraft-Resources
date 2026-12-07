// Rule text lives in the dialog lang file (dialog.npc.mayor_nyle.dialog.section_N.line_N)
const RULE_SECTIONS = {
  conduct: { key: "section_1", lines: 4 },
  gameplay: { key: "section_2",   lines: 3 },
  building: { key: "section_3", lines: 3 },
  performance: { key: "section_4", lines: 2 },
  pvp: { key: "section_5", lines: 2 },
  bugs: { key: "section_6", lines: 2 },
};
const RULE_ORDER = ["conduct", "gameplay", "building", "performance", "pvp", "bugs"];

const showRuleSection = (player, name) => {
  const section = RULE_SECTIONS[name];
  const prefix = `dialog.npc.mayor_nyle.dialog.${section.key}`;
  player.tell(Text.translate(`${prefix}.line_0`).gold().bold());
  for (let i = 1; i <= section.lines; i++) {
    player.tell(Text.translate(`${prefix}.line_${i}`));
  }
};

ServerEvents.commandRegistry((event) => {
  const { commands: Commands, arguments: Arguments } = event;

  // /rules [section]: shows all rules, or one section, only to the player running it
  event.register(
    Commands.literal("rules")
      .executes((ctx) => {
        const player = ctx.source.player;
        if (!player) return 0;
        RULE_ORDER.forEach((name) => showRuleSection(player, name));
        return 1;
      })
      .then(
        Commands.argument("section", Arguments.STRING.create(event))
          .suggests((ctx, builder) => {
            RULE_ORDER.forEach((name) => builder.suggest(name));
            return builder.buildFuture();
          })
          .executes((ctx) => {
            const player = ctx.source.player;
            if (!player) return 0;
            const name = Arguments.STRING.getResult(ctx, "section").toLowerCase();
            if (!RULE_SECTIONS[name]) {
              player.tell(Text.red(`Unknown section. Options: ${RULE_ORDER.join(", ")}`));
              return 0;
            }
            showRuleSection(player, name);
            return 1;
          })
      )
  );
});

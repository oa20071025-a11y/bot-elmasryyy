const { PREFIX } = require("../../config");

module.exports = {
  name: "الاوامر", aliases: ["menu", "help", "مساعدة"], category: "general", adminOnly: false,
  desc: "قائمة جميع الأوامر",

  async execute({ sock, msg, groupId, sender, commands }) {
    const chatId = groupId || sender;

    // Group commands by category
    const cats = { admin: [], trader: [], protection: [], general: [] };
    const seen = new Set();
    for (const [name, cmd] of commands) {
      if (seen.has(cmd.name)) continue;
      seen.add(cmd.name);
      if (cats[cmd.category]) cats[cmd.category].push(cmd);
    }

    const fmt = (cmds) => cmds.map(c => `  ${PREFIX}${c.name} — ${c.desc || ""}`).join("\n");

    const text =
      `╔══════════════════════════════════════════╗\n` +
      `║       🐉  Broker Dragon - القائمة        ║\n` +
      `║    ══════════════════════════════════    ║\n` +
      `╚══════════════════════════════════════════╝\n\n` +

      `┌─────────────────────────────┐\n` +
      `│  👮  أوامر المشرفين          │\n` +
      `└─────────────────────────────┘\n` +
      fmt(cats.admin) + "\n\n" +

      `┌─────────────────────────────┐\n` +
      `│  🤝  أوامر الوساطة والتجار  │\n` +
      `└─────────────────────────────┘\n` +
      fmt(cats.trader) + "\n\n" +

      `┌─────────────────────────────┐\n` +
      `│  🛡️  أوامر الحماية           │\n` +
      `└─────────────────────────────┘\n` +
      fmt(cats.protection) + "\n\n" +

      `┌─────────────────────────────┐\n` +
      `│  💬  أوامر عامة              │\n` +
      `└─────────────────────────────┘\n` +
      fmt(cats.general) + "\n\n" +

      `═══════════════════════════════\n` +
      `🐉 Broker Dragon | بوت الوساطة\n` +
      `💡 البادئة: ${PREFIX} | متاح 24/7\n` +
      `═══════════════════════════════`;

    await sock.sendMessage(chatId, { text });
  },
};

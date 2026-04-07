const { setGroupSetting } = require("../../lib/database");

module.exports = {
  name: "روابط", aliases: ["links"], category: "protection", adminOnly: true,
  desc: "تفعيل/تعطيل حماية الروابط",

  async execute({ sock, groupId, args, db, groupSettings }) {
    const toggle = args[0] === "on" || args[0] === "تشغيل";
    const state  = args.length ? toggle : !groupSettings.linksProtection;

    setGroupSetting(db, groupId, "linksProtection", state);
    await sock.sendMessage(groupId, {
      text:
        `╔══════════════════════════════╗\n` +
        `║  🔗  حماية الروابط           ║\n` +
        `╚══════════════════════════════╝\n\n` +
        `الحالة: ${state ? "✅ مفعّلة" : "❌ معطّلة"}\n` +
        `${state ? "أي رابط هيتحذف فوراً 🚫" : "الروابط مسموح بيها دلوقتي 🔓"}`,
    });
  },
};

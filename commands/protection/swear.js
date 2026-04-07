const { setGroupSetting } = require("../../lib/database");

module.exports = {
  name: "شتائم", aliases: ["swear"], category: "protection", adminOnly: true,
  desc: "تفعيل/تعطيل حماية الشتائم",

  async execute({ sock, groupId, args, db, groupSettings }) {
    const toggle = args[0] === "on" || args[0] === "تشغيل";
    const state  = args.length ? toggle : !groupSettings.swearProtection;

    setGroupSetting(db, groupId, "swearProtection", state);
    await sock.sendMessage(groupId, {
      text:
        `╔══════════════════════════════════╗\n` +
        `║  🤬  حماية الشتائم والألفاظ      ║\n` +
        `╚══════════════════════════════════╝\n\n` +
        `الحالة: ${state ? "✅ مفعّلة" : "❌ معطّلة"}\n` +
        `${state ? "أي لفظ بذيء هيتحذف 🚫" : "الفلتر معطّل دلوقتي 🔓"}`,
    });
  },
};

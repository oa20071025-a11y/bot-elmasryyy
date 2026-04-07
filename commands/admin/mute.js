const { setGroupSetting } = require("../../lib/database");

module.exports = {
  name: "كتم", aliases: ["close", "غلق"], category: "admin", adminOnly: true,
  desc: "غلق الجروب (منع الكتابة للأعضاء)",

  async execute({ sock, msg, groupId, db }) {
    try {
      await sock.groupSettingUpdate(groupId, "announcement");
      setGroupSetting(db, groupId, "isMuted", true);
      await sock.sendMessage(groupId, {
        text:
          `╔══════════════════════════════╗\n` +
          `║  🔇  تم كتم الجروب!          ║\n` +
          `╚══════════════════════════════╝\n\n` +
          `🚫 الجروب اتقفل دلوقتي\n` +
          `بس المشرفين يقدروا يكتبوا\n` +
          `استخدم .فك_الكتم لفتحه تاني 🔓`,
      });
    } catch (e) {
      await sock.sendMessage(groupId, { text: `❌ مش قدرت أكتم الجروب!` });
    }
  },
};

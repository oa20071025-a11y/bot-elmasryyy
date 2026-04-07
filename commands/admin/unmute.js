const { setGroupSetting } = require("../../lib/database");

module.exports = {
  name: "فك_الكتم", aliases: ["open", "فتح"], category: "admin", adminOnly: true,
  desc: "فتح الجروب للكتابة",

  async execute({ sock, groupId, db }) {
    try {
      await sock.groupSettingUpdate(groupId, "not_announcement");
      setGroupSetting(db, groupId, "isMuted", false);
      await sock.sendMessage(groupId, {
        text:
          `╔══════════════════════════════╗\n` +
          `║  🔓  تم فتح الجروب!          ║\n` +
          `╚══════════════════════════════╝\n\n` +
          `✅ الجروب اتفتح دلوقتي\n` +
          `الكل يقدر يكتب! 💬`,
      });
    } catch (e) {
      await sock.sendMessage(groupId, { text: `❌ مش قدرت أفتح الجروب!` });
    }
  },
};

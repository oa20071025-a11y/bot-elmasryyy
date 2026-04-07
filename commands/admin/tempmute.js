const { setGroupSetting } = require("../../lib/database");

module.exports = {
  name: "كتم_مؤقت", aliases: ["tempmute"], category: "admin", adminOnly: true,
  desc: "كتم الجروب لفترة مؤقتة. مثال: .كتم_مؤقت 30م",

  async execute({ sock, groupId, args, db }) {
    const raw = args[0] || "";
    let ms = 0;

    if      (raw.endsWith("د"))  ms = parseInt(raw) * 60 * 1000;
    else if (raw.endsWith("س"))  ms = parseInt(raw) * 60 * 60 * 1000;
    else if (raw.endsWith("م"))  ms = parseInt(raw) * 60 * 1000;
    else if (raw.endsWith("m"))  ms = parseInt(raw) * 60 * 1000;
    else if (raw.endsWith("h"))  ms = parseInt(raw) * 60 * 60 * 1000;
    else return sock.sendMessage(groupId, {
      text:
        `⚠️ استخدم الأمر صح:\n` +
        `.كتم_مؤقت 30م  ← 30 دقيقة\n` +
        `.كتم_مؤقت 2س   ← ساعتين`,
    });

    if (!ms || isNaN(ms)) return sock.sendMessage(groupId, { text: `⚠️ الوقت مش صح!` });

    try {
      await sock.groupSettingUpdate(groupId, "announcement");
      setGroupSetting(db, groupId, "isMuted", true);
      const readableTime = raw;

      await sock.sendMessage(groupId, {
        text:
          `╔══════════════════════════════════╗\n` +
          `║  ⏱️  كتم مؤقت لمدة ${readableTime}       ║\n` +
          `╚══════════════════════════════════╝\n\n` +
          `🔇 الجروب اتكتم دلوقتي\n` +
          `هيفتح أوتوماتيك بعد ${readableTime} ⏳`,
      });

      setTimeout(async () => {
        try {
          await sock.groupSettingUpdate(groupId, "not_announcement");
          setGroupSetting(db, groupId, "isMuted", false);
          await sock.sendMessage(groupId, {
            text:
              `╔══════════════════════════════╗\n` +
              `║  🔓  انتهى وقت الكتم!        ║\n` +
              `╚══════════════════════════════╝\n\n` +
              `✅ الجروب اتفتح تاني\n` +
              `الكل يقدر يكتب! 💬`,
          });
        } catch (_) {}
      }, ms);
    } catch (e) {
      await sock.sendMessage(groupId, { text: `❌ مش قدرت أكتم الجروب!` });
    }
  },
};

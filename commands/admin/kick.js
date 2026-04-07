/**
 * ╔══════════════════════════════════════╗
 * ║   🦵  أمر الطرد  -  .طرد            ║
 * ╚══════════════════════════════════════╝
 * TEMPLATE مثال على هيكل أي أمر في البوت
 */

const { getMentionedJid } = require("../../lib/parser");

module.exports = {
  name:      "طرد",
  aliases:   ["kick"],
  category:  "admin",
  adminOnly: true,
  desc:      "طرد عضو من الجروب",

  async execute({ sock, msg, groupId, args, fullArgs, sender }) {
    const target = getMentionedJid(msg) ||
      (args[0] ? args[0].replace(/[^0-9]/g, "") + "@s.whatsapp.net" : null);

    if (!target) {
      return sock.sendMessage(groupId, {
        text:
          `┌──────────────────────────┐\n` +
          `│  ⚠️  استخدام الأمر        │\n` +
          `└──────────────────────────┘\n\n` +
          `🔹 .طرد @العضو\n` +
          `🔹 أو رد على رسالته بـ .طرد`,
      });
    }

    try {
      await sock.groupParticipantsUpdate(groupId, [target], "remove");
      await sock.sendMessage(groupId, {
        text:
          `╔══════════════════════════════╗\n` +
          `║  🦵  تم تنفيذ أمر الطرد!    ║\n` +
          `╚══════════════════════════════╝\n\n` +
          `تم طرد @${target.split("@")[0]} من الجروب 🚪\n` +
          `بأمر من @${sender.split("@")[0]} 👮`,
        mentions: [target, sender],
      });
    } catch (e) {
      await sock.sendMessage(groupId, {
        text: `❌ مش قدرت أطرده.. ربما هو مشرف أو في مشكلة تانية!`,
      });
    }
  },
};

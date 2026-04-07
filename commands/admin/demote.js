const { getMentionedJid } = require("../../lib/parser");

module.exports = {
  name: "تنزيل", aliases: ["demote"], category: "admin", adminOnly: true,
  desc: "تنزيل مشرف لعضو عادي",

  async execute({ sock, msg, groupId, sender }) {
    const target = getMentionedJid(msg);
    if (!target) return sock.sendMessage(groupId, { text: `⚠️ تاغ المشرف اللي عايز تنزله!` });

    try {
      await sock.groupParticipantsUpdate(groupId, [target], "demote");
      await sock.sendMessage(groupId, {
        text:
          `╔══════════════════════════════╗\n` +
          `║  ⬇️  تم التنزيل من المشرفين! ║\n` +
          `╚══════════════════════════════╝\n\n` +
          `@${target.split("@")[0]} اتنزل لعضو عادي\n` +
          `بأمر @${sender.split("@")[0]} 👮`,
        mentions: [target, sender],
      });
    } catch (e) {
      await sock.sendMessage(groupId, { text: `❌ مش قدرت أنزله.. جرب تاني!` });
    }
  },
};

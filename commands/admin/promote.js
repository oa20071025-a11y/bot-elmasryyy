const { getMentionedJid } = require("../../lib/parser");

module.exports = {
  name: "رفع", aliases: ["promote"], category: "admin", adminOnly: true,
  desc: "ترقية عضو لمشرف",

  async execute({ sock, msg, groupId, sender }) {
    const target = getMentionedJid(msg);
    if (!target) return sock.sendMessage(groupId, { text: `⚠️ تاغ العضو اللي عايز ترفعه!` });

    try {
      await sock.groupParticipantsUpdate(groupId, [target], "promote");
      await sock.sendMessage(groupId, {
        text:
          `╔══════════════════════════════╗\n` +
          `║  ⬆️  تمت الترقية للمشرف!     ║\n` +
          `╚══════════════════════════════╝\n\n` +
          `🎖️ مبروك @${target.split("@")[0]}\n` +
          `اتعينت مشرف في الجروب ده!\n` +
          `بأمر @${sender.split("@")[0]} 👮`,
        mentions: [target, sender],
      });
    } catch (e) {
      await sock.sendMessage(groupId, { text: `❌ مش قدرت أرفعه.. جرب تاني!` });
    }
  },
};

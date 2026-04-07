module.exports = {
  name: "كل", aliases: ["tagall", "الكل"], category: "general", adminOnly: true,
  desc: "تاغ جميع الأعضاء",

  async execute({ sock, msg, groupId, fullArgs }) {
    try {
      const meta     = await sock.groupMetadata(groupId);
      const members  = meta.participants.map(p => p.id);
      const mentions = members.join(", ");
      const tags     = members.map(m => `@${m.split("@")[0]}`).join(" ");
      const message  = fullArgs
        ? `📢 ${fullArgs}\n\n${tags}`
        : `📢 تنبيه للجميع!\n\n${tags}`;

      await sock.sendMessage(groupId, { text: message, mentions: members });
    } catch (e) {
      await sock.sendMessage(groupId, { text: `❌ مش قدرت أتاغ الكل!` });
    }
  },
};

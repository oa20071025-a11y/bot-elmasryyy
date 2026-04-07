const { addToScamList, isInScamList } = require("../../lib/database");
const { getMentionedJid } = require("../../lib/parser");

module.exports = {
  name: "نصاب", aliases: ["scammer"], category: "trader", adminOnly: true,
  desc: "إضافة شخص لقائمة النصابين",

  async execute({ sock, msg, groupId, sender, args, db }) {
    const targetJid = getMentionedJid(msg);
    const number    = targetJid ? targetJid.split("@")[0]
      : (args[0] ? args[0].replace(/[^0-9]/g, "") : null);

    if (!number) return sock.sendMessage(groupId, {
      text: `⚠️ تاغ الشخص أو اكتب رقمه مع السبب!\nمثال: .نصاب @فلان نصب 500 جنيه`,
    });

    const reason = args.slice(1).join(" ") || "لم يذكر السبب";

    if (isInScamList(db, number)) {
      return sock.sendMessage(groupId, {
        text: `⚠️ الرقم ${number} موجود بالفعل في قائمة النصابين ❌`,
      });
    }

    addToScamList(db, number, sender.split("@")[0], reason);

    await sock.sendMessage(groupId, {
      text:
        `╔══════════════════════════════════════╗\n` +
        `║  ❌  تمت الإضافة لقائمة النصابين!   ║\n` +
        `╚══════════════════════════════════════╝\n\n` +
        `👤 الرقم: ${number}\n` +
        `⚠️ السبب: ${reason}\n` +
        `📅 التاريخ: ${new Date().toLocaleDateString("ar-EG")}\n` +
        `➕ أضيف بواسطة: @${sender.split("@")[0]}\n\n` +
        `🚨 تحذير للجميع: ابتعدوا عن التعامل معاه!`,
      mentions: [sender],
    });
  },
};

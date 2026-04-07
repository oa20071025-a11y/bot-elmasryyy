const { addToTrustList, isInTrustList } = require("../../lib/database");
const { getMentionedJid } = require("../../lib/parser");

module.exports = {
  name: "ثقة", aliases: ["trust"], category: "trader", adminOnly: true,
  desc: "إضافة شخص لقائمة الموثوقين",

  async execute({ sock, msg, groupId, sender, args, fullArgs, db }) {
    const targetJid = getMentionedJid(msg);
    const number    = targetJid ? targetJid.split("@")[0]
      : (args[0] ? args[0].replace(/[^0-9]/g, "") : null);

    if (!number) return sock.sendMessage(groupId, {
      text: `⚠️ تاغ الشخص أو اكتب رقمه!\nمثال: .ثقة @فلان أو .ثقة 201xxxxxxxx`,
    });

    const note = args.slice(1).join(" ") || "";

    if (isInTrustList(db, number)) {
      return sock.sendMessage(groupId, {
        text: `⚠️ الرقم ${number} موجود بالفعل في قائمة الموثوقين ✅`,
      });
    }

    addToTrustList(db, number, sender.split("@")[0], note);

    await sock.sendMessage(groupId, {
      text:
        `╔══════════════════════════════════════╗\n` +
        `║  ✅  تمت الإضافة لقائمة الموثوقين!  ║\n` +
        `╚══════════════════════════════════════╝\n\n` +
        `👤 الرقم: ${number}\n` +
        `📝 ملاحظة: ${note || "لا يوجد"}\n` +
        `➕ أضيف بواسطة: @${sender.split("@")[0]}\n\n` +
        `🐉 ${BOT_NAME || "Broker Dragon"} يضمن موثوقيته!`,
      mentions: [sender],
    });
  },
};

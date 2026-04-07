const { getMentionedJid } = require("../../lib/parser");
const { isInScamList }    = require("../../lib/database");

module.exports = {
  name: "وسيط", aliases: ["deal", "صفقة"], category: "trader", adminOnly: true,
  desc: "فتح صفقة وساطة بين طرفين",

  async execute({ sock, msg, groupId, sender, args, db, activeDeals, startGuaranteeDeal }) {
    // Usage: .وسيط @buyer @seller
    const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentions.length < 2) {
      return sock.sendMessage(groupId, {
        text:
          `┌──────────────────────────────┐\n` +
          `│  ⚠️  استخدام أمر الوساطة     │\n` +
          `└──────────────────────────────┘\n\n` +
          `🔹 .وسيط @المشتري @البائع\n\n` +
          `لازم تتاغ الطرفين الاتنين!`,
      });
    }

    const [buyer, seller] = mentions;

    // Check scam list
    const buyerNum  = buyer.split("@")[0];
    const sellerNum = seller.split("@")[0];

    if (isInScamList(db, buyerNum)) {
      return sock.sendMessage(groupId, {
        text: `🚨 تحذير! @${buyerNum} موجود في قائمة النصابين! ❌\nمش هنفتح الصفقة دي!`,
        mentions: [buyer],
      });
    }
    if (isInScamList(db, sellerNum)) {
      return sock.sendMessage(groupId, {
        text: `🚨 تحذير! @${sellerNum} موجود في قائمة النصابين! ❌\nمش هنفتح الصفقة دي!`,
        mentions: [seller],
      });
    }

    const dealId = await startGuaranteeDeal(sock, groupId, buyer, seller);

    await sock.sendMessage(groupId, {
      text:
        `╔══════════════════════════════════════╗\n` +
        `║  🤝  صفقة وساطة جديدة | #${dealId}   ║\n` +
        `╚══════════════════════════════════════╝\n\n` +
        `👤 المشتري:  @${buyerNum}\n` +
        `🏪 البائع:   @${sellerNum}\n` +
        `🐉 الوسيط:   ${sock.user?.name || "Broker Dragon"}\n\n` +
        `📋 شروط الوساطة:\n` +
        `• لازم الطرفين يتكلموا في الدشات\n` +
        `• الوسيط بيحتفظ بحق رفض أي صفقة\n` +
        `• في حالة عدم التجاوب هيتم الطرد\n\n` +
        `⏳ مهلة التفاوض: 30 دقيقة\n` +
        `⚠️ تحذير 1 بعد: 10 دقايق\n` +
        `🚨 تحذير 2 بعد: 20 دقيقة\n\n` +
        `📌 للإغلاق: .اغلاق_صفقة ${dealId}`,
      mentions: [buyer, seller],
    });
  },
};

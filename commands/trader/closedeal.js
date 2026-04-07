module.exports = {
  name: "اغلاق_صفقة", aliases: ["closedeal"], category: "trader", adminOnly: true,
  desc: "إغلاق صفقة وساطة مفتوحة",

  async execute({ sock, groupId, args, activeDeals, closeDeal }) {
    const dealId = args[0];
    if (!dealId) return sock.sendMessage(groupId, {
      text: `⚠️ اكتب رقم الصفقة!\nمثال: .اغلاق_صفقة D0001`,
    });

    if (!activeDeals.has(dealId)) {
      return sock.sendMessage(groupId, {
        text: `❌ مفيش صفقة بالرقم ${dealId}!`,
      });
    }

    const deal = activeDeals.get(dealId);
    closeDeal(dealId);

    await sock.sendMessage(groupId, {
      text:
        `╔══════════════════════════════════╗\n` +
        `║  ✅  تم إغلاق الصفقة #${dealId}   ║\n` +
        `╚══════════════════════════════════╝\n\n` +
        `🤝 الصفقة اتمت بنجاح!\n` +
        `المشتري: @${deal.buyer.split("@")[0]}\n` +
        `البائع:  @${deal.seller.split("@")[0]}\n\n` +
        `🐉 شكراً للتعامل مع Broker Dragon!`,
      mentions: [deal.buyer, deal.seller],
    });
  },
};

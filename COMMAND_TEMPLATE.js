/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║        🐉  BROKER DRAGON — قالب إنشاء أمر جديد                 ║
 * ║   انسخ الملف ده وعدّل فيه عشان تضيف أمر جديد للبوت            ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 * 📁 ضع الملف في المجلد المناسب:
 *    commands/admin/       ← أوامر المشرفين
 *    commands/trader/      ← أوامر التجار والوساطة
 *    commands/protection/  ← أوامر الحماية
 *    commands/general/     ← أوامر عامة
 */

// ─── استيراد الأدوات المساعدة (حسب الحاجة) ─────────────────────────────────
const { getMentionedJid, getQuotedJid } = require("../../lib/parser");
const {
  loadDatabase, saveDatabase,
  getGroupSettings, setGroupSetting,
  addToTrustList, isInTrustList,
} = require("../../lib/database");
const { PREFIX, BOT_NAME } = require("../../config");

// ─── تعريف الأمر ─────────────────────────────────────────────────────────────
module.exports = {
  /**
   * name (مطلوب): اسم الأمر الأساسي — يُكتب بعد البادئة
   * مثال: "طرد" → .طرد
   */
  name: "اسم_الأمر",

  /**
   * aliases (اختياري): أسماء بديلة للأمر
   * مثال: ["kick", "remove"]
   */
  aliases: ["alias1", "alias2"],

  /**
   * category (مطلوب): الفئة — admin | trader | protection | general
   */
  category: "general",

  /**
   * adminOnly (مطلوب):
   *   true  → البوت لازم يكون مشرف + المرسل مشرف
   *   false → أي عضو يقدر يستخدمه
   */
  adminOnly: false,

  /**
   * desc: وصف الأمر يظهر في قائمة .الاوامر
   */
  desc: "وصف قصير للأمر",

  /**
   * execute: الدالة الأساسية اللي بتتنفذ لما حد يكتب الأمر
   *
   * ctx يحتوي على:
   * ┌──────────────────────────────────────────────────────┐
   * │ sock           → مثيل الاتصال (Baileys socket)       │
   * │ msg            → الرسالة الأصلية الكاملة              │
   * │ sender         → JID المرسل  (مثال: 201xxx@s.w.n)   │
   * │ groupId        → JID الجروب  (null لو مش جروب)      │
   * │ isGroup        → Boolean                             │
   * │ args           → مصفوفة الكلمات بعد الأمر            │
   * │ fullArgs       → نص كامل بعد الأمر                   │
   * │ body           → الرسالة كاملة                        │
   * │ db             → قاعدة البيانات (كائن JSON)           │
   * │ groupSettings  → إعدادات الجروب الحالي               │
   * │ saveDatabase   → دالة لحفظ التغييرات في DB           │
   * │ activeDeals    → Map الصفقات المفتوحة                │
   * │ startGuaranteeDeal(sock,gid,buyer,seller) → دالة     │
   * │ closeDeal(dealId) → دالة إغلاق صفقة                 │
   * │ commands       → Map كل الأوامر المحملة              │
   * │ store          → In-memory store (للرسائل)           │
   * │ checkBotAdmin(sock, groupId) → Promise<boolean>      │
   * │ checkSenderAdmin(sock, groupId, jid) → Promise<bool> │
   * └──────────────────────────────────────────────────────┘
   */
  async execute(ctx) {
    const {
      sock, msg, sender, groupId, isGroup,
      args, fullArgs, body,
      db, groupSettings, saveDatabase,
    } = ctx;

    // ── 1) التحقق من المدخلات ───────────────────────────────────────────────
    if (!args[0]) {
      return sock.sendMessage(groupId || sender, {
        text:
          `┌──────────────────────────────┐\n` +
          `│  ⚠️  استخدام الأمر            │\n` +
          `└──────────────────────────────┘\n\n` +
          `🔹 ${PREFIX}اسم_الأمر [المدخلات]\n` +
          `مثال: ${PREFIX}اسم_الأمر مثال`,
      });
    }

    // ── 2) استخراج المُشار إليه (إن وجد) ───────────────────────────────────
    const targetJid = getMentionedJid(msg);
    // أو: const targetJid = getQuotedJid(msg); ← لو عايز الشخص المرد عليه

    // ── 3) منطق الأمر الأساسي ───────────────────────────────────────────────
    try {
      // ضع الكود هنا

      // ── 4) الرد على المستخدم ─────────────────────────────────────────────
      await sock.sendMessage(groupId || sender, {
        text:
          `╔══════════════════════════════╗\n` +
          `║  ✅  تم تنفيذ الأمر!          ║\n` +
          `╚══════════════════════════════╝\n\n` +
          `رسالة النجاح هنا 🎉`,
        mentions: targetJid ? [targetJid] : [],
      });

    } catch (err) {
      console.error(`[${module.exports.name}] Error:`, err.message);
      await sock.sendMessage(groupId || sender, {
        text: `❌ حصل خطأ.. جرب تاني بعد شوية!`,
      });
    }
  },
};

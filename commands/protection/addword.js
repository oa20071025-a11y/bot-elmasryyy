const { setGroupSetting, addBannedWord } = require("../../lib/database");

module.exports = {
  name: "اضف_شتيمة", aliases: ["addword"], category: "protection", adminOnly: true,
  desc: "إضافة كلمة للقائمة السوداء. مثال: .اضف_شتيمة badword",

  async execute({ sock, groupId, args, db, groupSettings }) {
    const word = args.join(" ").toLowerCase().trim();
    if (!word) return sock.sendMessage(groupId, { text: `⚠️ اكتب الكلمة اللي عايز تضيفها!` });

    // Add to group-level blacklist
    const list = groupSettings.customBlacklist || [];
    if (list.includes(word)) {
      return sock.sendMessage(groupId, { text: `⚠️ الكلمة دي موجودة بالفعل في القائمة السوداء!` });
    }
    list.push(word);
    setGroupSetting(db, groupId, "customBlacklist", list);

    await sock.sendMessage(groupId, {
      text:
        `╔══════════════════════════════════╗\n` +
        `║  🚫  تمت إضافة الكلمة للقائمة   ║\n` +
        `╚══════════════════════════════════╝\n\n` +
        `الكلمة: "${word}"\n` +
        `إجمالي القائمة: ${list.length} كلمة 📋`,
    });
  },
};

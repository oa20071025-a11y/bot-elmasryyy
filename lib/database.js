/**
 * ╔══════════════════════════════════════╗
 * ║   🗄️  Database Controller - lib/    ║
 * ╚══════════════════════════════════════╝
 */

const fs   = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "../database.json");

const DEFAULT_DB = {
  groups:    {},
  trustList: [],
  scamList:  [],
  blacklist: [],
};

const DEFAULT_GROUP = {
  welcomeEnabled:  true,
  linksProtection: false,
  swearProtection: false,
  isMuted:         false,
  customBlacklist: [],
  activeDeal:      null,
};

function loadDatabase() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  } catch (e) {
    console.error("❌ خطأ في تحميل قاعدة البيانات:", e.message);
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

function saveDatabase(db) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
    return true;
  } catch (e) {
    console.error("❌ خطأ في حفظ قاعدة البيانات:", e.message);
    return false;
  }
}

function getGroupSettings(db, groupId) {
  if (!db.groups[groupId]) {
    db.groups[groupId] = { ...DEFAULT_GROUP };
    saveDatabase(db);
  }
  return { ...DEFAULT_GROUP, ...db.groups[groupId] };
}

function setGroupSetting(db, groupId, key, value) {
  if (!db.groups[groupId]) db.groups[groupId] = { ...DEFAULT_GROUP };
  db.groups[groupId][key] = value;
  saveDatabase(db);
}

function addToTrustList(db, number, addedBy, note = "") {
  if (db.trustList.find(u => u.number === number)) return false;
  db.trustList.push({ number, addedBy, addedAt: new Date().toISOString(), note });
  saveDatabase(db);
  return true;
}

function removeFromTrustList(db, number) {
  const before = db.trustList.length;
  db.trustList = db.trustList.filter(u => u.number !== number);
  if (db.trustList.length === before) return false;
  saveDatabase(db);
  return true;
}

function isInTrustList(db, number) {
  return db.trustList.some(u => u.number === number);
}

function addToScamList(db, number, addedBy, reason = "") {
  if (db.scamList.find(u => u.number === number)) return false;
  db.scamList.push({ number, addedBy, addedAt: new Date().toISOString(), reason });
  saveDatabase(db);
  return true;
}

function isInScamList(db, number) {
  return db.scamList.some(u => u.number === number);
}

function addBannedWord(db, word) {
  const w = word.toLowerCase().trim();
  if (db.blacklist.includes(w)) return false;
  db.blacklist.push(w);
  saveDatabase(db);
  return true;
}

function containsBannedWord(db, groupSettings, text) {
  const lower = text.toLowerCase();
  const globalHit = db.blacklist.some(w => lower.includes(w));
  const localHit  = (groupSettings.customBlacklist || []).some(w => lower.includes(w));
  return globalHit || localHit;
}

module.exports = {
  loadDatabase, saveDatabase, getGroupSettings, setGroupSetting,
  addToTrustList, removeFromTrustList, isInTrustList,
  addToScamList, isInScamList,
  addBannedWord, containsBannedWord,
};

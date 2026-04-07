/**
 * ╔══════════════════════════════════════════════╗
 * ║       🐉 BROKER DRAGON BOT - index.js        ║
 * ║         بوت الوسيط دراجون - النواة           ║
 * ╚══════════════════════════════════════════════╝
 */

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeInMemoryStore,
  makeCacheableSignalKeyStore,
} = require("@whiskeysockets/baileys");

const { Boom }  = require("@hapi/boom");
const pino      = require("pino");
const fs        = require("fs");
const path      = require("path");

const { loadDatabase, saveDatabase, getGroupSettings } = require("./lib/database");
const { parseMessage } = require("./lib/parser");
const { PREFIX, OWNER_NUMBER, BOT_NAME }               = require("./config");

// ─── Anti-Crash Global Handlers ───────────────────────────────────────────────
process.on("uncaughtException",  (err)    => console.error("🔴 [ANTI-CRASH] uncaughtException:",  err));
process.on("unhandledRejection", (reason) => console.error("🔴 [ANTI-CRASH] unhandledRejection:", reason));

// ─── In-Memory Store ──────────────────────────────────────────────────────────
const store = makeInMemoryStore({
  logger: pino().child({ level: "silent", stream: "store" }),
});

// ─── Anti-Spam Rate Limiter ───────────────────────────────────────────────────
const spamMap    = new Map();
const COOLDOWN   = 2000; // ms

function isSpamming(jid) {
  const now  = Date.now();
  const last = spamMap.get(jid) || 0;
  if (now - last < COOLDOWN) return true;
  spamMap.set(jid, now);
  return false;
}

// ─── Dynamic Command Loader ───────────────────────────────────────────────────
const commands = new Map();

function loadCommands() {
  const categories = ["admin", "trader", "protection", "general"];
  let total = 0;

  for (const cat of categories) {
    const dir = path.join(__dirname, "commands", cat);
    if (!fs.existsSync(dir)) { fs.mkdirSync(dir, { recursive: true }); continue; }

    const files = fs.readdirSync(dir).filter(f => f.endsWith(".js"));
    for (const file of files) {
      try {
        // Clear require cache for hot-reload support
        const filePath = path.join(dir, file);
        delete require.cache[require.resolve(filePath)];
        const cmd = require(filePath);

        if (!cmd.name) continue;
        commands.set(cmd.name, { ...cmd, category: cat });
        if (Array.isArray(cmd.aliases)) {
          cmd.aliases.forEach(alias => commands.set(alias, { ...cmd, category: cat }));
        }
        total++;
      } catch (e) {
        console.error(`❌ فشل تحميل: commands/${cat}/${file} →`, e.message);
      }
    }
  }
  console.log(`✅ تم تحميل ${total} أمر | الفئات: ${categories.join(", ")}`);
}

// ─── Guarantee (Wasat) Deal System ───────────────────────────────────────────
// Structure: Map<dealId, { groupId, buyer, seller, startTime, timers }>
const activeDeals = new Map();
let dealCounter   = 1;

function generateDealId() { return `D${String(dealCounter++).padStart(4, "0")}`; }

async function startGuaranteeDeal(sock, groupId, buyer, seller) {
  const dealId = generateDealId();

  const mention = (jid) => `@${jid.split("@")[0]}`;

  const warn = async (msg) => {
    try { await sock.sendMessage(groupId, { text: msg, mentions: [buyer, seller] }); }
    catch (e) { console.error(`Deal ${dealId} warn error:`, e.message); }
  };

  // ── Timer 1: 10 min ─────────────────────────────────────────────────────────
  const t1 = setTimeout(() => warn(
    `┌──────────────────────────────┐\n` +
    `│  ⚠️  تحذير أول | صفقة ${dealId}  │\n` +
    `└──────────────────────────────┘\n\n` +
    `${mention(buyer)} و ${mention(seller)}\n` +
    `ابدأوا التفاوض.. عندكوا 10 دقايق تانية! ⏳`
  ), 10 * 60 * 1000);

  // ── Timer 2: 20 min ─────────────────────────────────────────────────────────
  const t2 = setTimeout(() => warn(
    `┌────────────────────────────────┐\n` +
    `│  🚨  تحذير أخير | صفقة ${dealId}  │\n` +
    `└────────────────────────────────┘\n\n` +
    `${mention(buyer)} و ${mention(seller)}\n` +
    `ده آخر تحذير.. بعد 10 دقايق هيتم الطرد! 💀`
  ), 20 * 60 * 1000);

  // ── Final: 30 min → kick ─────────────────────────────────────────────────────
  const tF = setTimeout(async () => {
    try {
      await sock.groupParticipantsUpdate(groupId, [buyer, seller], "remove");
      await sock.sendMessage(groupId, {
        text:
          `╔══════════════════════════════╗\n` +
          `║  ❌  تم إلغاء الصفقة ${dealId}  ║\n` +
          `╚══════════════════════════════╝\n\n` +
          `تم طرد الطرفين بسبب عدم التجاوب 🚫\n` +
          `🐉 ${BOT_NAME} لا يتساهل مع المماطلة!`,
      });
    } catch (e) { console.error(`Deal ${dealId} kick error:`, e.message); }
    activeDeals.delete(dealId);
  }, 30 * 60 * 1000);

  activeDeals.set(dealId, { groupId, buyer, seller, startTime: Date.now(), t1, t2, tF });
  return dealId;
}

function closeDeal(dealId) {
  const deal = activeDeals.get(dealId);
  if (!deal) return false;
  clearTimeout(deal.t1);
  clearTimeout(deal.t2);
  clearTimeout(deal.tF);
  activeDeals.delete(dealId);
  return true;
}

// ─── Keep-Alive Heartbeat ─────────────────────────────────────────────────────
function keepAlive() {
  setInterval(() => {
    console.log(`💓 [HEARTBEAT] ${BOT_NAME} — ${new Date().toLocaleString("ar-EG")}`);
  }, 5 * 60 * 1000);
}

// ─── New Member Welcome ───────────────────────────────────────────────────────
async function handleGroupJoin(sock, update) {
  try {
    const { id, participants, action } = update;
    if (action !== "add") return;

    const db       = loadDatabase();
    const settings = getGroupSettings(db, id);
    if (!settings.welcomeEnabled) return;

    for (const jid of participants) {
      await sock.sendMessage(id, {
        text:
          `╔══════════════════════════════════╗\n` +
          `║  🐉  أهلاً بيك في الجروب!        ║\n` +
          `╚══════════════════════════════════╝\n\n` +
          `🎉 @${jid.split("@")[0]} انضم لينا!\n\n` +
          `📌 اقرأ قوانين الجروب الأول\n` +
          `🤝 احنا هنا للوساطة الآمنة\n` +
          `🐉 ${BOT_NAME} في خدمتك!\n\n` +
          `اكتب ${PREFIX}الاوامر عشان تعرف كل حاجة 📋`,
        mentions: [jid],
      });
    }
  } catch (e) {
    console.error("handleGroupJoin error:", e.message);
  }
}

// ─── Admin Check Helpers ──────────────────────────────────────────────────────
async function checkBotAdmin(sock, groupId) {
  const meta   = await sock.groupMetadata(groupId);
  const botJid = sock.user.id.replace(/:.*@/, "@");
  return meta.participants.some(
    p => p.id === botJid && (p.admin === "admin" || p.admin === "superadmin")
  );
}

async function checkSenderAdmin(sock, groupId, senderJid) {
  const meta = await sock.groupMetadata(groupId);
  return meta.participants.some(
    p => p.id === senderJid && (p.admin === "admin" || p.admin === "superadmin")
  );
}

// ─── Main Bot Start ───────────────────────────────────────────────────────────
async function startBot() {
  loadCommands();

  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
  const { version }          = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: "silent" }),
    printQRInTerminal: true,
    auth: {
      creds: state.creds,
      keys:  makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" })),
    },
    browser:                      ["Broker Dragon 🐉", "Chrome", "3.0.0"],
    markOnlineOnConnect:          true,
    generateHighQualityLinkPreview: true,
    syncFullHistory:              false,
  });

  store.bind(sock.ev);

  // ── Connection Updates ────────────────────────────────────────────────────────
  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "close") {
      const code = new Boom(lastDisconnect?.error)?.output?.statusCode;
      const shouldReconnect = code !== DisconnectReason.loggedOut;
      console.log(`🔴 انقطع الاتصال (${code}). ${shouldReconnect ? "إعادة الاتصال..." : "تم تسجيل الخروج."}`);
      if (shouldReconnect) setTimeout(startBot, 3000);
      return;
    }

    if (connection === "open") {
      console.log(`\n✅ ${BOT_NAME} متصل ومستعد! 🐉\n`);
      keepAlive();

      // Owner startup notification
      try {
        await sock.sendMessage(`${OWNER_NUMBER}@s.whatsapp.net`, {
          text:
            `╔══════════════════════════════════════╗\n` +
            `║   🐉  ${BOT_NAME} اشتغل!             ║\n` +
            `╚══════════════════════════════════════╝\n\n` +
            `✅ البوت وقف على رجليه يا باشا!\n` +
            `📅 ${new Date().toLocaleString("ar-EG")}\n` +
            `⚡ الأوامر المحملة: ${commands.size}\n` +
            `🔐 نظام الوساطة: جاهز\n` +
            `🛡️ نظام الحماية: شغال\n` +
            `🚫 مكافحة السبام: فعّالة\n\n` +
            `اكتب ${PREFIX}الاوامر لتشوف كل الأوامر 📋`,
        });
      } catch (e) { console.error("Owner notify error:", e.message); }
    }
  });

  sock.ev.on("creds.update", saveCreds);

  // ── Group Participant Events ──────────────────────────────────────────────────
  sock.ev.on("group-participants.update", (update) => handleGroupJoin(sock, update));

  // ── Messages ──────────────────────────────────────────────────────────────────
  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      try {
        if (!msg.message || msg.key.fromMe) continue;

        const parsed = parseMessage(msg, sock);
        if (!parsed) continue;

        const { sender, groupId, isGroup, isCmd, cmdName, args, fullArgs, body } = parsed;

        // ── Anti-Spam ────────────────────────────────────────────────────────────
        if (isSpamming(sender)) {
          const chatId = isGroup ? groupId : sender;
          await sock.sendMessage(chatId, {
            text:
              `⛔ يا @${sender.split("@")[0]}، استنى ${COOLDOWN / 1000} ثواني بين كل أمر!\n` +
              `متسبمش 🛑`,
            mentions: [sender],
          }).catch(() => {});
          continue;
        }

        if (!isCmd) continue;

        const command = commands.get(cmdName);
        if (!command) continue;

        const db            = loadDatabase();
        const groupSettings = isGroup ? getGroupSettings(db, groupId) : {};

        // ── Bot Admin Check ───────────────────────────────────────────────────────
        if (command.adminOnly && isGroup) {
          const botIsAdmin = await checkBotAdmin(sock, groupId);
          if (!botIsAdmin) {
            await sock.sendMessage(groupId, {
              text: `يا باشا ارفعني مشرف الأول 💠 عشان أقدر أقوم بواجبي!`,
            });
            continue;
          }

          const senderIsAdmin = await checkSenderAdmin(sock, groupId, sender);
          if (!senderIsAdmin) {
            await sock.sendMessage(groupId, {
              text: `🚫 الأمر ده للمشرفين بس يا عم! 👮`,
            });
            continue;
          }
        }

        // ── Execute ───────────────────────────────────────────────────────────────
        await command.execute({
          sock,
          msg,
          sender,
          groupId,
          isGroup,
          args,
          fullArgs,
          body,
          db,
          groupSettings,
          saveDatabase,
          activeDeals,
          startGuaranteeDeal,
          closeDeal,
          commands,
          store,
          checkBotAdmin,
          checkSenderAdmin,
        });

      } catch (err) {
        console.error("❌ خطأ في تنفيذ الأمر:", err);
        try {
          await sock.sendMessage(msg.key.remoteJid, {
            text: `⚠️ حصل خطأ غير متوقع.. جرب تاني بعد شوية! 🔄`,
          });
        } catch (_) {}
      }
    }
  });

  return sock;
}

startBot().catch(console.error);

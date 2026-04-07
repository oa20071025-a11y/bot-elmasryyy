/**
 * ╔══════════════════════════════════════╗
 * ║   📨  Message Parser - lib/parser   ║
 * ╚══════════════════════════════════════╝
 */

const { PREFIX } = require("../config");

function parseMessage(msg, sock) {
  try {
    const isGroup = msg.key.remoteJid.endsWith("@g.us");
    const groupId = isGroup ? msg.key.remoteJid : null;
    const sender  = isGroup
      ? msg.key.participant || msg.key.remoteJid
      : msg.key.remoteJid;

    // Extract text from different message types
    const m = msg.message;
    const body =
      m?.conversation ||
      m?.extendedTextMessage?.text ||
      m?.imageMessage?.caption ||
      m?.videoMessage?.caption ||
      m?.buttonsResponseMessage?.selectedButtonId ||
      m?.listResponseMessage?.singleSelectReply?.selectedRowId ||
      m?.templateButtonReplyMessage?.selectedId ||
      "";

    const isCmd  = body.startsWith(PREFIX);
    const split  = body.slice(PREFIX.length).trim().split(/\s+/);
    const cmdName = isCmd ? split[0].toLowerCase() : "";
    const args    = isCmd ? split.slice(1) : [];
    const fullArgs = isCmd ? split.slice(1).join(" ") : "";

    return { msg, sender, groupId, isGroup, body, isCmd, cmdName, args, fullArgs };
  } catch (e) {
    console.error("parseMessage error:", e.message);
    return null;
  }
}

/**
 * Get the JID of a mentioned/quoted user
 */
function getMentionedJid(msg) {
  const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mentions.length > 0) return mentions[0];

  const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
  if (quoted) return quoted;

  return null;
}

/**
 * Quote-reply helper
 */
function getQuotedJid(msg) {
  return msg.message?.extendedTextMessage?.contextInfo?.participant || null;
}

module.exports = { parseMessage, getMentionedJid, getQuotedJid };

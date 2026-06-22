/**
 * TELEGRAM BOT NOTIFIER
 * Mengirim sinyal GEM (score 85+) ke channel/grup Telegram.
 * Docs: https://core.telegram.org/bots/api#sendmessage
 */

function formatNumber(num) {
  const n = Number(num) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toFixed(0);
}

/**
 * Bangun teks pesan sinyal GEM sesuai format yang diminta.
 * @param {object} token
 * @returns {string}
 */
function buildGemSignalMessage(token) {
  const symbol = token.symbol || "UNKNOWN";
  const mcap = formatNumber(token.market_cap);
  const volume = formatNumber(token.volume_24h);
  const holders = Math.round(Number(token.total_holders) || 0);
  const ageHours = Number(token.age_hours) || 0;
  const dexUrl = token.dex_url || "";

  return [
    `💎 *GEM SIGNAL*`,
    ``,
    `*TOKEN:* ${symbol}`,
    `*MCAP:* $${mcap}`,
    `*Volume:* $${volume}`,
    `*Holders:* ${holders}`,
    `*Age:* ${ageHours.toFixed(1)}h`,
    `*AI Score:* ${token.ai_score}/100`,
    ``,
    `[Lihat di DexScreener](${dexUrl})`,
  ].join("\n");
}

/**
 * Kirim pesan ke Telegram chat/channel.
 * @param {string} text - teks dalam format Markdown
 * @returns {Promise<object>}
 */
async function sendTelegramMessage(text) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn("[telegram] TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID belum diset, skip notifikasi.");
    return { skipped: true };
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "Markdown",
      disable_web_page_preview: false,
    }),
  });

  const data = await res.json();
  if (!data.ok) {
    console.error("[telegram] Gagal kirim pesan:", data);
  }
  return data;
}

/**
 * Kirim sinyal GEM untuk sebuah token.
 * @param {object} token
 */
async function sendGemSignal(token) {
  const message = buildGemSignalMessage(token);
  return sendTelegramMessage(message);
}

module.exports = { sendTelegramMessage, sendGemSignal, buildGemSignalMessage };

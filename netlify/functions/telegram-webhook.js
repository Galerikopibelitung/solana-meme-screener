/**
 * NETLIFY FUNCTION: telegram-webhook
 * Menerima update dari Telegram (saat user kirim command ke bot).
 * Mendukung command sederhana:
 *   /status  -> ringkasan jumlah token per kategori
 *   /top     -> 5 token GEM/Strong Buy dengan skor tertinggi
 *
 * Setup webhook URL Telegram ke endpoint ini (lihat README untuk caranya).
 */

const { getSupabaseAdmin } = require("./_shared/supabaseAdmin");
const { sendTelegramMessage } = require("./_shared/telegram");

async function handleStatusCommand() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from("token_stats").select("*").single();
  if (error) throw error;

  const text = [
    `📊 *SOLANA MEME SCREENER — STATUS*`,
    ``,
    `Total Token: ${data.total_tokens || 0}`,
    `💎 GEM: ${data.total_gem || 0}`,
    `🔵 Strong Buy: ${data.total_strong_buy || 0}`,
    `🟡 Watchlist: ${data.total_watchlist || 0}`,
    `🔴 Avoid: ${data.total_avoid || 0}`,
    ``,
    `Last scan: ${data.last_scan_at || "-"}`,
  ].join("\n");

  return sendTelegramMessage(text);
}

async function handleTopCommand() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tokens")
    .select("symbol, ai_score, status, market_cap, dex_url")
    .in("status", ["GEM", "STRONG_BUY"])
    .order("ai_score", { ascending: false })
    .limit(5);

  if (error) throw error;

  if (!data || data.length === 0) {
    return sendTelegramMessage("Belum ada token GEM / Strong Buy saat ini.");
  }

  const lines = data.map(
    (t, i) =>
      `${i + 1}. *${t.symbol}* — Score ${t.ai_score} (${t.status})\nMCAP: $${Number(t.market_cap).toFixed(0)}\n${t.dex_url}`
  );

  const text = [`🏆 *TOP TOKEN SAAT INI*`, ``, ...lines].join("\n\n");
  return sendTelegramMessage(text);
}

exports.handler = async (event) => {
  const headers = { "Content-Type": "application/json" };

  try {
    if (event.httpMethod !== "POST") {
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    const update = JSON.parse(event.body || "{}");
    const text = update?.message?.text?.trim();

    if (!text) {
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    if (text.startsWith("/status")) {
      await handleStatusCommand();
    } else if (text.startsWith("/top")) {
      await handleTopCommand();
    } else if (text.startsWith("/start")) {
      await sendTelegramMessage(
        "👋 Selamat datang di *Solana Meme Screener Bot*.\n\nCommand tersedia:\n/status — ringkasan token\n/top — top 5 token terbaik saat ini"
      );
    }

    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    console.error("[telegram-webhook] Error:", err);
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }
};

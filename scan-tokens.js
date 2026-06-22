/**
 * NETLIFY FUNCTION: scan-tokens
 * ------------------------------------------------------------------
 * Dijalankan otomatis tiap 5 menit (lihat netlify.toml schedule),
 * dan juga bisa dipanggil manual lewat GET /api/scan-tokens.
 *
 * Alur:
 *  1. Ambil semua pair Solana dari DexScreener
 *  2. Skip token yang ada di BANNED_LIST
 *  3. Filter market cap $3,000 - $300,000
 *  4. Filter liquidity minimal $1,000
 *  5. Filter volume 24h minimal $500
 *  6. Estimasi holder & growth
 *  7. Hitung AI score & status
 *  8. Upsert ke Supabase
 *  9. Kirim sinyal Telegram untuk token GEM baru (score 85+)
 * ------------------------------------------------------------------
 */

const { getSupabaseAdmin } = require("./_shared/supabaseAdmin");
const { isBanned } = require("./_shared/bannedList");
const { fetchSolanaPairs, normalizePair } = require("./_shared/dexscreener");
const { estimateHolders, estimateHolderGrowth } = require("./_shared/holderEstimate");
const {
  calculateAiScore,
  getStatusFromScore,
  getAccumulationStatus,
} = require("./_shared/aiScoring");
const { sendGemSignal } = require("./_shared/telegram");

const FILTERS = {
  MIN_MARKET_CAP: 3000,
  MAX_MARKET_CAP: 300000,
  MIN_LIQUIDITY: 1000,
  MIN_VOLUME_24H: 500,
};

function passesFilters(t) {
  if (t.market_cap < FILTERS.MIN_MARKET_CAP || t.market_cap > FILTERS.MAX_MARKET_CAP) {
    return false;
  }
  if (t.liquidity < FILTERS.MIN_LIQUIDITY) return false;
  if (t.volume_24h < FILTERS.MIN_VOLUME_24H) return false;
  return true;
}

async function runScan() {
  const supabase = getSupabaseAdmin();

  const rawPairs = await fetchSolanaPairs();

  const candidates = [];
  for (const pair of rawPairs) {
    const normalized = normalizePair(pair);
    if (!normalized) continue;

    if (isBanned(normalized.symbol, normalized.name)) continue;
    if (!passesFilters(normalized)) continue;

    const total_holders = estimateHolders(pair);
    const holder_growth_24h = estimateHolderGrowth(pair);

    const tokenDraft = {
      ...normalized,
      total_holders,
      holder_growth_24h,
    };

    const ai_score = calculateAiScore(tokenDraft);
    const status = getStatusFromScore(ai_score);
    const accumulation_status = getAccumulationStatus(tokenDraft);

    candidates.push({
      ...tokenDraft,
      ai_score,
      status,
      accumulation_status,
    });
  }

  // Dedup by address (DexScreener search bisa mengembalikan beberapa pair per token)
  const dedupMap = new Map();
  for (const c of candidates) {
    const existing = dedupMap.get(c.address);
    if (!existing || c.liquidity > existing.liquidity) {
      dedupMap.set(c.address, c);
    }
  }
  const finalTokens = Array.from(dedupMap.values());

  let upserted = 0;
  let gemSignalsSent = 0;

  for (const token of finalTokens) {
    // Cek apakah token sudah ada & sudah pernah dikirim alert GEM
    const { data: existingRows } = await supabase
      .from("tokens")
      .select("address, gem_alert_sent, first_seen")
      .eq("address", token.address)
      .limit(1);

    const existing = existingRows && existingRows[0];
    const alreadyAlerted = existing?.gem_alert_sent === true;
    const firstSeen = existing?.first_seen || new Date().toISOString();

    const upsertPayload = {
      address: token.address,
      symbol: token.symbol,
      name: token.name,
      image_url: token.image_url,
      market_cap: token.market_cap,
      liquidity: token.liquidity,
      volume_24h: token.volume_24h,
      volume_1h: token.volume_1h,
      price: token.price,
      price_change_24h: token.price_change_24h,
      total_holders: token.total_holders,
      holder_growth_24h: token.holder_growth_24h,
      age_hours: token.age_hours,
      dex_url: token.dex_url,
      pair_address: token.pair_address,
      ai_score: token.ai_score,
      status: token.status,
      accumulation_status: token.accumulation_status,
      first_seen: firstSeen,
    };

    const { error } = await supabase
      .from("tokens")
      .upsert(upsertPayload, { onConflict: "address" });

    if (error) {
      console.error(`[scan-tokens] Gagal upsert ${token.symbol}:`, error.message);
      continue;
    }
    upserted += 1;

    // Kirim sinyal Telegram hanya sekali per token saat pertama kali jadi GEM
    if (token.status === "GEM" && !alreadyAlerted) {
      try {
        await sendGemSignal(token);
        gemSignalsSent += 1;

        await supabase
          .from("tokens")
          .update({ gem_alert_sent: true })
          .eq("address", token.address);

        await supabase.from("signal_logs").insert({
          token_address: token.address,
          symbol: token.symbol,
          ai_score: token.ai_score,
          status: token.status,
          message: "GEM signal sent to Telegram",
        });
      } catch (err) {
        console.error(`[scan-tokens] Gagal kirim sinyal Telegram untuk ${token.symbol}:`, err.message);
      }
    }
  }

  return {
    scanned_pairs: rawPairs.length,
    candidates_after_filter: finalTokens.length,
    upserted,
    gem_signals_sent: gemSignalsSent,
    timestamp: new Date().toISOString(),
  };
}

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  try {
    const result = await runScan();
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, ...result }),
    };
  } catch (err) {
    console.error("[scan-tokens] Error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};

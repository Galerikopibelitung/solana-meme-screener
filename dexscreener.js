/**
 * DEXSCREENER API CLIENT
 * Mengambil data pair token dari DexScreener, filter khusus chain Solana.
 * Docs: https://docs.dexscreener.com/api/reference
 */

const DEXSCREENER_SEARCH_URL = "https://api.dexscreener.com/latest/dex/search?q=SOL";

/**
 * Fetch dengan timeout sederhana (DexScreener kadang lambat).
 */
async function fetchWithTimeout(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      throw new Error(`DexScreener responded with status ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Ambil seluruh pasangan token dari DexScreener, hanya yang chainId === "solana".
 * @returns {Promise<Array>}
 */
async function fetchSolanaPairs() {
  const data = await fetchWithTimeout(DEXSCREENER_SEARCH_URL);
  const pairs = Array.isArray(data?.pairs) ? data.pairs : [];
  return pairs.filter((p) => p.chainId === "solana");
}

/**
 * Hitung umur token (jam) dari pairCreatedAt (epoch ms).
 */
function calcAgeHours(pairCreatedAt) {
  if (!pairCreatedAt) return 9999;
  const diffMs = Date.now() - pairCreatedAt;
  return Math.max(0, diffMs / (1000 * 60 * 60));
}

/**
 * Normalisasi 1 objek pair DexScreener menjadi bentuk yang dipakai aplikasi kita.
 * @param {object} pair
 * @returns {object|null}
 */
function normalizePair(pair) {
  try {
    const base = pair.baseToken || {};
    const address = base.address;
    const symbol = base.symbol || "UNKNOWN";
    const name = base.name || symbol;

    if (!address) return null;

    const marketCap = Number(pair.marketCap ?? pair.fdv ?? 0);
    const liquidity = Number(pair.liquidity?.usd ?? 0);
    const volume24h = Number(pair.volume?.h24 ?? 0);
    const volume1h = Number(pair.volume?.h1 ?? 0);
    const price = Number(pair.priceUsd ?? 0);
    const priceChange24h = Number(pair.priceChange?.h24 ?? 0);
    const ageHours = calcAgeHours(pair.pairCreatedAt);
    const imageUrl = pair.info?.imageUrl || null;
    const dexUrl = pair.url || `https://dexscreener.com/solana/${pair.pairAddress || address}`;

    return {
      address,
      symbol,
      name,
      image_url: imageUrl,
      market_cap: marketCap,
      liquidity,
      volume_24h: volume24h,
      volume_1h: volume1h,
      price,
      price_change_24h: priceChange24h,
      age_hours: ageHours,
      dex_url: dexUrl,
      pair_address: pair.pairAddress || null,
    };
  } catch (err) {
    return null;
  }
}

module.exports = {
  fetchSolanaPairs,
  normalizePair,
  calcAgeHours,
};

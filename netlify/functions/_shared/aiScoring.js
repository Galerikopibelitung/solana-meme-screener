/**
 * AI SCORING ENGINE
 * Menghasilkan skor 0-100 berdasarkan bobot berikut:
 *  - Volume 24h            25%
 *  - Liquidity             20%
 *  - Market Cap sweet spot 15%   ($5K - $100K dianggap ideal)
 *  - Fresh token < 24 jam  15%
 *  - Holder count > 100    10%
 *  - Holder growth > 5%    10%
 *  - Price trend positif    5%
 */

const WEIGHTS = {
  volume: 25,
  liquidity: 20,
  marketCapSweetSpot: 15,
  freshToken: 15,
  holderCount: 10,
  holderGrowth: 10,
  priceTrend: 5,
};

/**
 * Skala nilai linear dari [min, max] menjadi [0, 1], di-clamp.
 */
function scale(value, min, max) {
  if (value <= min) return 0;
  if (value >= max) return 1;
  return (value - min) / (max - min);
}

function scoreVolume(volume24h) {
  // $500 -> 0 ... $50,000+ -> skor penuh
  return scale(volume24h, 500, 50000) * WEIGHTS.volume;
}

function scoreLiquidity(liquidity) {
  // $1,000 -> 0 ... $80,000+ -> skor penuh
  return scale(liquidity, 1000, 80000) * WEIGHTS.liquidity;
}

function scoreMarketCapSweetSpot(marketCap) {
  // Sweet spot $5K - $100K mendapat skor penuh.
  // Di luar rentang $3K-$300K (sudah difilter sebelumnya) skor menurun bertahap.
  if (marketCap >= 5000 && marketCap <= 100000) {
    return WEIGHTS.marketCapSweetSpot;
  }
  if (marketCap < 5000) {
    // antara 3K - 5K, naik bertahap
    return scale(marketCap, 3000, 5000) * WEIGHTS.marketCapSweetSpot;
  }
  // antara 100K - 300K, turun bertahap
  const factor = 1 - scale(marketCap, 100000, 300000);
  return factor * WEIGHTS.marketCapSweetSpot;
}

function scoreFreshToken(ageHours) {
  // < 24 jam = skor penuh, makin tua makin turun sampai 72 jam
  if (ageHours <= 24) return WEIGHTS.freshToken;
  if (ageHours >= 72) return 0;
  const factor = 1 - scale(ageHours, 24, 72);
  return factor * WEIGHTS.freshToken;
}

function scoreHolderCount(totalHolders) {
  // > 100 holder = skor penuh, di bawahnya naik bertahap dari 10 holder
  if (totalHolders >= 100) return WEIGHTS.holderCount;
  return scale(totalHolders, 10, 100) * WEIGHTS.holderCount;
}

function scoreHolderGrowth(holderGrowth24h) {
  // > 5% growth = skor penuh, naik bertahap dari 0%
  if (holderGrowth24h >= 5) return WEIGHTS.holderGrowth;
  if (holderGrowth24h <= 0) return 0;
  return scale(holderGrowth24h, 0, 5) * WEIGHTS.holderGrowth;
}

function scorePriceTrend(priceChange24h) {
  // Trend positif = skor penuh dari 0% s.d. 50%+
  if (priceChange24h <= 0) return 0;
  return scale(priceChange24h, 0, 50) * WEIGHTS.priceTrend;
}

/**
 * Hitung total AI score (0-100, integer) dari data token.
 * @param {object} token
 * @returns {number}
 */
function calculateAiScore(token) {
  const volume24h = Number(token.volume_24h) || 0;
  const liquidity = Number(token.liquidity) || 0;
  const marketCap = Number(token.market_cap) || 0;
  const ageHours = Number(token.age_hours) || 9999;
  const totalHolders = Number(token.total_holders) || 0;
  const holderGrowth24h = Number(token.holder_growth_24h) || 0;
  const priceChange24h = Number(token.price_change_24h) || 0;

  const total =
    scoreVolume(volume24h) +
    scoreLiquidity(liquidity) +
    scoreMarketCapSweetSpot(marketCap) +
    scoreFreshToken(ageHours) +
    scoreHolderCount(totalHolders) +
    scoreHolderGrowth(holderGrowth24h) +
    scorePriceTrend(priceChange24h);

  return Math.max(0, Math.min(100, Math.round(total)));
}

/**
 * Tentukan status kategori berdasarkan AI score.
 * 85-100 = GEM | 70-84 = STRONG_BUY | 55-69 = WATCHLIST | 0-54 = AVOID
 */
function getStatusFromScore(score) {
  if (score >= 85) return "GEM";
  if (score >= 70) return "STRONG_BUY";
  if (score >= 55) return "WATCHLIST";
  return "AVOID";
}

/**
 * Tentukan status akumulasi sederhana berdasarkan holder growth & volume 1h vs 24h.
 */
function getAccumulationStatus(token) {
  const holderGrowth = Number(token.holder_growth_24h) || 0;
  const vol1h = Number(token.volume_1h) || 0;
  const vol24h = Number(token.volume_24h) || 0;
  const avgHourlyVol = vol24h / 24;

  if (holderGrowth > 5 && vol1h > avgHourlyVol * 1.5) return "ACCUMULATING";
  if (holderGrowth < 0 && vol1h < avgHourlyVol * 0.5) return "DISTRIBUTING";
  return "NEUTRAL";
}

module.exports = {
  calculateAiScore,
  getStatusFromScore,
  getAccumulationStatus,
  WEIGHTS,
};

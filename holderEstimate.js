/**
 * ESTIMASI HOLDER
 * ------------------------------------------------------------------
 * PENTING: DexScreener API TIDAK menyediakan data jumlah holder secara
 * langsung. Untuk mendapatkan holder count yang akurat & real-time,
 * idealnya dipakai Solana RPC (getProgramAccounts / getTokenLargestAccounts)
 * atau layanan pihak ketiga seperti Helius / Birdeye / SolanaFM API.
 *
 * Sebagai solusi sementara yang tetap membuat sistem berjalan,
 * modul ini mengestimasi jumlah holder dari jumlah transaksi unik
 * (buys + sells) pada window 24 jam yang disediakan DexScreener
 * (pair.txns.h24). Ini HANYA estimasi kasar, bukan angka holder asli.
 *
 * REKOMENDASI UPGRADE (lihat README):
 * Ganti fungsi `estimateHolders` di bawah dengan pemanggilan ke
 * Helius API (https://docs.helius.dev) endpoint getTokenAccounts,
 * atau Birdeye API endpoint /defi/token_holder, untuk data akurat.
 * ------------------------------------------------------------------
 */

/**
 * Estimasi jumlah holder dari data transaksi DexScreener.
 * @param {object} pair - raw pair object dari DexScreener
 * @returns {number}
 */
function estimateHolders(pair) {
  const txns24h = pair?.txns?.h24;
  const buys = Number(txns24h?.buys ?? 0);
  const sells = Number(txns24h?.sells ?? 0);
  const totalTxns = buys + sells;

  // Estimasi kasar: asumsikan ~40% dari transaksi adalah wallet unik baru/aktif
  const estimated = Math.round(totalTxns * 0.4);

  // Minimum 1 supaya tidak 0 mutlak (token pasti punya minimal deployer)
  return Math.max(1, estimated);
}

/**
 * Estimasi holder growth 24h (%) dengan membandingkan rasio buys vs sells.
 * Growth positif jika buys > sells (indikasi wallet baru masuk).
 * @param {object} pair
 * @returns {number} persentase, bisa negatif
 */
function estimateHolderGrowth(pair) {
  const txns24h = pair?.txns?.h24;
  const buys = Number(txns24h?.buys ?? 0);
  const sells = Number(txns24h?.sells ?? 0);
  const total = buys + sells;

  if (total === 0) return 0;

  // Selisih buys-sells sebagai proxy growth, dinormalisasi ke skala persen wajar
  const netRatio = (buys - sells) / total; // -1 .. 1
  const growthPercent = netRatio * 15; // skala ke kira-kira -15% .. +15%

  return Math.round(growthPercent * 100) / 100;
}

module.exports = { estimateHolders, estimateHolderGrowth };

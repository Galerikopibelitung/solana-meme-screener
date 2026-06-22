/**
 * Format angka besar menjadi notasi pendek: 1.2K, 3.4M, dst.
 */
export function formatCompactNumber(num) {
  const n = Number(num) || 0;
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toFixed(0);
}

/**
 * Format nilai USD dengan simbol $.
 */
export function formatUsd(num) {
  return `$${formatCompactNumber(num)}`;
}

/**
 * Format harga token kecil (bisa sangat banyak desimal).
 */
export function formatPrice(price) {
  const n = Number(price) || 0;
  if (n === 0) return "$0.00";
  if (n < 0.00001) return `$${n.toExponential(2)}`;
  if (n < 1) return `$${n.toFixed(8).replace(/0+$/, "")}`;
  return `$${n.toFixed(4)}`;
}

/**
 * Format umur token dalam jam menjadi "Xh" atau "Xd Yh".
 */
export function formatAge(ageHours) {
  const h = Number(ageHours) || 0;
  if (h < 1) return `${Math.round(h * 60)}m`;
  if (h < 24) return `${h.toFixed(1)}h`;
  const days = Math.floor(h / 24);
  const remHours = Math.round(h % 24);
  return `${days}d ${remHours}h`;
}

/**
 * Persingkat address: ABCD...WXYZ
 */
export function shortenAddress(address, chars = 4) {
  if (!address) return "";
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

/**
 * Format persentase dengan tanda + / -
 */
export function formatPercent(value) {
  const n = Number(value) || 0;
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

/**
 * Konfigurasi visual per status kategori token.
 */
export const STATUS_CONFIG = {
  GEM: {
    label: "GEM",
    badgeClass: "bg-gem-dim text-gem border border-gem/30",
    dotClass: "bg-gem",
    textClass: "text-gem",
  },
  STRONG_BUY: {
    label: "STRONG BUY",
    badgeClass: "bg-strong-dim text-strong border border-strong/30",
    dotClass: "bg-strong",
    textClass: "text-strong",
  },
  WATCHLIST: {
    label: "WATCHLIST",
    badgeClass: "bg-watch-dim text-watch border border-watch/30",
    dotClass: "bg-watch",
    textClass: "text-watch",
  },
  AVOID: {
    label: "AVOID",
    badgeClass: "bg-avoid-dim text-avoid border border-avoid/30",
    dotClass: "bg-avoid",
    textClass: "text-avoid",
  },
};

/**
 * BANNED LIST
 * Token-token besar / bukan meme coin baru yang harus di-skip dari hasil scan.
 * Pencocokan dilakukan case-insensitive terhadap symbol DAN name.
 */
const BANNED_LIST = [
  "SOL",
  "Solana",
  "Wrapped SOL",
  "Wrapped Solana",
  "USDC",
  "USDT",
  "Tether",
  "Ethereum",
  "Bitcoin",
  "BTC",
  "ETH",
  "WETH",
  "WBTC",
  "BONK",
  "JITO",
  "JUP",
  "PYTH",
  "RAY",
  "SRM",
  "Serum",
  "Chainlink",
  "LINK",
  "Uniswap",
  "UNI",
  "AAVE",
  "Matic",
  "RENDER",
  "HNT",
  "Helium",
  "GMT",
  "STEPN",
].map((s) => s.toLowerCase());

/**
 * Cek apakah token harus di-skip berdasarkan symbol atau name.
 * @param {string} symbol
 * @param {string} name
 * @returns {boolean}
 */
function isBanned(symbol = "", name = "") {
  const sym = String(symbol).trim().toLowerCase();
  const nm = String(name).trim().toLowerCase();
  return BANNED_LIST.includes(sym) || BANNED_LIST.includes(nm);
}

module.exports = { BANNED_LIST, isBanned };

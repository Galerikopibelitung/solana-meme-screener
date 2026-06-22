"use client";

import StatusBadge from "./StatusBadge";
import ScoreRing from "./ScoreRing";
import CopyButton from "./CopyButton";
import { IconExternalLink, IconArrowUp, IconArrowDown, IconCoin } from "./Icons";
import {
  formatUsd,
  formatAge,
  formatPercent,
} from "../lib/format";

function TokenIcon({ imageUrl, symbol }) {
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={symbol}
        className="h-7 w-7 rounded-full border border-base-border object-cover"
        onError={(e) => {
          e.target.style.display = "none";
          e.target.nextSibling.style.display = "flex";
        }}
      />
    );
  }
  return null;
}

function FallbackIcon({ symbol, hidden }) {
  return (
    <div
      className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-indigo text-[10px] font-bold text-white"
      style={{ display: hidden ? "none" : "flex" }}
    >
      {symbol?.slice(0, 2)?.toUpperCase() || <IconCoin width={14} height={14} />}
    </div>
  );
}

function PriceChange({ value }) {
  const n = Number(value) || 0;
  const isPositive = n >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-semibold tabular ${
        isPositive ? "text-gem" : "text-avoid"
      }`}
    >
      {isPositive ? <IconArrowUp /> : <IconArrowDown />}
      {formatPercent(n)}
    </span>
  );
}

function HolderGrowth({ value }) {
  const n = Number(value) || 0;
  if (n === 0) return <span className="text-slate-500">0%</span>;
  const isPositive = n > 0;
  return (
    <span className={`tabular font-medium ${isPositive ? "text-gem" : "text-avoid"}`}>
      {formatPercent(n)}
    </span>
  );
}

export default function TokenTable({ tokens, loading }) {
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-base-border bg-base-panel">
        <div className="flex items-center gap-3 text-slate-500">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent-indigo border-t-transparent" />
          <span className="text-sm">Memuat data token...</span>
        </div>
      </div>
    );
  }

  if (!tokens || tokens.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl border border-base-border bg-base-panel text-center">
        <p className="text-sm font-medium text-slate-400">Belum ada token yang cocok.</p>
        <p className="text-xs text-slate-600">
          Scanner berjalan tiap 5 menit — coba lagi sebentar atau ubah filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-base-border bg-base-panel shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-base-border bg-base-panel2 text-[11px] uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3 text-left font-semibold">#</th>
              <th className="px-4 py-3 text-left font-semibold">Token</th>
              <th className="px-4 py-3 text-right font-semibold">MCAP</th>
              <th className="px-4 py-3 text-right font-semibold">Liquidity</th>
              <th className="px-4 py-3 text-right font-semibold">Vol 24h</th>
              <th className="px-4 py-3 text-right font-semibold">24h %</th>
              <th className="px-4 py-3 text-right font-semibold">Age</th>
              <th className="px-4 py-3 text-right font-semibold">Holders</th>
              <th className="px-4 py-3 text-right font-semibold">Growth 24h</th>
              <th className="px-4 py-3 text-center font-semibold">Status</th>
              <th className="px-4 py-3 text-center font-semibold">AI Score</th>
              <th className="px-4 py-3 text-left font-semibold">CA</th>
              <th className="px-4 py-3 text-center font-semibold">Chart</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-base-border">
            {tokens.map((token, idx) => (
              <tr
                key={token.address}
                className="group animate-fade-in transition-colors duration-150 hover:bg-base-panel2"
              >
                <td className="px-4 py-3 text-left font-mono text-xs text-slate-500">
                  {idx + 1}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <TokenIcon imageUrl={token.image_url} symbol={token.symbol} />
                      <FallbackIcon symbol={token.symbol} hidden={!!token.image_url} />
                    </div>
                    <div className="leading-tight">
                      <p className="font-bold text-white">{token.symbol}</p>
                      <p className="max-w-[140px] truncate text-[11px] text-slate-500">
                        {token.name}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3 text-right font-mono tabular text-slate-200">
                  {formatUsd(token.market_cap)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular text-slate-200">
                  {formatUsd(token.liquidity)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular text-slate-200">
                  {formatUsd(token.volume_24h)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs">
                  <PriceChange value={token.price_change_24h} />
                </td>
                <td className="px-4 py-3 text-right font-mono tabular text-xs text-slate-400">
                  {formatAge(token.age_hours)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular text-slate-300">
                  {Math.round(token.total_holders || 0)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs">
                  <HolderGrowth value={token.holder_growth_24h} />
                </td>

                <td className="px-4 py-3 text-center">
                  <StatusBadge status={token.status} />
                </td>

                <td className="px-4 py-3">
                  <div className="flex justify-center">
                    <ScoreRing score={token.ai_score} status={token.status} />
                  </div>
                </td>

                <td className="px-4 py-3">
                  <CopyButton address={token.address} />
                </td>

                <td className="px-4 py-3 text-center">
                  <a
                    href={token.dex_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-md border border-base-border p-1.5 text-slate-400 transition-colors hover:border-accent-indigo/50 hover:text-accent-indigo"
                    title="Lihat di DexScreener"
                  >
                    <IconExternalLink />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

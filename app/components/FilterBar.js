"use client";

import { IconSearch } from "./Icons";

const FILTERS = [
  { key: "ALL", label: "All", activeClass: "bg-gradient-indigo text-white" },
  { key: "GEM", label: "Gem", activeClass: "bg-gradient-gem text-white" },
  { key: "STRONG_BUY", label: "Strong Buy", activeClass: "bg-gradient-strong text-white" },
  { key: "WATCHLIST", label: "Watchlist", activeClass: "bg-gradient-watch text-white" },
  { key: "AVOID", label: "Avoid", activeClass: "bg-avoid text-white" },
];

export default function FilterBar({ activeFilter, onFilterChange, search, onSearchChange }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => onFilterChange(f.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                isActive
                  ? `${f.activeClass} shadow-glow`
                  : "border border-base-border bg-base-panel text-slate-400 hover:text-slate-200"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="relative w-full sm:w-64">
        <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari symbol token..."
          className="w-full rounded-lg border border-base-border bg-base-panel py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 outline-none transition-colors focus:border-accent-indigo/50"
        />
      </div>
    </div>
  );
}

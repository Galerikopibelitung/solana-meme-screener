"use client";

import { STATUS_CONFIG } from "../lib/format";

const COLOR_HEX = {
  GEM: "#22C55E",
  STRONG_BUY: "#3B82F6",
  WATCHLIST: "#EAB308",
  AVOID: "#EF4444",
};

export default function ScoreRing({ score, status }) {
  const color = COLOR_HEX[status] || COLOR_HEX.AVOID;
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="relative flex h-10 w-10 items-center justify-center">
      <svg width="40" height="40" viewBox="0 0 40 40" className="-rotate-90">
        <circle cx="20" cy="20" r={radius} fill="none" stroke="#1F2230" strokeWidth="3.5" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <span className="absolute text-[11px] font-bold tabular text-white">{score}</span>
    </div>
  );
}

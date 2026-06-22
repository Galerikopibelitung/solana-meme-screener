"use client";

function ChartLogo() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="8" fill="url(#navGradient)" />
      <path
        d="M8 21L12.5 15L16 18L24 9"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 9H24V14"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="navGradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#A855F7" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function Navbar({ lastScanAt, isLive }) {
  return (
    <header className="sticky top-0 z-40 border-b border-base-border bg-base-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <ChartLogo />
          <div className="leading-tight">
            <h1 className="text-[15px] font-bold tracking-tight text-white sm:text-base">
              SOLANA MEME{" "}
              <span className="bg-gradient-indigo bg-clip-text text-transparent">
                SCREENER
              </span>
            </h1>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Real-time token intelligence terminal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Last scan</p>
            <p className="text-xs font-medium text-slate-300 tabular">
              {lastScanAt ? new Date(lastScanAt).toLocaleTimeString("id-ID") : "—"}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-base-border bg-base-panel px-3 py-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isLive ? "bg-gem animate-pulse-dot" : "bg-slate-600"
              }`}
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              {isLive ? "LIVE" : "OFFLINE"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

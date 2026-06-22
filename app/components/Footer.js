"use client";

export default function Footer({ isLive }) {
  return (
    <footer className="mt-10 border-t border-base-border py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-[11px] text-slate-500 sm:flex-row sm:px-6">
        <p>
          Solana Meme Screener{" "}
          <span className="font-mono text-slate-600">v1.0.0</span>
        </p>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-gem" : "bg-slate-600"}`}
            />
            Engine {isLive ? "Active" : "Idle"}
          </span>
          <span>Data: DexScreener API</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

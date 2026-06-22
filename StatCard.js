"use client";

const GRADIENTS = {
  indigo: "bg-gradient-indigo",
  gem: "bg-gradient-gem",
  strong: "bg-gradient-strong",
  watch: "bg-gradient-watch",
};

export default function StatCard({ label, value, gradient = "indigo", icon, sublabel }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-base-border bg-base-panel p-5 shadow-card transition-transform duration-200 hover:-translate-y-0.5">
      {/* Aksen gradient di pojok */}
      <div
        className={`absolute -right-6 -top-6 h-24 w-24 rounded-full ${GRADIENTS[gradient]} opacity-20 blur-2xl transition-opacity duration-200 group-hover:opacity-30`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular text-white">{value}</p>
          {sublabel && (
            <p className="mt-1 text-[11px] font-medium text-slate-500">{sublabel}</p>
          )}
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${GRADIENTS[gradient]} shadow-glow`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

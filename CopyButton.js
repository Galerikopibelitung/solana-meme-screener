"use client";

import { useState } from "react";
import { IconCopy, IconCheck } from "./Icons";
import { shortenAddress } from "../lib/format";

export default function CopyButton({ address }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(e) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Gagal copy address:", err);
    }
  }

  return (
    <button
      onClick={handleCopy}
      title={address}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] transition-colors duration-150 ${
        copied
          ? "border-gem/40 bg-gem-dim text-gem"
          : "border-base-border bg-base-panel2 text-slate-400 hover:border-accent-indigo/40 hover:text-slate-200"
      }`}
    >
      {copied ? <IconCheck /> : <IconCopy />}
      {copied ? "Copied" : shortenAddress(address)}
    </button>
  );
}

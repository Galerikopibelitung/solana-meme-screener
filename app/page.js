"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Navbar from "./components/Navbar";
import StatCard from "./components/StatCard";
import FilterBar from "./components/FilterBar";
import TokenTable from "./components/TokenTable";
import Footer from "./components/Footer";
import { IconLayers, IconGem, IconTrendingUp, IconEye } from "./components/Icons";

const REFRESH_INTERVAL_MS = 30000; // 30 detik

export default function DashboardPage() {
  const [tokens, setTokens] = useState([]);
  const [stats, setStats] = useState({
    total_tokens: 0,
    total_gem: 0,
    total_strong_buy: 0,
    total_watchlist: 0,
    last_scan_at: null,
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [isLive, setIsLive] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [tokensRes, statsRes] = await Promise.all([
        fetch("/api/get-tokens"),
        fetch("/api/stats"),
      ]);

      const tokensJson = await tokensRes.json();
      const statsJson = await statsRes.json();

      if (tokensJson.success) {
        setTokens(tokensJson.tokens || []);
        setIsLive(true);
      } else {
        setIsLive(false);
      }

      if (statsJson.success) {
        setStats(statsJson.stats);
      }
    } catch (err) {
      console.error("Gagal fetch data dashboard:", err);
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  const filteredTokens = useMemo(() => {
    let result = tokens;

    if (filter !== "ALL") {
      result = result.filter((t) => t.status === filter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (t) =>
          t.symbol?.toLowerCase().includes(q) || t.name?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [tokens, filter, search]);

  return (
    <div className="terminal-grid-bg min-h-screen">
      <Navbar lastScanAt={stats.last_scan_at} isLive={isLive} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Total Token"
            value={stats.total_tokens}
            gradient="indigo"
            icon={<IconLayers />}
            sublabel="Hasil scan terkini"
          />
          <StatCard
            label="Gem"
            value={stats.total_gem}
            gradient="gem"
            icon={<IconGem />}
            sublabel="Score 85-100"
          />
          <StatCard
            label="Strong Buy"
            value={stats.total_strong_buy}
            gradient="strong"
            icon={<IconTrendingUp />}
            sublabel="Score 70-84"
          />
          <StatCard
            label="Watchlist"
            value={stats.total_watchlist}
            gradient="watch"
            icon={<IconEye />}
            sublabel="Score 55-69"
          />
        </div>

        {/* Filter & Search */}
        <div className="mt-6">
          <FilterBar
            activeFilter={filter}
            onFilterChange={setFilter}
            search={search}
            onSearchChange={setSearch}
          />
        </div>

        {/* Table */}
        <div className="mt-4">
          <TokenTable tokens={filteredTokens} loading={loading} />
        </div>

        {/* Info bar */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
          <span>
            Menampilkan {filteredTokens.length} dari {tokens.length} token
          </span>
          <span>Auto-refresh tiap 30 detik · Auto-scan tiap 5 menit</span>
        </div>
      </main>

      <Footer isLive={isLive} />
    </div>
  );
}

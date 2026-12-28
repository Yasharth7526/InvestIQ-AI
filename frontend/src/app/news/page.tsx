"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowUpRight,
    Newspaper,
    Sparkles,
    TrendingDown,
    TrendingUp,
} from "lucide-react";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { getPortfolio } from "@/services/portfolio";
import { getWatchlist } from "@/services/watchlist";
import { Holding, WatchlistItem } from "@/types/dashboard";

export default function NewsPage() {
    const { isAuthenticated } = useAuth();

    const [holdings, setHoldings] = useState<Holding[]>([]);
    const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let cancelled = false;

        async function loadTrackedInstruments() {
            const [portfolioRes, watchlistRes] = await Promise.allSettled([
                getPortfolio(),
                getWatchlist(),
            ]);

            if (!cancelled) {
                if (portfolioRes.status === "fulfilled") {
                    setHoldings(portfolioRes.value.holdings);
                }
                if (watchlistRes.status === "fulfilled") {
                    setWatchlist(watchlistRes.value);
                }
                setLoading(false);
            }
        }

        loadTrackedInstruments();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    const trackedSymbols = useMemo(() => {
        const seen = new Set<string>();
        const combined: {
            symbol: string;
            exchange: string;
            price: number;
            dayPct: number;
            source: string;
        }[] = [];

        for (const h of holdings) {
            if (!seen.has(h.symbol)) {
                seen.add(h.symbol);
                combined.push({
                    symbol: h.symbol,
                    exchange: h.exchange,
                    price: h.current_price,
                    dayPct: h.day_change_percentage,
                    source: "Holding",
                });
            }
        }

        for (const w of watchlist) {
            if (!seen.has(w.symbol)) {
                seen.add(w.symbol);
                combined.push({
                    symbol: w.symbol,
                    exchange: w.exchange,
                    price: w.current_price,
                    dayPct: w.day_change_percentage,
                    source: "Watchlist",
                });
            }
        }

        return combined;
    }, [holdings, watchlist]);

    return (
        <AppLayout>
            {/* ================= HEADER ================= */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-cyan-500/15 p-3">
                        <Newspaper className="h-6 w-6 text-cyan-400" />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold sm:text-4xl">
                            Market News &amp; IPO Hub
                        </h1>
                        <p className="mt-1 text-slate-400">
                            Research your tracked holdings &amp; watchlist while
                            preparing for live news &amp; IPO agent feeds.
                        </p>
                    </div>
                </div>
            </div>

            {/* ================= AGENT FEED STATUS ================= */}

            <div className="rounded-3xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 p-6 sm:p-7">
                <div className="flex items-start gap-4">
                    <div className="rounded-2xl bg-cyan-500/15 p-3">
                        <Sparkles className="h-6 w-6 text-cyan-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">
                            Live News &amp; IPO Intelligence Feed
                        </h2>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
                            No backend news or IPO endpoint is currently
                            configured yet, so no synthetic headlines or mock
                            GMP figures are shown here. Once your News &amp; IPO
                            research agents are integrated on the backend, this
                            hub will stream real-time market catalysts and IPO
                            filings directly tied to your portfolio.
                        </p>
                    </div>
                </div>
            </div>

            {/* ================= TRACKED INSTRUMENTS ================= */}

            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                <h2 className="text-2xl font-bold">
                    Your Tracked Instruments
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                    Open fundamental research and price history for any symbol
                    in your portfolio or watchlist.
                </p>

                {loading ? (
                    <div className="mt-6 flex min-h-[180px] items-center justify-center rounded-2xl bg-slate-800/40 text-sm text-slate-400">
                        Loading your tracked symbols...
                    </div>
                ) : trackedSymbols.length === 0 ? (
                    <div className="mt-6 flex min-h-[180px] flex-col items-center justify-center rounded-2xl bg-slate-800/40 p-6 text-center">
                        <p className="text-slate-300">
                            No holdings or watchlist instruments tracked yet.
                        </p>
                        <Link
                            href="/market"
                            className="mt-4 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                        >
                            Explore Market Search
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {trackedSymbols.map((item) => {
                            const isPositive = item.dayPct >= 0;

                            return (
                                <Link
                                    key={item.symbol}
                                    href={`/market/${encodeURIComponent(item.symbol)}`}
                                    className="group rounded-2xl border border-white/10 bg-slate-800/60 p-5 transition hover:-translate-y-1 hover:border-cyan-400/40"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <span className="inline-flex items-center gap-1 text-lg font-bold text-white group-hover:text-cyan-400">
                                                {item.symbol}
                                                <ArrowUpRight className="h-4 w-4 opacity-60 group-hover:opacity-100" />
                                            </span>
                                            <p className="text-xs text-slate-400">
                                                {item.exchange} • {item.source}
                                            </p>
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold ${
                                                isPositive
                                                    ? "bg-emerald-500/15 text-emerald-400"
                                                    : "bg-red-500/15 text-red-400"
                                            }`}
                                        >
                                            {isPositive ? (
                                                <TrendingUp className="h-3.5 w-3.5" />
                                            ) : (
                                                <TrendingDown className="h-3.5 w-3.5" />
                                            )}
                                            {isPositive ? "+" : ""}
                                            {item.dayPct.toFixed(2)}%
                                        </span>
                                    </div>

                                    <p className="mt-4 text-xl font-bold">
                                        ₹
                                        {item.price.toLocaleString("en-IN", {
                                            maximumFractionDigits: 2,
                                        })}
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

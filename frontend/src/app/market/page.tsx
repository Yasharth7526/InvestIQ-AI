"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowUpRight,
    ChartCandlestick,
    RefreshCw,
    Search,
    TrendingDown,
    TrendingUp,
} from "lucide-react";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { getCompanyPrice, searchCompanies } from "@/services/companies";
import { CompanySearchItem, LivePriceResponse } from "@/types/company";

const FEATURED_SYMBOLS = [
    "RELIANCE",
    "TCS",
    "HDFCBANK",
    "INFY",
    "ICICIBANK",
    "TATATECH",
];

export default function MarketPage() {
    const router = useRouter();
    const { isAuthenticated } = useAuth();

    const [query, setQuery] = useState("");
    const [searchResults, setSearchResults] = useState<CompanySearchItem[]>([]);
    const [searching, setSearching] = useState(false);

    const [quotes, setQuotes] = useState<LivePriceResponse[]>([]);
    const [quotesLoading, setQuotesLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [quickSymbol, setQuickSymbol] = useState("");

    const loadFeaturedQuotes = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        }

        try {
            const settled = await Promise.allSettled(
                FEATURED_SYMBOLS.map((sym) => getCompanyPrice(sym))
            );
            const loaded = settled
                .filter(
                    (res): res is PromiseFulfilledResult<LivePriceResponse> =>
                        res.status === "fulfilled" &&
                        res.value.current_price !== null
                )
                .map((res) => res.value);

            setQuotes(loaded);
        } finally {
            setQuotesLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let cancelled = false;

        async function initQuotes() {
            const settled = await Promise.allSettled(
                FEATURED_SYMBOLS.map((sym) => getCompanyPrice(sym))
            );
            if (!cancelled) {
                const loaded = settled
                    .filter(
                        (
                            res
                        ): res is PromiseFulfilledResult<LivePriceResponse> =>
                            res.status === "fulfilled" &&
                            res.value.current_price !== null
                    )
                    .map((res) => res.value);
                setQuotes(loaded);
                setQuotesLoading(false);
            }
        }

        initQuotes();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    useEffect(() => {
        const trimmed = query.trim();
        if (!trimmed) {
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                const results = await searchCompanies(trimmed, 20);
                if (!cancelled) {
                    setSearchResults(results);
                }
            } catch (err) {
                console.error("Company search failed:", err);
                if (!cancelled) {
                    setSearchResults([]);
                }
            } finally {
                if (!cancelled) {
                    setSearching(false);
                }
            }
        }, 250);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query]);

    function handleQueryChange(value: string) {
        setQuery(value);
        if (!value.trim()) {
            setSearchResults([]);
            setSearching(false);
        } else {
            setSearching(true);
        }
    }

    function handleQuickOpen(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const sym = quickSymbol.trim().toUpperCase();
        if (!sym) return;
        router.push(`/market/${encodeURIComponent(sym)}`);
    }

    return (
        <AppLayout>
            {/* ================= HEADER ================= */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-cyan-500/15 p-3">
                        <ChartCandlestick className="h-6 w-6 text-cyan-400" />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold sm:text-4xl">
                            Market &amp; Research
                        </h1>
                        <p className="mt-1 text-slate-400">
                            Search NSE/BSE stocks, inspect live quotes, and open
                            fundamentals &amp; price charts.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => loadFeaturedQuotes(true)}
                    disabled={refreshing || quotesLoading}
                    className="inline-flex items-center gap-2 self-start rounded-2xl border border-white/10 bg-slate-900 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-white disabled:opacity-50"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                    />
                    {refreshing ? "Refreshing..." : "Refresh Quotes"}
                </button>
            </div>

            {/* ================= SEARCH & DIRECT TICKER ================= */}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 lg:col-span-2">
                    <h2 className="text-xl font-bold">Search Companies</h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Search by company name or NSE symbol from the market
                        directory.
                    </p>

                    <div className="relative mt-4">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-slate-500"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => handleQueryChange(e.target.value)}
                            placeholder="Search e.g. Reliance, Tata, Infosys, HDFC..."
                            aria-label="Search companies"
                            className="h-13 w-full rounded-2xl border border-white/10 bg-[#0B1220] pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                        />
                    </div>

                    {query.trim().length > 0 && (
                        <div className="mt-4 max-h-80 space-y-2 overflow-y-auto rounded-2xl border border-white/10 bg-[#0B1220] p-3">
                            {searching ? (
                                <p className="px-3 py-4 text-sm text-slate-400">
                                    Searching market database...
                                </p>
                            ) : searchResults.length === 0 ? (
                                <p className="px-3 py-4 text-sm text-slate-400">
                                    No listed companies matched &ldquo;
                                    {query.trim()}&rdquo;. You can open any
                                    Yahoo-supported NSE symbol directly using
                                    the Quick Lookup panel.
                                </p>
                            ) : (
                                searchResults.map((item) => (
                                    <Link
                                        key={`${item.exchange ?? "NSE"}-${item.symbol}`}
                                        href={`/market/${encodeURIComponent(item.symbol)}`}
                                        className="flex items-center justify-between rounded-xl px-4 py-3 transition hover:bg-slate-800"
                                    >
                                        <div className="min-w-0 pr-3">
                                            <p className="font-semibold text-white">
                                                {item.symbol}
                                            </p>
                                            <p className="truncate text-xs text-slate-400">
                                                {item.company_name}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            <span className="rounded-lg bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-400">
                                                {item.exchange || "NSE"}
                                            </span>
                                            <ArrowUpRight className="h-4 w-4 text-slate-400" />
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    )}
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <h2 className="text-xl font-bold">Direct Ticker Lookup</h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Jump straight to any stock or ETF symbol (e.g.,
                        GOLDBEES, NIFTYBEES, TATAMOTORS).
                    </p>

                    <form onSubmit={handleQuickOpen} className="mt-4 space-y-3">
                        <input
                            type="text"
                            value={quickSymbol}
                            onChange={(e) => setQuickSymbol(e.target.value)}
                            placeholder="Enter NSE symbol..."
                            aria-label="Direct stock symbol"
                            className="h-12 w-full rounded-2xl border border-white/10 bg-[#0B1220] px-4 text-sm uppercase text-white outline-none transition placeholder:normal-case placeholder:text-slate-500 focus:border-emerald-400"
                        />

                        <button
                            type="submit"
                            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-sm font-semibold text-white transition hover:opacity-90"
                        >
                            Open Research View
                            <ArrowUpRight className="h-4 w-4" />
                        </button>
                    </form>
                </div>
            </div>

            {/* ================= LIVE MARKET QUOTES ================= */}

            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold">
                            Market Snapshot (NSE)
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Live prices and daily changes via Yahoo Finance.
                            Click a card for full fundamentals &amp; history.
                        </p>
                    </div>
                </div>

                {quotesLoading ? (
                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl bg-slate-800/40">
                        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-700 border-t-cyan-400" />
                        <p className="mt-4 text-sm text-slate-400">
                            Fetching live market quotes...
                        </p>
                    </div>
                ) : quotes.length === 0 ? (
                    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl bg-slate-800/40 p-6 text-center">
                        <p className="text-slate-300">
                            Live quotes are temporarily unavailable. Use the
                            search bar above to inspect any company.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {quotes.map((item) => {
                            const pct = item.day_change_percent ?? 0;
                            const change = item.day_change ?? 0;
                            const isPositive = pct >= 0;

                            return (
                                <Link
                                    key={item.symbol}
                                    href={`/market/${encodeURIComponent(item.symbol)}`}
                                    className="group rounded-2xl border border-white/10 bg-slate-800/70 p-5 transition hover:-translate-y-1 hover:border-emerald-400/40"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="text-lg font-bold text-white group-hover:text-emerald-400">
                                                {item.symbol}
                                            </h3>
                                            <p className="text-xs text-slate-400">
                                                NSE • {item.currency || "INR"}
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
                                            {pct.toFixed(2)}%
                                        </span>
                                    </div>

                                    <div className="mt-5 flex items-baseline justify-between">
                                        <p className="text-2xl font-bold">
                                            ₹
                                            {(
                                                item.current_price ?? 0
                                            ).toLocaleString("en-IN", {
                                                maximumFractionDigits: 2,
                                            })}
                                        </p>

                                        <p
                                            className={`text-sm font-medium ${
                                                isPositive
                                                    ? "text-emerald-400"
                                                    : "text-red-400"
                                            }`}
                                        >
                                            {isPositive ? "+" : "-"}₹
                                            {Math.abs(change).toLocaleString(
                                                "en-IN",
                                                {
                                                    maximumFractionDigits: 2,
                                                }
                                            )}
                                        </p>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

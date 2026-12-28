"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
    ArrowUpRight,
    Eye,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    TrendingDown,
    TrendingUp,
} from "lucide-react";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { searchCompanies } from "@/services/companies";
import {
    addToWatchlist,
    getWatchlist,
    removeFromWatchlist,
} from "@/services/watchlist";
import { CompanySearchItem } from "@/types/company";
import { WatchlistItem } from "@/types/dashboard";

function extractApiError(err: unknown, fallback: string): string {
    if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        if (typeof detail === "string" && detail.trim()) {
            return detail;
        }
    }
    if (err instanceof Error && err.message) {
        return err.message;
    }
    return fallback;
}

export default function WatchlistPage() {
    const { isAuthenticated } = useAuth();

    const [items, setItems] = useState<WatchlistItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [symbolInput, setSymbolInput] = useState("");
    const [exchange, setExchange] = useState<"NSE" | "BSE">("NSE");
    const [suggestions, setSuggestions] = useState<CompanySearchItem[]>([]);
    const [searching, setSearching] = useState(false);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [removingSymbol, setRemovingSymbol] = useState<string | null>(null);
    const [actionMessage, setActionMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const [filterText, setFilterText] = useState("");
    const searchBoxRef = useRef<HTMLDivElement>(null);

    const fetchWatchlist = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        }

        try {
            const list = await getWatchlist();
            setItems(list);
            setError(null);
        } catch (err: unknown) {
            setError(extractApiError(err, "Unable to load watchlist."));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let cancelled = false;

        async function initLoad() {
            try {
                const list = await getWatchlist();
                if (!cancelled) {
                    setItems(list);
                    setError(null);
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    setError(extractApiError(err, "Unable to load watchlist."));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        initLoad();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                searchBoxRef.current &&
                !searchBoxRef.current.contains(event.target as Node)
            ) {
                setSuggestionsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const trimmed = symbolInput.trim();
        if (!trimmed) {
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                const results = await searchCompanies(trimmed, 8);
                if (!cancelled) {
                    setSuggestions(results);
                }
            } catch (err) {
                console.error("Symbol search failed:", err);
                if (!cancelled) {
                    setSuggestions([]);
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
    }, [symbolInput]);

    function handleSymbolInputChange(value: string) {
        setSymbolInput(value);
        setActionMessage(null);

        if (!value.trim()) {
            setSuggestions([]);
            setSearching(false);
            setSuggestionsOpen(false);
        } else {
            setSearching(true);
            setSuggestionsOpen(true);
        }
    }

    function handleSelectSuggestion(item: CompanySearchItem) {
        setSymbolInput(item.symbol);
        if (item.exchange === "BSE") {
            setExchange("BSE");
        } else {
            setExchange("NSE");
        }
        setSuggestionsOpen(false);
        setActionMessage(null);
    }

    async function handleAddStock(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const normalized = symbolInput.trim().toUpperCase();
        if (!normalized) {
            setActionMessage({
                type: "error",
                text: "Please enter a stock or ETF symbol.",
            });
            return;
        }

        setSubmitting(true);
        setActionMessage(null);

        try {
            const res = await addToWatchlist({
                symbol: normalized,
                exchange,
            });
            setSymbolInput("");
            setSuggestions([]);
            setSuggestionsOpen(false);
            setActionMessage({
                type: "success",
                text: res.message,
            });
            await fetchWatchlist(true);
        } catch (err: unknown) {
            setActionMessage({
                type: "error",
                text: extractApiError(
                    err,
                    "Failed to add stock to watchlist."
                ),
            });
        } finally {
            setSubmitting(false);
        }
    }

    async function handleRemoveStock(symbol: string) {
        setRemovingSymbol(symbol);
        setActionMessage(null);

        try {
            const res = await removeFromWatchlist(symbol);
            setItems((prev) => prev.filter((item) => item.symbol !== symbol));
            setActionMessage({
                type: "success",
                text: res.message,
            });
        } catch (err: unknown) {
            setActionMessage({
                type: "error",
                text: extractApiError(err, `Failed to remove ${symbol}.`),
            });
        } finally {
            setRemovingSymbol(null);
        }
    }

    const filteredItems = items.filter((item) => {
        const q = filterText.trim().toLowerCase();
        if (!q) return true;
        return (
            item.symbol.toLowerCase().includes(q) ||
            item.exchange.toLowerCase().includes(q)
        );
    });

    const gainersCount = items.filter(
        (item) => item.day_change_percentage > 0
    ).length;
    const losersCount = items.filter(
        (item) => item.day_change_percentage < 0
    ).length;

    return (
        <AppLayout>
            {/* ================= HEADER ================= */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="rounded-2xl bg-cyan-500/15 p-3">
                            <Eye className="h-6 w-6 text-cyan-400" />
                        </div>

                        <div>
                            <h1 className="text-3xl font-bold sm:text-4xl">
                                Watchlist
                            </h1>
                            <p className="mt-1 text-slate-400">
                                Track live prices and daily movements across
                                NSE &amp; BSE instruments.
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => fetchWatchlist(true)}
                    disabled={refreshing || loading}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-2xl border border-white/10 bg-slate-900 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-emerald-400/40 hover:text-white disabled:opacity-50"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                    />
                    {refreshing ? "Refreshing..." : "Refresh Prices"}
                </button>
            </div>

            {/* ================= SUMMARY CARDS ================= */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <p className="text-sm text-slate-400">Tracked Symbols</p>
                    <h2 className="mt-2 text-3xl font-bold">{items.length}</h2>
                    <p className="mt-2 text-xs text-slate-500">
                        Live quotes via Yahoo Finance
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <p className="text-sm text-slate-400">Gainers Today</p>
                    <h2 className="mt-2 text-3xl font-bold text-emerald-400">
                        {gainersCount}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500">
                        Positive daily change
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <p className="text-sm text-slate-400">Losers Today</p>
                    <h2 className="mt-2 text-3xl font-bold text-red-400">
                        {losersCount}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500">
                        Negative daily change
                    </p>
                </div>
            </div>

            {/* ================= ADD TO WATCHLIST ================= */}

            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                <h2 className="text-xl font-bold">Add Instrument</h2>
                <p className="mt-1 text-sm text-slate-400">
                    Search by company name or enter a ticker symbol (e.g.,
                    RELIANCE, TCS, GOLDBEES).
                </p>

                <form
                    onSubmit={handleAddStock}
                    className="mt-5 flex flex-col gap-4 md:flex-row md:items-start"
                >
                    <div ref={searchBoxRef} className="relative flex-1">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-slate-500"
                        />

                        <input
                            type="text"
                            value={symbolInput}
                            onFocus={() => {
                                if (symbolInput.trim()) {
                                    setSuggestionsOpen(true);
                                }
                            }}
                            onChange={(e) =>
                                handleSymbolInputChange(e.target.value)
                            }
                            onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                    setSuggestionsOpen(false);
                                }
                            }}
                            placeholder="Search company or type symbol..."
                            aria-label="Stock symbol"
                            className="h-13 w-full rounded-2xl border border-white/10 bg-[#0B1220] pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
                        />

                        {suggestionsOpen && symbolInput.trim().length > 0 && (
                            <div className="absolute left-0 right-0 top-14 z-40 max-h-64 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-2 shadow-2xl">
                                {searching ? (
                                    <p className="px-4 py-3 text-sm text-slate-400">
                                        Searching companies...
                                    </p>
                                ) : suggestions.length === 0 ? (
                                    <p className="px-4 py-3 text-sm text-slate-400">
                                        No database match—press Add to validate
                                        symbol directly.
                                    </p>
                                ) : (
                                    suggestions.map((suggestion) => (
                                        <button
                                            key={`${suggestion.exchange ?? "NSE"}-${suggestion.symbol}`}
                                            type="button"
                                            onClick={() =>
                                                handleSelectSuggestion(
                                                    suggestion
                                                )
                                            }
                                            className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left transition hover:bg-slate-800"
                                        >
                                            <div className="min-w-0 pr-3">
                                                <p className="font-semibold text-white">
                                                    {suggestion.symbol}
                                                </p>
                                                <p className="truncate text-xs text-slate-400">
                                                    {suggestion.company_name}
                                                </p>
                                            </div>
                                            <span className="shrink-0 rounded-lg bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-400">
                                                {suggestion.exchange || "NSE"}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    <select
                        value={exchange}
                        onChange={(e) =>
                            setExchange(e.target.value as "NSE" | "BSE")
                        }
                        aria-label="Exchange"
                        className="h-13 rounded-2xl border border-white/10 bg-[#0B1220] px-4 text-sm font-medium text-white outline-none transition focus:border-emerald-400"
                    >
                        <option value="NSE">NSE</option>
                        <option value="BSE">BSE</option>
                    </select>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                    >
                        <Plus className="h-4 w-4" />
                        {submitting ? "Adding..." : "Add to Watchlist"}
                    </button>
                </form>

                {actionMessage && (
                    <div
                        className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
                            actionMessage.type === "success"
                                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                                : "border-red-500/25 bg-red-500/10 text-red-300"
                        }`}
                    >
                        {actionMessage.text}
                    </div>
                )}
            </div>

            {/* ================= WATCHLIST TABLE ================= */}

            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold">
                            Tracked Instruments
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Click any symbol to open company details and
                            fundamentals.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500"
                        />
                        <input
                            type="search"
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                            placeholder="Filter watchlist..."
                            aria-label="Filter watchlist"
                            className="h-10 w-full rounded-xl border border-white/10 bg-[#0B1220] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl bg-slate-800/50">
                        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-700 border-t-cyan-400" />
                        <p className="mt-4 text-sm text-slate-400">
                            Loading your watchlist...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
                        <p className="font-semibold text-red-400">
                            Unable to load watchlist
                        </p>
                        <p className="mt-2 text-sm text-slate-400">{error}</p>
                        <button
                            type="button"
                            onClick={() => fetchWatchlist(true)}
                            className="mt-5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                        >
                            Retry
                        </button>
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl bg-slate-800/50 p-6 text-center">
                        <Eye className="h-12 w-12 text-slate-600" />
                        <h3 className="mt-4 text-lg font-semibold">
                            Your watchlist is empty
                        </h3>
                        <p className="mt-2 max-w-md text-sm text-slate-400">
                            Search for a company above (such as RELIANCE, TCS,
                            or TATATECH) to start monitoring live prices.
                        </p>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl bg-slate-800/50 p-6 text-center">
                        <p className="font-medium text-slate-300">
                            No watchlist items match &ldquo;{filterText}&rdquo;
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px]">
                            <thead>
                                <tr className="border-b border-white/10 text-left text-sm text-slate-400">
                                    <th className="pb-4">Symbol</th>
                                    <th className="pb-4">Exchange</th>
                                    <th className="pb-4">Current Price</th>
                                    <th className="pb-4">Day Change</th>
                                    <th className="pb-4">Added</th>
                                    <th className="pb-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredItems.map((stock) => {
                                    const isPositive =
                                        stock.day_change_percentage >= 0;
                                    const isRemoving =
                                        removingSymbol === stock.symbol;

                                    return (
                                        <tr
                                            key={stock.id}
                                            className="border-b border-white/5 transition hover:bg-slate-800/40"
                                        >
                                            <td className="py-4">
                                                <Link
                                                    href={`/market/${encodeURIComponent(stock.symbol)}`}
                                                    className="group inline-flex items-center gap-3"
                                                >
                                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 text-sm font-bold text-cyan-300">
                                                        {stock.symbol
                                                            .substring(0, 2)
                                                            .toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <span className="inline-flex items-center gap-1 font-semibold text-white group-hover:text-emerald-400">
                                                            {stock.symbol}
                                                            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition group-hover:opacity-100" />
                                                        </span>
                                                    </div>
                                                </Link>
                                            </td>

                                            <td>
                                                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300">
                                                    {stock.exchange}
                                                </span>
                                            </td>

                                            <td className="font-semibold">
                                                ₹
                                                {stock.current_price.toLocaleString(
                                                    "en-IN",
                                                    {
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>

                                            <td>
                                                <div
                                                    className={`inline-flex items-center gap-2 font-medium ${
                                                        isPositive
                                                            ? "text-emerald-400"
                                                            : "text-red-400"
                                                    }`}
                                                >
                                                    {isPositive ? (
                                                        <TrendingUp size={16} />
                                                    ) : (
                                                        <TrendingDown
                                                            size={16}
                                                        />
                                                    )}
                                                    <span>
                                                        {isPositive ? "+" : ""}
                                                        {stock.day_change_percentage.toFixed(
                                                            2
                                                        )}
                                                        %
                                                    </span>
                                                    <span className="text-xs text-slate-400">
                                                        (
                                                        {isPositive ? "+" : "-"}
                                                        ₹
                                                        {Math.abs(
                                                            stock.day_change
                                                        ).toLocaleString(
                                                            "en-IN",
                                                            {
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                        )
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="text-sm text-slate-400">
                                                {new Date(
                                                    stock.created_at
                                                ).toLocaleDateString("en-IN", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </td>

                                            <td className="text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveStock(
                                                            stock.symbol
                                                        )
                                                    }
                                                    disabled={isRemoving}
                                                    aria-label={`Remove ${stock.symbol} from watchlist`}
                                                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                    {isRemoving
                                                        ? "Removing..."
                                                        : "Remove"}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

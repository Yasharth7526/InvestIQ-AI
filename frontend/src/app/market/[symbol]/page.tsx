"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import {
    ArrowLeft,
    Building2,
    Eye,
    ExternalLink,
    Globe,
    Plus,
    Trash2,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import {
    getCompanyDetails,
    getCompanyFundamentals,
    getCompanyHistory,
    getCompanyPrice,
} from "@/services/companies";
import {
    addToWatchlist,
    getWatchlist,
    removeFromWatchlist,
} from "@/services/watchlist";
import {
    CompanyDetailsResponse,
    CompanyHistoryPoint,
    FundamentalsResponse,
    LivePriceResponse,
} from "@/types/company";

const PERIODS = [
    { label: "1M", value: "1mo" },
    { label: "3M", value: "3mo" },
    { label: "6M", value: "6mo" },
    { label: "1Y", value: "1y" },
    { label: "ALL", value: "max" },
] as const;

type PeriodValue = (typeof PERIODS)[number]["value"];

function formatLargeCurrency(value: number | null | undefined): string {
    if (value === null || value === undefined) return "N/A";
    if (value >= 1e12) return `₹${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
    if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
    return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function formatNumber(value: number | null | undefined, suffix = ""): string {
    if (value === null || value === undefined) return "N/A";
    return `${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}${suffix}`;
}

export default function StockResearchPage() {
    const params = useParams<{ symbol: string }>();
    const rawSymbol = params?.symbol ?? "";
    const symbol = decodeURIComponent(rawSymbol).toUpperCase();

    const { isAuthenticated } = useAuth();

    const [details, setDetails] = useState<CompanyDetailsResponse | null>(null);
    const [price, setPrice] = useState<LivePriceResponse | null>(null);
    const [fundamentals, setFundamentals] =
        useState<FundamentalsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [period, setPeriod] = useState<PeriodValue>("3mo");
    const [history, setHistory] = useState<CompanyHistoryPoint[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);

    const [inWatchlist, setInWatchlist] = useState(false);
    const [watchlistBusy, setWatchlistBusy] = useState(false);
    const [watchlistMsg, setWatchlistMsg] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated || !symbol) {
            return;
        }

        let cancelled = false;

        async function loadStock() {
            try {
                try {
                    const full = await getCompanyDetails(symbol);
                    if (!cancelled) {
                        setDetails(full);
                        setPrice(full.market_data);
                        setFundamentals(full.fundamentals);
                        setError(null);
                    }
                } catch (err: unknown) {
                    if (
                        axios.isAxiosError(err) &&
                        err.response?.status === 404
                    ) {
                        const [livePrice, liveFundamentals] = await Promise.all(
                            [
                                getCompanyPrice(symbol),
                                getCompanyFundamentals(symbol),
                            ]
                        );
                        if (!cancelled) {
                            setDetails(null);
                            setPrice(livePrice);
                            setFundamentals(liveFundamentals);
                            setError(null);
                        }
                    } else {
                        throw err;
                    }
                }

                try {
                    const wl = await getWatchlist();
                    if (!cancelled) {
                        setInWatchlist(
                            wl.some(
                                (item) => item.symbol.toUpperCase() === symbol
                            )
                        );
                    }
                } catch {
                    // Non-blocking
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : `Unable to load market data for ${symbol}`
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadStock();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, symbol]);

    useEffect(() => {
        if (!isAuthenticated || !symbol) {
            return;
        }

        let cancelled = false;

        async function loadHistory() {
            try {
                const res = await getCompanyHistory(symbol, period, "1d");
                if (!cancelled) {
                    setHistory(res.history);
                }
            } catch (err) {
                console.error("History fetch failed:", err);
                if (!cancelled) {
                    setHistory([]);
                }
            } finally {
                if (!cancelled) {
                    setHistoryLoading(false);
                }
            }
        }

        loadHistory();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, symbol, period]);

    function handlePeriodSelect(nextPeriod: PeriodValue) {
        if (nextPeriod === period) return;
        setHistoryLoading(true);
        setPeriod(nextPeriod);
    }

    async function handleToggleWatchlist() {
        setWatchlistBusy(true);
        setWatchlistMsg(null);

        try {
            if (inWatchlist) {
                const res = await removeFromWatchlist(symbol);
                setInWatchlist(false);
                setWatchlistMsg(res.message);
            } else {
                const res = await addToWatchlist({
                    symbol,
                    exchange: details?.exchange || "NSE",
                });
                setInWatchlist(true);
                setWatchlistMsg(res.message);
            }
        } catch (err: unknown) {
            if (axios.isAxiosError(err) && typeof err.response?.data?.detail === "string") {
                setWatchlistMsg(err.response.data.detail);
            } else {
                setWatchlistMsg("Unable to update watchlist.");
            }
        } finally {
            setWatchlistBusy(false);
        }
    }

    const chartData = useMemo(() => {
        return history
            .filter((pt) => pt.close !== null)
            .map((pt) => ({
                label: new Date(pt.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                }),
                close: pt.close as number,
            }));
    }, [history]);

    const dayPct = price?.day_change_percent ?? 0;
    const dayChange = price?.day_change ?? 0;
    const isPositive = dayPct >= 0;

    return (
        <AppLayout>
            <div className="flex items-center justify-between gap-4">
                <Link
                    href="/market"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400/40 hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Market
                </Link>
            </div>

            {loading ? (
                <div className="flex min-h-[50vh] items-center justify-center">
                    <div className="text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
                        <p className="mt-4 text-sm text-slate-400">
                            Loading {symbol} research data...
                        </p>
                    </div>
                </div>
            ) : error ? (
                <div className="flex min-h-[40vh] items-center justify-center">
                    <div className="max-w-md rounded-3xl border border-red-500/20 bg-slate-900 p-8 text-center">
                        <h2 className="text-xl font-bold text-red-400">
                            Unable to load {symbol}
                        </h2>
                        <p className="mt-3 text-sm text-slate-400">{error}</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* ================= HEADER CARD ================= */}

                    <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-3xl font-bold sm:text-4xl">
                                        {symbol}
                                    </h1>

                                    <span className="rounded-xl bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                                        {details?.exchange || "NSE"}
                                    </span>

                                    {details?.asset_type && (
                                        <span className="rounded-xl bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                                            {details.asset_type}
                                        </span>
                                    )}
                                </div>

                                <p className="mt-2 text-lg text-slate-300">
                                    {details?.company_name || symbol}
                                </p>

                                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                                    {details?.sector && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <Building2 className="h-3.5 w-3.5 text-emerald-400" />
                                            {details.sector}
                                            {details.industry
                                                ? ` • ${details.industry}`
                                                : ""}
                                        </span>
                                    )}
                                    {details?.isin && (
                                        <span>ISIN: {details.isin}</span>
                                    )}
                                    {details?.website && (
                                        <a
                                            href={details.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                                        >
                                            <Globe className="h-3.5 w-3.5" />
                                            Website
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col items-start gap-4 lg:items-end">
                                <div className="lg:text-right">
                                    <p className="text-3xl font-bold sm:text-4xl">
                                        {price?.current_price !== null &&
                                        price?.current_price !== undefined
                                            ? `₹${price.current_price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
                                            : "N/A"}
                                    </p>

                                    <div
                                        className={`mt-1 inline-flex items-center gap-1.5 text-sm font-semibold ${
                                            isPositive
                                                ? "text-emerald-400"
                                                : "text-red-400"
                                        }`}
                                    >
                                        {isPositive ? (
                                            <TrendingUp className="h-4 w-4" />
                                        ) : (
                                            <TrendingDown className="h-4 w-4" />
                                        )}
                                        <span>
                                            {isPositive ? "+" : "-"}₹
                                            {Math.abs(dayChange).toLocaleString(
                                                "en-IN",
                                                { maximumFractionDigits: 2 }
                                            )}
                                        </span>
                                        <span>
                                            ({isPositive ? "+" : ""}
                                            {dayPct.toFixed(2)}%)
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleToggleWatchlist}
                                    disabled={watchlistBusy}
                                    className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
                                        inWatchlist
                                            ? "border border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                                            : "bg-gradient-to-r from-emerald-500 to-cyan-500 text-white hover:opacity-90"
                                    }`}
                                >
                                    {inWatchlist ? (
                                        <>
                                            <Trash2 className="h-4 w-4" />
                                            {watchlistBusy
                                                ? "Updating..."
                                                : "Remove from Watchlist"}
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="h-4 w-4" />
                                            {watchlistBusy
                                                ? "Adding..."
                                                : "Add to Watchlist"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {watchlistMsg && (
                            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-2.5 text-sm text-cyan-300">
                                <Eye className="h-4 w-4" />
                                {watchlistMsg}
                            </div>
                        )}
                    </div>

                    {/* ================= PRICE HISTORY CHART ================= */}

                    <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-2xl font-bold">
                                    Price History
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    Daily closing prices via Yahoo Finance
                                </p>
                            </div>

                            <div className="flex rounded-2xl bg-slate-800/80 p-1">
                                {PERIODS.map((p) => (
                                    <button
                                        key={p.value}
                                        type="button"
                                        onClick={() =>
                                            handlePeriodSelect(p.value)
                                        }
                                        className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                                            period === p.value
                                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                                : "text-slate-400 hover:bg-slate-700 hover:text-white"
                                        }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-6 h-[340px] w-full">
                            {historyLoading ? (
                                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                    Loading price history...
                                </div>
                            ) : chartData.length === 0 ? (
                                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                    No historical data available for this
                                    period.
                                </div>
                            ) : (
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient
                                                id="stockHistoryGradient"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="0%"
                                                    stopColor="#06b6d4"
                                                    stopOpacity={0.35}
                                                />
                                                <stop
                                                    offset="100%"
                                                    stopColor="#06b6d4"
                                                    stopOpacity={0}
                                                />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid
                                            stroke="#1e293b"
                                            strokeDasharray="4 4"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="label"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{
                                                fill: "#94a3b8",
                                                fontSize: 12,
                                            }}
                                            minTickGap={30}
                                        />

                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            domain={["auto", "auto"]}
                                            tick={{
                                                fill: "#94a3b8",
                                                fontSize: 12,
                                            }}
                                            tickFormatter={(v) =>
                                                `₹${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
                                            }
                                            width={75}
                                        />

                                        <Tooltip
                                            contentStyle={{
                                                background: "#0f172a",
                                                border: "1px solid #334155",
                                                borderRadius: 12,
                                                color: "#fff",
                                            }}
                                            formatter={(v) => [
                                                `₹${Number(v ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
                                                "Close",
                                            ]}
                                        />

                                        <Area
                                            type="monotone"
                                            dataKey="close"
                                            stroke="#06b6d4"
                                            strokeWidth={2.5}
                                            fill="url(#stockHistoryGradient)"
                                            dot={false}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    {/* ================= FUNDAMENTALS ================= */}

                    <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                        <h2 className="text-2xl font-bold">
                            Key Fundamentals
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Valuation and financial ratios reported by Yahoo
                            Finance
                        </p>

                        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {[
                                {
                                    label: "Market Cap",
                                    value: formatLargeCurrency(
                                        fundamentals?.market_cap
                                    ),
                                },
                                {
                                    label: "Enterprise Value",
                                    value: formatLargeCurrency(
                                        fundamentals?.enterprise_value
                                    ),
                                },
                                {
                                    label: "Trailing P/E",
                                    value: formatNumber(fundamentals?.pe),
                                },
                                {
                                    label: "Forward P/E",
                                    value: formatNumber(
                                        fundamentals?.forward_pe
                                    ),
                                },
                                {
                                    label: "Price to Book (P/B)",
                                    value: formatNumber(fundamentals?.pb),
                                },
                                {
                                    label: "EPS (TTM)",
                                    value:
                                        fundamentals?.eps !== null &&
                                        fundamentals?.eps !== undefined
                                            ? `₹${formatNumber(fundamentals.eps)}`
                                            : "N/A",
                                },
                                {
                                    label: "Return on Equity (ROE)",
                                    value:
                                        fundamentals?.roe !== null &&
                                        fundamentals?.roe !== undefined
                                            ? `${(fundamentals.roe * 100).toFixed(2)}%`
                                            : "N/A",
                                },
                                {
                                    label: "Dividend Yield",
                                    value: formatNumber(
                                        fundamentals?.dividend_yield,
                                        "%"
                                    ),
                                },
                                {
                                    label: "Beta",
                                    value: formatNumber(fundamentals?.beta),
                                },
                                {
                                    label: "Previous Close",
                                    value:
                                        price?.previous_close !== null &&
                                        price?.previous_close !== undefined
                                            ? `₹${formatNumber(price.previous_close)}`
                                            : "N/A",
                                },
                                {
                                    label: "52-Week High",
                                    value:
                                        fundamentals?.fifty_two_week_high !==
                                            null &&
                                        fundamentals?.fifty_two_week_high !==
                                            undefined
                                            ? `₹${formatNumber(fundamentals.fifty_two_week_high)}`
                                            : "N/A",
                                },
                                {
                                    label: "52-Week Low",
                                    value:
                                        fundamentals?.fifty_two_week_low !==
                                            null &&
                                        fundamentals?.fifty_two_week_low !==
                                            undefined
                                            ? `₹${formatNumber(fundamentals.fifty_two_week_low)}`
                                            : "N/A",
                                },
                            ].map((metric) => (
                                <div
                                    key={metric.label}
                                    className="rounded-2xl border border-white/5 bg-slate-800/60 p-4"
                                >
                                    <p className="text-xs text-slate-400">
                                        {metric.label}
                                    </p>
                                    <p className="mt-2 text-lg font-bold text-white">
                                        {metric.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </AppLayout>
    );
}

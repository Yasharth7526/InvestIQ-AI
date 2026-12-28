"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
    ArrowUpRight,
    BriefcaseBusiness,
    Link2,
    PieChart as PieChartIcon,
    RefreshCw,
    Search,
    ShieldCheck,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import {
    connectGroww,
    getPortfolio,
    getPortfolioAnalytics,
    syncPortfolio,
} from "@/services/portfolio";
import {
    AllocationItem,
    PortfolioAnalyticsResponse,
    PortfolioResponse,
} from "@/types/dashboard";

type SortKey = "value_desc" | "weight_desc" | "pnl_desc" | "pnl_pct_desc" | "day_pct_desc";

const CHART_COLORS = [
    "#10b981",
    "#06b6d4",
    "#8b5cf6",
    "#f59e0b",
    "#ec4899",
    "#3b82f6",
    "#14b8a6",
    "#6366f1",
];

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

export default function PortfolioPage() {
    const { isAuthenticated } = useAuth();

    const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
    const [analytics, setAnalytics] =
        useState<PortfolioAnalyticsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [connectingGroww, setConnectingGroww] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [actionMessage, setActionMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const [searchText, setSearchText] = useState("");
    const [sortKey, setSortKey] = useState<SortKey>("value_desc");

    const loadAll = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        }

        try {
            const [portfolioRes, analyticsRes] = await Promise.all([
                getPortfolio(),
                getPortfolioAnalytics(),
            ]);
            setPortfolio(portfolioRes);
            setAnalytics(analyticsRes);
            setError(null);
        } catch (err: unknown) {
            setError(extractApiError(err, "Unable to load portfolio data."));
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
                const [portfolioRes, analyticsRes] = await Promise.all([
                    getPortfolio(),
                    getPortfolioAnalytics(),
                ]);
                if (!cancelled) {
                    setPortfolio(portfolioRes);
                    setAnalytics(analyticsRes);
                    setError(null);
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    setError(
                        extractApiError(err, "Unable to load portfolio data.")
                    );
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

    async function handleConnectGroww() {
        setConnectingGroww(true);
        setActionMessage(null);

        try {
            const res = await connectGroww();
            setActionMessage({
                type: "success",
                text: `${res.message} (Broker ID: ${res.broker_user_id})`,
            });
        } catch (err: unknown) {
            setActionMessage({
                type: "error",
                text: extractApiError(
                    err,
                    "Failed to connect Groww broker account."
                ),
            });
        } finally {
            setConnectingGroww(false);
        }
    }

    async function handleSyncHoldings() {
        setSyncing(true);
        setActionMessage(null);

        try {
            const res = await syncPortfolio();
            setActionMessage({
                type: "success",
                text: `${res.message} (${res.holdings_synced} holdings synced).`,
            });
            await loadAll(true);
        } catch (err: unknown) {
            setActionMessage({
                type: "error",
                text: extractApiError(
                    err,
                    "Portfolio sync failed. Connect your Groww account first."
                ),
            });
        } finally {
            setSyncing(false);
        }
    }

    const allocationBySymbol = useMemo(() => {
        const map = new Map<string, AllocationItem>();
        for (const item of analytics?.allocation ?? []) {
            map.set(item.symbol, item);
        }
        return map;
    }, [analytics]);

    const allocationChartData = useMemo(() => {
        return (analytics?.allocation ?? []).map((item) => ({
            name: item.symbol,
            value: item.weight,
            amount: item.current_value,
        }));
    }, [analytics]);

    const sectorEntries = useMemo(() => {
        const raw = analytics?.sector_allocation ?? {};
        return Object.entries(raw).sort((a, b) => b[1] - a[1]);
    }, [analytics]);

    const visibleHoldings = useMemo(() => {
        const list = portfolio?.holdings ?? [];
        const q = searchText.trim().toLowerCase();

        const filtered = list.filter((holding) => {
            if (!q) return true;
            const meta = allocationBySymbol.get(holding.symbol);
            return (
                holding.symbol.toLowerCase().includes(q) ||
                holding.exchange.toLowerCase().includes(q) ||
                (meta?.company_name ?? "").toLowerCase().includes(q) ||
                (meta?.sector ?? "").toLowerCase().includes(q)
            );
        });

        return [...filtered].sort((a, b) => {
            if (sortKey === "weight_desc") {
                const wa = allocationBySymbol.get(a.symbol)?.weight ?? 0;
                const wb = allocationBySymbol.get(b.symbol)?.weight ?? 0;
                return wb - wa;
            }
            if (sortKey === "pnl_desc") {
                return b.pnl - a.pnl;
            }
            if (sortKey === "pnl_pct_desc") {
                return b.pnl_percentage - a.pnl_percentage;
            }
            if (sortKey === "day_pct_desc") {
                return b.day_change_percentage - a.day_change_percentage;
            }
            return b.current_value - a.current_value;
        });
    }, [portfolio, allocationBySymbol, searchText, sortKey]);

    const summary = portfolio?.summary;
    const health = analytics?.health;

    return (
        <AppLayout>
            {/* ================= HEADER ================= */}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-emerald-500/15 p-3">
                        <BriefcaseBusiness className="h-6 w-6 text-emerald-400" />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold sm:text-4xl">
                            Portfolio
                        </h1>
                        <p className="mt-1 text-slate-400">
                            Holdings breakdown, sector exposure, and broker
                            synchronization.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => loadAll(true)}
                        disabled={refreshing || loading}
                        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-emerald-400/40 hover:text-white disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={handleConnectGroww}
                        disabled={connectingGroww}
                        className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-50"
                    >
                        <Link2 className="h-4 w-4" />
                        {connectingGroww ? "Connecting..." : "Connect Groww"}
                    </button>

                    <button
                        type="button"
                        onClick={handleSyncHoldings}
                        disabled={syncing}
                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`}
                        />
                        {syncing ? "Syncing..." : "Sync Holdings"}
                    </button>
                </div>
            </div>

            {actionMessage && (
                <div
                    className={`rounded-2xl border px-5 py-3.5 text-sm ${
                        actionMessage.type === "success"
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                            : "border-red-500/25 bg-red-500/10 text-red-300"
                    }`}
                >
                    {actionMessage.text}
                </div>
            )}

            {loading ? (
                <div className="flex min-h-[50vh] items-center justify-center">
                    <div className="text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
                        <p className="mt-4 text-sm text-slate-400">
                            Loading portfolio &amp; analytics...
                        </p>
                    </div>
                </div>
            ) : error ? (
                <div className="flex min-h-[40vh] items-center justify-center">
                    <div className="max-w-md rounded-3xl border border-red-500/20 bg-slate-900 p-8 text-center">
                        <h2 className="text-xl font-bold text-red-400">
                            Unable to load portfolio
                        </h2>
                        <p className="mt-3 text-sm text-slate-400">{error}</p>
                        <button
                            type="button"
                            onClick={() => loadAll(true)}
                            className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-white transition hover:bg-emerald-600"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    {/* ================= KPI SUMMARY ================= */}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <p className="text-sm text-slate-400">
                                Current Value
                            </p>
                            <h2 className="mt-2 text-3xl font-bold">
                                ₹
                                {(
                                    summary?.total_current_value ?? 0
                                ).toLocaleString("en-IN", {
                                    maximumFractionDigits: 2,
                                })}
                            </h2>
                            <p className="mt-2 text-xs text-slate-400">
                                {summary?.total_holdings ?? 0} active positions
                            </p>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <p className="text-sm text-slate-400">
                                Total Invested
                            </p>
                            <h2 className="mt-2 text-3xl font-bold">
                                ₹
                                {(
                                    summary?.total_investment ?? 0
                                ).toLocaleString("en-IN", {
                                    maximumFractionDigits: 2,
                                })}
                            </h2>
                            <p className="mt-2 text-xs text-slate-400">
                                Cost basis across holdings
                            </p>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <p className="text-sm text-slate-400">Total P&amp;L</p>
                            <h2
                                className={`mt-2 text-3xl font-bold ${
                                    (summary?.total_pnl ?? 0) >= 0
                                        ? "text-emerald-400"
                                        : "text-red-400"
                                }`}
                            >
                                {(summary?.total_pnl ?? 0) >= 0 ? "+" : "-"}₹
                                {Math.abs(
                                    summary?.total_pnl ?? 0
                                ).toLocaleString("en-IN", {
                                    maximumFractionDigits: 2,
                                })}
                            </h2>
                            <p
                                className={`mt-2 text-xs font-semibold ${
                                    (summary?.total_pnl_percentage ?? 0) >= 0
                                        ? "text-emerald-400"
                                        : "text-red-400"
                                }`}
                            >
                                {(summary?.total_pnl_percentage ?? 0) >= 0
                                    ? "+"
                                    : ""}
                                {(summary?.total_pnl_percentage ?? 0).toFixed(
                                    2
                                )}
                                % overall return
                            </p>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-400">
                                    Health &amp; Diversification
                                </p>
                                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                            </div>
                            <h2 className="mt-2 text-3xl font-bold">
                                {health?.score ?? 0}{" "}
                                <span className="text-lg font-medium text-slate-400">
                                    / 100
                                </span>
                            </h2>
                            <p className="mt-2 text-xs text-emerald-400">
                                {health?.rating ?? "N/A"} • Diversification:{" "}
                                {health?.diversification ?? "N/A"}
                            </p>
                        </div>
                    </div>

                    {/* ================= ANALYTICS GRID ================= */}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Holding Weight Pie */}
                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-2xl bg-emerald-500/15 p-2.5">
                                    <PieChartIcon className="h-5 w-5 text-emerald-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">
                                        Holding Allocation
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        Portfolio weight by symbol
                                    </p>
                                </div>
                            </div>

                            {allocationChartData.length === 0 ? (
                                <div className="mt-6 flex h-56 items-center justify-center rounded-2xl bg-slate-800/40 text-sm text-slate-400">
                                    No allocation data available
                                </div>
                            ) : (
                                <>
                                    <div className="mt-4 h-56 w-full">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <PieChart>
                                                <Pie
                                                    data={allocationChartData}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    innerRadius={55}
                                                    outerRadius={88}
                                                    paddingAngle={3}
                                                >
                                                    {allocationChartData.map(
                                                        (entry, idx) => (
                                                            <Cell
                                                                key={entry.name}
                                                                fill={
                                                                    CHART_COLORS[
                                                                        idx %
                                                                            CHART_COLORS.length
                                                                    ]
                                                                }
                                                            />
                                                        )
                                                    )}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{
                                                        background: "#0f172a",
                                                        border: "1px solid #334155",
                                                        borderRadius: 12,
                                                        color: "#fff",
                                                    }}
                                                    formatter={(value) => [
                                                        `${Number(value ?? 0).toFixed(2)}%`,
                                                        "Weight",
                                                    ]}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>

                                    <div className="mt-2 space-y-2">
                                        {allocationChartData
                                            .slice(0, 5)
                                            .map((item, idx) => (
                                                <div
                                                    key={item.name}
                                                    className="flex items-center justify-between text-xs"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className="h-2.5 w-2.5 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    CHART_COLORS[
                                                                        idx %
                                                                            CHART_COLORS.length
                                                                    ],
                                                            }}
                                                        />
                                                        <span className="font-medium text-slate-200">
                                                            {item.name}
                                                        </span>
                                                    </div>
                                                    <span className="text-slate-400">
                                                        {item.value.toFixed(2)}%
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Sector Breakdown */}
                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <h2 className="text-xl font-bold">
                                Sector Exposure
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Weight distribution by company sector
                            </p>

                            {sectorEntries.length === 0 ? (
                                <div className="mt-6 flex h-56 items-center justify-center rounded-2xl bg-slate-800/40 text-sm text-slate-400">
                                    No sector breakdown available
                                </div>
                            ) : (
                                <div className="mt-6 space-y-4">
                                    {sectorEntries.map(([sector, pct], idx) => (
                                        <div key={sector}>
                                            <div className="mb-1.5 flex items-center justify-between text-sm">
                                                <span className="font-medium text-slate-200">
                                                    {sector}
                                                </span>
                                                <span className="text-slate-400">
                                                    {pct.toFixed(2)}%
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                                                <div
                                                    className="h-full rounded-full"
                                                    style={{
                                                        width: `${Math.min(100, Math.max(0, pct))}%`,
                                                        backgroundColor:
                                                            CHART_COLORS[
                                                                idx %
                                                                    CHART_COLORS.length
                                                            ],
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Performance Highlights */}
                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <h2 className="text-xl font-bold">
                                Portfolio Highlights
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Concentration and return leaders
                            </p>

                            <div className="mt-6 space-y-4">
                                <div className="rounded-2xl bg-slate-800/80 p-4">
                                    <p className="text-xs text-slate-400">
                                        Largest Holding Weight
                                    </p>
                                    <p className="mt-1 text-lg font-bold">
                                        {(
                                            health?.largest_holding_weight ?? 0
                                        ).toFixed(2)}
                                        %
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        {health?.winning_positions ?? 0} winning
                                        • {health?.losing_positions ?? 0} losing
                                    </p>
                                </div>

                                {analytics?.best_return && (
                                    <div className="flex items-center justify-between rounded-2xl bg-slate-800/80 p-4">
                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Best Return (%)
                                            </p>
                                            <p className="mt-1 font-semibold text-white">
                                                {analytics.best_return.symbol}
                                            </p>
                                        </div>
                                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                                            <TrendingUp className="h-4 w-4" />
                                            {analytics.best_return
                                                .pnl_percentage >= 0
                                                ? "+"
                                                : ""}
                                            {analytics.best_return.pnl_percentage.toFixed(
                                                2
                                            )}
                                            %
                                        </span>
                                    </div>
                                )}

                                {analytics?.worst_return && (
                                    <div className="flex items-center justify-between rounded-2xl bg-slate-800/80 p-4">
                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Weakest Return (%)
                                            </p>
                                            <p className="mt-1 font-semibold text-white">
                                                {analytics.worst_return.symbol}
                                            </p>
                                        </div>
                                        <span
                                            className={`inline-flex items-center gap-1 font-semibold ${
                                                analytics.worst_return
                                                    .pnl_percentage >= 0
                                                    ? "text-emerald-400"
                                                    : "text-red-400"
                                            }`}
                                        >
                                            {analytics.worst_return
                                                .pnl_percentage >= 0 ? (
                                                <TrendingUp className="h-4 w-4" />
                                            ) : (
                                                <TrendingDown className="h-4 w-4" />
                                            )}
                                            {analytics.worst_return
                                                .pnl_percentage >= 0
                                                ? "+"
                                                : ""}
                                            {analytics.worst_return.pnl_percentage.toFixed(
                                                2
                                            )}
                                            %
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ================= HOLDINGS TABLE ================= */}

                    <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-2xl font-bold">
                                    All Holdings
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    Detailed positions with allocation weight
                                    and live P&amp;L.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="relative w-full sm:w-64">
                                    <Search
                                        aria-hidden="true"
                                        className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500"
                                    />
                                    <input
                                        type="search"
                                        value={searchText}
                                        onChange={(e) =>
                                            setSearchText(e.target.value)
                                        }
                                        placeholder="Filter holdings..."
                                        aria-label="Filter holdings"
                                        className="h-10 w-full rounded-xl border border-white/10 bg-[#0B1220] pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400"
                                    />
                                </div>

                                <select
                                    value={sortKey}
                                    onChange={(e) =>
                                        setSortKey(e.target.value as SortKey)
                                    }
                                    aria-label="Sort holdings"
                                    className="h-10 rounded-xl border border-white/10 bg-[#0B1220] px-3 text-sm text-slate-200 outline-none focus:border-emerald-400"
                                >
                                    <option value="value_desc">
                                        Sort: Value (High → Low)
                                    </option>
                                    <option value="weight_desc">
                                        Sort: Weight %
                                    </option>
                                    <option value="pnl_desc">
                                        Sort: P&amp;L (₹)
                                    </option>
                                    <option value="pnl_pct_desc">
                                        Sort: Return (%)
                                    </option>
                                    <option value="day_pct_desc">
                                        Sort: Day Change (%)
                                    </option>
                                </select>
                            </div>
                        </div>

                        {(portfolio?.holdings.length ?? 0) === 0 ? (
                            <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl bg-slate-800/50 p-6 text-center">
                                <BriefcaseBusiness className="h-12 w-12 text-slate-600" />
                                <h3 className="mt-4 text-lg font-semibold">
                                    No holdings synced yet
                                </h3>
                                <p className="mt-2 max-w-md text-sm text-slate-400">
                                    Connect your Groww broker account and click
                                    &ldquo;Sync Holdings&rdquo; above to import
                                    your portfolio.
                                </p>
                            </div>
                        ) : visibleHoldings.length === 0 ? (
                            <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl bg-slate-800/50 p-6 text-center">
                                <p className="text-slate-300">
                                    No holdings match &ldquo;{searchText}&rdquo;.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[980px]">
                                    <thead>
                                        <tr className="border-b border-white/10 text-left text-sm text-slate-400">
                                            <th className="pb-4">Instrument</th>
                                            <th className="pb-4">Qty</th>
                                            <th className="pb-4">Avg Price</th>
                                            <th className="pb-4">LTP</th>
                                            <th className="pb-4">Invested</th>
                                            <th className="pb-4">Current</th>
                                            <th className="pb-4">Weight</th>
                                            <th className="pb-4">Total P&amp;L</th>
                                            <th className="pb-4">Day</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visibleHoldings.map((holding) => {
                                            const meta = allocationBySymbol.get(
                                                holding.symbol
                                            );
                                            const pnlPositive =
                                                holding.pnl >= 0;
                                            const dayPositive =
                                                holding.day_change_percentage >=
                                                0;

                                            return (
                                                <tr
                                                    key={`${holding.exchange}-${holding.symbol}`}
                                                    className="border-b border-white/5 transition hover:bg-slate-800/40"
                                                >
                                                    <td className="py-4">
                                                        <Link
                                                            href={`/market/${encodeURIComponent(holding.symbol)}`}
                                                            className="group flex items-center gap-3"
                                                        >
                                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-sm font-bold text-emerald-400">
                                                                {holding.symbol
                                                                    .substring(
                                                                        0,
                                                                        2
                                                                    )
                                                                    .toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <span className="inline-flex items-center gap-1 font-semibold text-white group-hover:text-emerald-400">
                                                                    {
                                                                        holding.symbol
                                                                    }
                                                                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100" />
                                                                </span>
                                                                <p className="text-xs text-slate-400">
                                                                    {meta?.sector ||
                                                                        holding.exchange}
                                                                </p>
                                                            </div>
                                                        </Link>
                                                    </td>

                                                    <td>{holding.quantity}</td>

                                                    <td>
                                                        ₹
                                                        {holding.average_price.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </td>

                                                    <td>
                                                        ₹
                                                        {holding.current_price.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </td>

                                                    <td className="text-slate-300">
                                                        ₹
                                                        {holding.invested_value.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </td>

                                                    <td className="font-semibold">
                                                        ₹
                                                        {holding.current_value.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </td>

                                                    <td>
                                                        <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                                                            {(
                                                                meta?.weight ?? 0
                                                            ).toFixed(2)}
                                                            %
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div
                                                            className={`font-medium ${
                                                                pnlPositive
                                                                    ? "text-emerald-400"
                                                                    : "text-red-400"
                                                            }`}
                                                        >
                                                            {pnlPositive
                                                                ? "+"
                                                                : "-"}
                                                            ₹
                                                            {Math.abs(
                                                                holding.pnl
                                                            ).toLocaleString(
                                                                "en-IN",
                                                                {
                                                                    maximumFractionDigits: 2,
                                                                }
                                                            )}
                                                            <p className="text-xs">
                                                                (
                                                                {pnlPositive
                                                                    ? "+"
                                                                    : ""}
                                                                {holding.pnl_percentage.toFixed(
                                                                    2
                                                                )}
                                                                %)
                                                            </p>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div
                                                            className={`text-sm font-medium ${
                                                                dayPositive
                                                                    ? "text-emerald-400"
                                                                    : "text-red-400"
                                                            }`}
                                                        >
                                                            {dayPositive
                                                                ? "+"
                                                                : ""}
                                                            {holding.day_change_percentage.toFixed(
                                                                2
                                                            )}
                                                            %
                                                        </div>
                                                        <p className="text-xs text-slate-500">
                                                            {dayPositive
                                                                ? "+"
                                                                : "-"}
                                                            ₹
                                                            {Math.abs(
                                                                holding.day_change
                                                            ).toLocaleString(
                                                                "en-IN",
                                                                {
                                                                    maximumFractionDigits: 2,
                                                                }
                                                            )}
                                                        </p>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </AppLayout>
    );
}

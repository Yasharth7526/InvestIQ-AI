"use client";

import { useEffect, useState } from "react";

import AppLayout from "@/components/layout/AppLayout";
import StatsCards from "@/components/dashboard/StatsCards";
import PortfolioChart from "@/components/dashboard/PortfolioChart";
import AIInsights from "@/components/dashboard/AIInsights";
import HoldingsTable from "@/components/dashboard/HoldingsTable";
import Watchlist from "@/components/dashboard/Watchlist";
import RecentTransactions from "@/components/dashboard/RecentTransactions";

import { useAuth } from "@/hooks/useAuth";
import { getPortfolio } from "@/services/portfolio";
import { useDashboardStore } from "@/store/dashboardStore";
import { PortfolioResponse } from "@/types/dashboard";

function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
}

export default function DashboardPage() {
    const { isAuthenticated, user } = useAuth();
    const { data, isLoading, error, fetchDashboard } = useDashboardStore();

    const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
    const [portfolioLoading, setPortfolioLoading] = useState(false);
    const [portfolioError, setPortfolioError] = useState<string | null>(null);

    useEffect(() => {
        if (isAuthenticated) {
            fetchDashboard();
        }
    }, [isAuthenticated, fetchDashboard]);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let cancelled = false;

        async function loadPortfolio() {
            setPortfolioLoading(true);
            setPortfolioError(null);

            try {
                const result = await getPortfolio();
                if (!cancelled) {
                    setPortfolio(result);
                }
            } catch (err: unknown) {
                console.error("Portfolio fetch failed:", err);
                if (!cancelled) {
                    setPortfolioError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load portfolio holdings"
                    );
                }
            } finally {
                if (!cancelled) {
                    setPortfolioLoading(false);
                }
            }
        }

        loadPortfolio();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    return (
        <AppLayout>
            {!data && isLoading ? (
                <div className="flex min-h-[60vh] items-center justify-center">
                    <div className="text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
                        <p className="mt-4 text-sm text-slate-400">
                            Loading your dashboard...
                        </p>
                    </div>
                </div>
            ) : error ? (
                <div className="flex min-h-[60vh] items-center justify-center">
                    <div className="max-w-md rounded-3xl border border-red-500/20 bg-slate-900 p-8 text-center">
                        <h2 className="text-xl font-bold">
                            Unable to load dashboard
                        </h2>

                        <p className="mt-3 text-sm text-slate-400">{error}</p>

                        <button
                            type="button"
                            onClick={fetchDashboard}
                            className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 font-semibold transition hover:bg-emerald-600"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            ) : data ? (
                <>
                    {/* =================================================
                        WELCOME
                    ================================================= */}

                    <div>
                        <h1 className="text-3xl font-bold sm:text-4xl">
                            👋 {getGreeting()}
                            {user?.username ? `, ${user.username}` : ""}
                        </h1>

                        <p className="mt-2 text-slate-400">
                            Here&apos;s what&apos;s happening with your portfolio
                            today.
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Last updated:{" "}
                            {new Date(data.last_updated).toLocaleString(
                                "en-IN"
                            )}
                        </p>
                    </div>

                    {/* =================================================
                        STATS
                    ================================================= */}

                    <StatsCards data={data} />

                    {/* =================================================
                        PORTFOLIO + AI
                    ================================================= */}

                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <PortfolioChart
                                currentValue={
                                    data.portfolio_summary.total_current_value
                                }
                            />
                        </div>

                        <AIInsights data={data} />
                    </div>

                    {/* =================================================
                        HOLDINGS + WATCHLIST
                    ================================================= */}

                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <HoldingsTable
                                holdings={portfolio?.holdings ?? []}
                                loading={portfolioLoading}
                                error={portfolioError}
                            />
                        </div>

                        <Watchlist stocks={data.watchlist} />
                    </div>

                    {/* =================================================
                        TRANSACTIONS
                    ================================================= */}

                    <RecentTransactions
                        transactions={data.recent_transactions}
                    />
                </>
            ) : null}
        </AppLayout>
    );
}

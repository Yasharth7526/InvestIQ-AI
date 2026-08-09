"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPortfolio } from "@/services/portfolio";
import { PortfolioResponse } from "@/types/dashboard";

import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import StatsCards from "@/components/dashboard/StatsCards";
import PortfolioChart from "@/components/dashboard/PortfolioChart";
import AIInsights from "@/components/dashboard/AIInsights";
import HoldingsTable from "@/components/dashboard/HoldingsTable";
import Watchlist from "@/components/dashboard/Watchlist";
import RecentTransactions from "@/components/dashboard/RecentTransactions";

import { useAuth } from "@/hooks/useAuth";
import { useDashboardStore } from "@/store/dashboardStore";

export default function DashboardPage() {

    const router = useRouter();

    const {
        isAuthenticated,
        loadUser,
    } = useAuth();

    const {
        data,
        isLoading,
        error,
        fetchDashboard,
    } = useDashboardStore();
    const [portfolio, setPortfolio] =
        useState<PortfolioResponse | null>(null);


    // =====================================================
    // AUTHENTICATION
    // =====================================================

    useEffect(() => {

        async function checkAuthentication() {

            await loadUser();

        }

        checkAuthentication();

    }, [loadUser]);

    // =====================================================
    // REDIRECT
    // =====================================================

    useEffect(() => {

        const token =
            typeof window !== "undefined"
                ? localStorage.getItem("access_token")
                : null;

        if (!token) {
            router.replace("/login");
        }

    }, [router]);

    // =====================================================
    // FETCH DASHBOARD
    // =====================================================

    useEffect(() => {

        if (isAuthenticated) {
            fetchDashboard();
        }

    }, [
        isAuthenticated,
        fetchDashboard,
    ]);

   useEffect(() => {
    if (!isAuthenticated) {
        return;
    }

    async function loadPortfolio() {
        try {
            const result = await getPortfolio();

            setPortfolio(result);
        } catch (error) {
            console.error(
                "Portfolio fetch failed:",
                error
            );
        }
    }

    loadPortfolio();
}, [isAuthenticated]);
    // =====================================================
    // LOADING
    // =====================================================

    if (!data && (isLoading || !isAuthenticated)) {

        return (
            <main
                className="
                    flex
                    h-screen
                    items-center
                    justify-center
                    bg-[#020817]
                    text-white
                "
            >

                <div className="text-center">

                    <div
                        className="
                            mx-auto
                            h-10
                            w-10
                            animate-spin
                            rounded-full
                            border-4
                            border-slate-700
                            border-t-emerald-400
                        "
                    />

                    <p className="mt-4 text-sm text-slate-400">
                        Loading your dashboard...
                    </p>

                </div>

            </main>
        );
    }

    // =====================================================
    // API ERROR
    // =====================================================

    if (error) {

        return (
            <main
                className="
                    flex
                    h-screen
                    items-center
                    justify-center
                    bg-[#020817]
                    text-white
                "
            >

                <div
                    className="
                        max-w-md
                        rounded-3xl
                        border
                        border-red-500/20
                        bg-slate-900
                        p-8
                        text-center
                    "
                >

                    <h2 className="text-xl font-bold">
                        Unable to load dashboard
                    </h2>

                    <p className="mt-3 text-sm text-slate-400">
                        {error}
                    </p>

                    <button
                        onClick={fetchDashboard}
                        className="
                            mt-6
                            rounded-xl
                            bg-emerald-500
                            px-6
                            py-3
                            font-semibold
                            transition
                            hover:bg-emerald-600
                        "
                    >
                        Try Again
                    </button>

                </div>

            </main>
        );
    }

    if (!data) {
        return null;
    }

    // =====================================================
    // DASHBOARD
    // =====================================================

    return (
        <main
            className="
                flex
                h-screen
                overflow-hidden
                bg-[#020817]
                text-white
            "
        >

            {/* Sidebar */}

            <Sidebar />

            {/* Main Content */}

            <section
                className="
                    flex
                    flex-1
                    flex-col
                    overflow-hidden
                "
            >

                <Topbar />

                <div
                    className="
                        flex-1
                        space-y-8
                        overflow-y-auto
                        p-8
                    "
                >

                    {/* =================================================
                        WELCOME
                    ================================================= */}

                    <div>

                        <h1 className="text-4xl font-bold">
                            👋 Good Evening
                        </h1>

                        <p className="mt-2 text-slate-400">
                            Here&apos;s what&apos;s happening with your portfolio today.
                        </p>

                        <p className="mt-1 text-xs text-slate-600">
                            Last updated:{" "}
                            {new Date(
                                data.last_updated
                            ).toLocaleString("en-IN")}
                        </p>

                    </div>

                    {/* =================================================
                        STATS
                    ================================================= */}

                    <StatsCards data={data} />

                    {/* =================================================
                        PORTFOLIO + AI
                    ================================================= */}

                    <div
                        className="
                            grid
                            grid-cols-3
                            items-start
                            gap-6
                        "
                    >

                        <div className="col-span-2">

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

                    <div
                        className="
                            grid
                            grid-cols-3
                            items-start
                            gap-6
                        "
                    >

                        <div className="col-span-2">

                            <HoldingsTable
                                holdings={portfolio?.holdings ?? []}
                            />

                        </div>

                        <Watchlist
                            stocks={data.watchlist}
                        />

                    </div>

                    {/* =================================================
                        TRANSACTIONS
                    ================================================= */}

                    <RecentTransactions
                        transactions={
                            data.recent_transactions
                        }
                    />

                </div>

            </section>

        </main>
    );
}
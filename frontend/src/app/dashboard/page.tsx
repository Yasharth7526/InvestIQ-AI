import Sidebar from "@/components/dashboard/Sidebar";
import StatsCards from "@/components/dashboard/StatsCards";
import Topbar from "@/components/dashboard/Topbar";

import PortfolioChart from "@/components/dashboard/PortfolioChart";
import AIInsights from "@/components/dashboard/AIInsights";
import HoldingsTable from "@/components/dashboard/HoldingsTable";
import Watchlist from "@/components/dashboard/Watchlist";
import RecentTransactions from "@/components/dashboard/RecentTransactions";





export default function DashboardPage() {
    return (
        <main className="flex h-screen bg-[#020817] text-white overflow-hidden">

            {/* ================= Sidebar ================= */}

            <Sidebar />

            {/* ================= Main Content ================= */}

            <section className="flex flex-1 flex-col">

                <Topbar />

                <div
                    className="
                        flex-1
                        overflow-y-auto
                        p-8
                        space-y-8
                    "
                >

                    {/* Welcome */}

                    <div>

                        <h1 className="text-4xl font-bold">

                            👋 Good Evening, Yasharth

                        </h1>

                        <p className="mt-2 text-slate-400">

                            Here&apos;s what&apos;s happening with your portfolio today.

                        </p>

                    </div>

                    {/* Stats */}

                               
                    <StatsCards />

                    {/* Middle */}

                    <div
                        className="
                            grid
                            grid-cols-3
                            gap-6
                        "
                    >

                       <PortfolioChart />


                        <AIInsights />

                    </div>

                    {/* Bottom */}

                    <div
                        className="
                            grid
                            grid-cols-3
                            gap-6
                        "
                    >

                        <HoldingsTable />

                        <Watchlist />
                        <RecentTransactions />

                    </div>

                </div>

            </section>

        </main>
    );
}
"use client";

import {
    Wallet,
    TrendingUp,
    BarChart3,
    BrainCircuit,
    BriefcaseBusiness,
} from "lucide-react";

import { DashboardResponse } from "@/types/dashboard";

interface StatsCardsProps {
    data: DashboardResponse;
}

export default function StatsCards({
    data,
}: StatsCardsProps) {

    const summary = data.portfolio_summary;
    const health = data.portfolio_health;

    const stats = [
        {
            title: "Portfolio Value",
            value: `₹${summary.total_current_value.toLocaleString("en-IN")}`,
            change: `${summary.total_pnl_percentage >= 0 ? "+" : ""}${summary.total_pnl_percentage.toFixed(2)}%`,
            icon: Wallet,
            color: "from-emerald-500 to-green-400",
        },
        {
            title: "Total P&L",
            value: `${summary.total_pnl >= 0 ? "+" : "-"}₹${Math.abs(summary.total_pnl).toLocaleString("en-IN")}`,
            change: `${summary.total_pnl_percentage >= 0 ? "+" : ""}${summary.total_pnl_percentage.toFixed(2)}%`,
            icon: TrendingUp,
            color: "from-cyan-500 to-blue-500",
        },
        {
            title: "Total Invested",
            value: `₹${summary.total_investment.toLocaleString("en-IN")}`,
            change: "Invested",
            icon: BarChart3,
            color: "from-violet-500 to-fuchsia-500",
        },
        {
            title: "AI Score",
            value: `${health.score} / 100`,
            change: health.rating,
            icon: BrainCircuit,
            color: "from-orange-500 to-yellow-500",
        },
        {
            title: "Holdings",
            value: `${data.total_holdings}`,
            change: `${health.winning_positions} winning`,
            icon: BriefcaseBusiness,
            color: "from-pink-500 to-rose-500",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-5">

            {stats.map((card) => {

                const Icon = card.icon;

                return (
                    <div
                        key={card.title}
                        className="
                            group
                            relative
                            overflow-hidden
                            rounded-3xl
                            border
                            border-white/10
                            bg-slate-900
                            p-6
                            transition-all
                            duration-300
                            hover:-translate-y-2
                            hover:border-emerald-400/30
                        "
                    >

                        <div
                            className={`
                                absolute
                                right-0
                                top-0
                                h-28
                                w-28
                                rounded-full
                                bg-gradient-to-br
                                ${card.color}
                                opacity-10
                                blur-2xl
                            `}
                        />

                        <div
                            className={`
                                flex
                                h-14
                                w-14
                                items-center
                                justify-center
                                rounded-2xl
                                bg-gradient-to-br
                                ${card.color}
                            `}
                        >
                            <Icon className="h-7 w-7 text-white" />
                        </div>

                        <p className="mt-5 text-sm text-slate-400">
                            {card.title}
                        </p>

                        <h2 className="mt-2 text-2xl font-bold">
                            {card.value}
                        </h2>

                        <p
                            className={`
                                mt-4
                                text-sm
                                font-medium
                                ${
                                    card.title === "Total P&L" &&
                                    summary.total_pnl < 0
                                        ? "text-red-400"
                                        : "text-emerald-400"
                                }
                            `}
                        >
                            {card.change}
                        </p>

                    </div>
                );
            })}

        </div>
    );
}
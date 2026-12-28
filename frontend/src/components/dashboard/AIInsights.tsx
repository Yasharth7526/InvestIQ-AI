"use client";

import Link from "next/link";
import {
    BrainCircuit,
    TrendingUp,
    TrendingDown,
    ShieldCheck,
    Sparkles,
} from "lucide-react";

import { DashboardResponse } from "@/types/dashboard";

interface AIInsightsProps {
    data: DashboardResponse;
}

export default function AIInsights({
    data,
}: AIInsightsProps) {

    const health = data.portfolio_health;

    const score = Math.max(
        0,
        Math.min(100, health.score)
    );

    const circumference = 377;

    const offset =
        circumference -
        (score / 100) * circumference;

    return (
        <div
            className="
                rounded-3xl
                border
                border-white/10
                bg-slate-900
                p-6
            "
        >

            {/* Header */}

            <div className="flex items-center gap-3">

                <div className="rounded-2xl bg-emerald-500/15 p-3">

                    <BrainCircuit
                        className="h-6 w-6 text-emerald-400"
                    />

                </div>

                <div>

                    <h2 className="text-xl font-bold">
                        InvestIQ AI
                    </h2>

                    <p className="text-sm text-slate-400">
                        Smart Portfolio Analysis
                    </p>

                </div>

            </div>

            {/* Score */}

            <div className="mt-8 flex justify-center">

                <div className="relative">

                    <svg
                        width="150"
                        height="150"
                        className="-rotate-90"
                    >

                        <circle
                            cx="75"
                            cy="75"
                            r="60"
                            stroke="#1e293b"
                            strokeWidth="12"
                            fill="none"
                        />

                        <circle
                            cx="75"
                            cy="75"
                            r="60"
                            stroke="#10B981"
                            strokeWidth="12"
                            fill="none"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                        />

                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">

                        <h1 className="text-4xl font-bold">
                            {score}
                        </h1>

                        <span className="text-sm text-slate-400">
                            AI Score
                        </span>

                    </div>

                </div>

            </div>

            {/* Rating */}

            <div className="mt-6">

                <div
                    className="
                        flex
                        items-start
                        gap-4
                        rounded-2xl
                        bg-slate-800
                        p-4
                    "
                >

                    <ShieldCheck className="h-5 w-5 text-cyan-400" />

                    <div>

                        <h3 className="font-semibold">
                            Portfolio Health
                        </h3>

                        <p className="mt-1 text-sm text-emerald-400">
                            {health.rating}
                        </p>

                    </div>

                </div>

            </div>

            {/* Diversification */}

            <div className="mt-4 grid grid-cols-2 gap-3">

                <div className="rounded-2xl bg-slate-800 p-4">

                    <p className="text-xs text-slate-400">
                        Diversification
                    </p>

                    <p className="mt-2 text-sm font-semibold">
                        {health.diversification}
                    </p>

                </div>

                <div className="rounded-2xl bg-slate-800 p-4">

                    <p className="text-xs text-slate-400">
                        Largest Holding
                    </p>

                    <p className="mt-2 text-sm font-semibold">
                        {health.largest_holding_weight.toFixed(1)}%
                    </p>

                </div>

            </div>

            {/* Winners / Losers */}

            <div className="mt-4 grid grid-cols-2 gap-3">

                <div className="flex items-center gap-3 rounded-2xl bg-slate-800 p-4">

                    <TrendingUp className="h-5 w-5 text-emerald-400" />

                    <div>

                        <p className="text-xs text-slate-400">
                            Winning
                        </p>

                        <p className="font-bold">
                            {health.winning_positions}
                        </p>

                    </div>

                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-slate-800 p-4">

                    <TrendingDown className="h-5 w-5 text-red-400" />

                    <div>

                        <p className="text-xs text-slate-400">
                            Losing
                        </p>

                        <p className="font-bold">
                            {health.losing_positions}
                        </p>

                    </div>

                </div>

            </div>

            {/* Top Performer */}

            {data.top_gainer && (

                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-800 p-4">

                    <TrendingUp className="h-5 w-5 text-emerald-400" />

                    <div>

                        <p className="text-xs text-slate-400">
                            Top Performer
                        </p>

                        <p className="font-semibold">
                            {data.top_gainer.symbol}
                        </p>

                        <p className="text-sm text-emerald-400">
                            +{data.top_gainer.pnl_percentage.toFixed(2)}%
                        </p>

                    </div>

                </div>

            )}

            <Link
                href="/advisor"
                className="
                    mt-5
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-2xl
                    bg-gradient-to-r
                    from-emerald-500
                    to-cyan-500
                    py-3
                    font-semibold
                    transition
                    hover:opacity-90
                "
            >

                <Sparkles className="h-5 w-5" />

                Ask InvestIQ AI

            </Link>

        </div>
    );
}
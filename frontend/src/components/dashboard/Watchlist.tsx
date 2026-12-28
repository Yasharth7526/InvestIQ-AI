"use client";

import Link from "next/link";
import {
    TrendingUp,
    TrendingDown,
    Eye,
    ArrowRight,
} from "lucide-react";

import { WatchlistItem } from "@/types/dashboard";

interface WatchlistProps {
    stocks: WatchlistItem[];
}

export default function Watchlist({
    stocks,
}: WatchlistProps) {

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

            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-cyan-500/10 p-3">
                        <Eye className="h-5 w-5 text-cyan-400" />
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold">
                            Watchlist
                        </h2>

                        <p className="text-sm text-slate-400">
                            Market Movers
                        </p>
                    </div>
                </div>

                <Link
                    href="/watchlist"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
                >
                    Manage
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            <div className="mt-6 space-y-4">

                {stocks.length === 0 ? (

                    <div
                        className="
                            rounded-2xl
                            bg-slate-800
                            p-6
                            text-center
                        "
                    >

                        <p className="font-medium">
                            Your watchlist is empty
                        </p>

                        <p className="mt-2 text-sm text-slate-500">
                            Add stocks to start tracking them.
                        </p>

                    </div>

                ) : (

                    stocks.map((stock) => {

                        const isPositive =
                            stock.day_change_percentage >= 0;

                        return (

                            <div
                                key={stock.id}
                                className="
                                    flex
                                    items-center
                                    justify-between
                                    rounded-2xl
                                    bg-slate-800
                                    p-4
                                    transition
                                    hover:bg-slate-700
                                "
                            >

                                <div>

                                    <h3 className="font-semibold">
                                        {stock.symbol}
                                    </h3>

                                    <p className="text-sm text-slate-400">
                                        {stock.exchange}
                                    </p>

                                    <p className="mt-1 text-sm">
                                        ₹{stock.current_price.toLocaleString("en-IN")}
                                    </p>

                                </div>

                                <div
                                    className={`
                                        flex
                                        items-center
                                        gap-2
                                        ${
                                            isPositive
                                                ? "text-emerald-400"
                                                : "text-red-400"
                                        }
                                    `}
                                >

                                    {isPositive
                                        ? (
                                            <TrendingUp size={18} />
                                        )
                                        : (
                                            <TrendingDown size={18} />
                                        )
                                    }

                                    {isPositive ? "+" : ""}
                                    {stock.day_change_percentage.toFixed(2)}%

                                </div>

                            </div>

                        );
                    })

                )}

            </div>

        </div>
    );
}
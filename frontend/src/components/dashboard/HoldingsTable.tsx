"use client";

import Link from "next/link";
import {
    TrendingDown,
    TrendingUp,
    BriefcaseBusiness,
    ArrowRight,
} from "lucide-react";

import { Holding } from "@/types/dashboard";

interface HoldingsTableProps {
    holdings: Holding[];
    loading?: boolean;
    error?: string | null;
}

export default function HoldingsTable({
    holdings,
    loading = false,
    error = null,
}: HoldingsTableProps) {

    return (
        <div
            className="
                rounded-3xl
                border
                border-white/10
                bg-slate-900
                p-7
            "
        >

            {/* Header */}

            <div className="mb-6 flex items-center justify-between">

                <div>

                    <h2 className="text-2xl font-bold">
                        Holdings
                    </h2>

                    <p className="mt-1 text-slate-400">
                        Current portfolio positions
                    </p>

                </div>

                <div className="flex items-center gap-3">
                    <div
                        className="
                            rounded-xl
                            bg-emerald-500/10
                            px-4
                            py-2
                            text-sm
                            font-medium
                            text-emerald-400
                        "
                    >
                        {holdings.length} Holdings
                    </div>

                    <Link
                        href="/portfolio"
                        className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-emerald-400/40 hover:text-white"
                    >
                        View Portfolio
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

            </div>

            {/* Loading / Error / Empty state */}

            {loading ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl bg-slate-800/60 text-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
                    <p className="mt-3 text-sm text-slate-400">
                        Loading portfolio holdings...
                    </p>
                </div>
            ) : error ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
                    <p className="font-semibold text-red-400">
                        Unable to load holdings
                    </p>
                    <p className="mt-2 text-sm text-slate-400">{error}</p>
                </div>
            ) : holdings.length === 0 ? (

                <div
                    className="
                        flex
                        min-h-[220px]
                        flex-col
                        items-center
                        justify-center
                        rounded-2xl
                        bg-slate-800/60
                        text-center
                    "
                >

                    <BriefcaseBusiness
                        className="h-12 w-12 text-slate-600"
                    />

                    <h3 className="mt-4 font-semibold">
                        No holdings yet
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-slate-500">
                        Your portfolio holdings will appear here once
                        investments are added.
                    </p>

                </div>

            ) : (

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[800px]">

                        <thead>

                            <tr
                                className="
                                    border-b
                                    border-white/10
                                    text-left
                                    text-sm
                                    text-slate-400
                                "
                            >

                                <th className="pb-4">
                                    Company
                                </th>

                                <th className="pb-4">
                                    Qty
                                </th>

                                <th className="pb-4">
                                    Avg Price
                                </th>

                                <th className="pb-4">
                                    Current
                                </th>

                                <th className="pb-4">
                                    P&L
                                </th>

                                <th className="pb-4">
                                    Day
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {holdings.map((holding) => {

                                const pnlPositive =
                                    holding.pnl >= 0;

                                const dayPositive =
                                    holding.day_change_percentage >= 0;

                                return (

                                    <tr
                                        key={`${holding.exchange}-${holding.symbol}`}
                                        className="
                                            border-b
                                            border-white/5
                                            transition
                                            hover:bg-slate-800/40
                                        "
                                    >

                                        {/* Company */}

                                        <td className="py-5">

                                            <div className="flex items-center gap-4">

                                                <div
                                                    className="
                                                        flex
                                                        h-12
                                                        w-12
                                                        items-center
                                                        justify-center
                                                        rounded-xl
                                                        bg-gradient-to-br
                                                        from-emerald-500/20
                                                        to-cyan-500/20
                                                        font-bold
                                                        text-emerald-400
                                                    "
                                                >
                                                    {holding.symbol
                                                        .substring(0, 2)
                                                        .toUpperCase()}
                                                </div>

                                                <div>

                                                    <h3 className="font-semibold">
                                                        {holding.symbol}
                                                    </h3>

                                                    <p className="text-sm text-slate-400">
                                                        {holding.exchange}
                                                    </p>

                                                </div>

                                            </div>

                                        </td>

                                        {/* Quantity */}

                                        <td>
                                            {holding.quantity}
                                        </td>

                                        {/* Average */}

                                        <td>
                                            ₹
                                            {holding.average_price.toLocaleString(
                                                "en-IN",
                                                {
                                                    maximumFractionDigits: 2,
                                                }
                                            )}
                                        </td>

                                        {/* Current */}

                                        <td>
                                            ₹
                                            {holding.current_price.toLocaleString(
                                                "en-IN",
                                                {
                                                    maximumFractionDigits: 2,
                                                }
                                            )}
                                        </td>

                                        {/* P&L */}

                                        <td>

                                            <div
                                                className={`
                                                    flex
                                                    items-center
                                                    gap-2
                                                    font-medium
                                                    ${
                                                        pnlPositive
                                                            ? "text-emerald-400"
                                                            : "text-red-400"
                                                    }
                                                `}
                                            >

                                                {pnlPositive ? (
                                                    <TrendingUp size={16} />
                                                ) : (
                                                    <TrendingDown size={16} />
                                                )}

                                                {pnlPositive ? "+" : "-"}
                                                ₹
                                                {Math.abs(
                                                    holding.pnl
                                                ).toLocaleString(
                                                    "en-IN",
                                                    {
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}

                                                <span className="text-xs">
                                                    (
                                                    {pnlPositive
                                                        ? "+"
                                                        : ""}
                                                    {holding.pnl_percentage.toFixed(
                                                        2
                                                    )}
                                                    %)
                                                </span>

                                            </div>

                                        </td>

                                        {/* Day change */}

                                        <td>

                                            <div
                                                className={`
                                                    text-sm
                                                    font-medium
                                                    ${
                                                        dayPositive
                                                            ? "text-emerald-400"
                                                            : "text-red-400"
                                                    }
                                                `}
                                            >

                                                {dayPositive ? "+" : ""}
                                                {holding.day_change_percentage.toFixed(
                                                    2
                                                )}
                                                %

                                            </div>

                                            <p className="text-xs text-slate-500">

                                                {dayPositive ? "+" : ""}
                                                ₹
                                                {holding.day_change.toLocaleString(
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
    );
}
"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import { Transaction } from "@/types/dashboard";

interface RecentTransactionsProps {
    transactions: Transaction[];
}

export default function RecentTransactions({
    transactions,
}: RecentTransactionsProps) {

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

            <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold">
                        Recent Transactions
                    </h2>

                    <p className="mt-1 text-slate-400">
                        Latest portfolio activity
                    </p>
                </div>

                <Link
                    href="/transactions"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-emerald-400/40 hover:text-white"
                >
                    View All
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            {transactions.length === 0 ? (

                <div
                    className="
                        rounded-2xl
                        bg-slate-800
                        p-8
                        text-center
                    "
                >

                    <p className="font-medium">
                        No recent transactions
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                        Your latest buys and sells will appear here.
                    </p>

                </div>

            ) : (

                <div className="space-y-4">

                    {transactions.map((item) => {

                        const isBuy =
                            item.transaction_type.toUpperCase() === "BUY";

                        return (

                            <div
                                key={item.id}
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

                                <div className="flex items-center gap-4">

                                    <div
                                        className={`
                                            flex
                                            h-11
                                            w-11
                                            items-center
                                            justify-center
                                            rounded-xl
                                            ${
                                                isBuy
                                                    ? "bg-emerald-500/10"
                                                    : "bg-red-500/10"
                                            }
                                        `}
                                    >

                                        {isBuy
                                            ? (
                                                <ArrowDownLeft
                                                    className="text-emerald-400"
                                                />
                                            )
                                            : (
                                                <ArrowUpRight
                                                    className="text-red-400"
                                                />
                                            )
                                        }

                                    </div>

                                    <div>

                                        <h3 className="font-semibold">
                                            {item.symbol}
                                        </h3>

                                        <p className="text-sm text-slate-400">
                                            {item.quantity} units × ₹
                                            {item.price.toLocaleString("en-IN")}
                                        </p>

                                    </div>

                                </div>

                                <div className="text-right">

                                    <p
                                        className={`
                                            font-semibold
                                            ${
                                                isBuy
                                                    ? "text-emerald-400"
                                                    : "text-red-400"
                                            }
                                        `}
                                    >
                                        {isBuy ? "BUY" : "SELL"}
                                    </p>

                                    <p className="text-sm text-slate-400">
                                        ₹{item.total_amount.toLocaleString("en-IN")}
                                    </p>

                                </div>

                            </div>

                        );
                    })}

                </div>

            )}

        </div>
    );
}
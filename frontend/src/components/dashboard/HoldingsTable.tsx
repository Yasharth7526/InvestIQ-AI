"use client";

import Image from "next/image";

const holdings = [
    {
        logo: "/stocks/reliance.png",
        company: "Reliance",
        symbol: "RELIANCE",
        qty: 24,
        avg: "₹2,610",
        ltp: "₹2,824",
        pnl: "+₹5,136",
        allocation: "24%",
        color: "text-emerald-400",
    },
    {
        logo: "/stocks/tcs.png",
        company: "TCS",
        symbol: "TCS",
        qty: 12,
        avg: "₹3,980",
        ltp: "₹4,126",
        pnl: "+₹1,752",
        allocation: "18%",
        color: "text-emerald-400",
    },
    {
        logo: "/stocks/infosys.png",
        company: "Infosys",
        symbol: "INFY",
        qty: 18,
        avg: "₹1,540",
        ltp: "₹1,498",
        pnl: "-₹756",
        allocation: "14%",
        color: "text-red-400",
    },
    {
        logo: "/stocks/hdfc.png",
        company: "HDFC Bank",
        symbol: "HDFCBANK",
        qty: 15,
        avg: "₹1,720",
        ltp: "₹1,846",
        pnl: "+₹1,890",
        allocation: "20%",
        color: "text-emerald-400",
    },
];

export default function HoldingsTable() {
    return (
        <div className="rounded-3xl border border-white/10 bg-slate-900 p-7">

            <div className="mb-6 flex items-center justify-between">

                <div>

                    <h2 className="text-2xl font-bold">
                        Holdings
                    </h2>

                    <p className="mt-1 text-slate-400">
                        Current portfolio positions
                    </p>

                </div>

                <button className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-medium hover:bg-emerald-600">
                    View All
                </button>

            </div>

            <table className="w-full">

                <thead>

                    <tr className="border-b border-white/10 text-left text-sm text-slate-400">

                        <th className="pb-4">Company</th>
                        <th>Qty</th>
                        <th>Avg Price</th>
                        <th>Current</th>
                        <th>P&L</th>
                        <th>Allocation</th>

                    </tr>

                </thead>

                <tbody>

                    {holdings.map((stock) => (

                        <tr
                            key={stock.symbol}
                            className="border-b border-white/5 transition hover:bg-slate-800/40"
                        >

                            <td className="py-5">

                                <div className="flex items-center gap-4">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-lg font-bold">
                                        {stock.company[0]}
                                    </div>

                                    <div>

                                        <h3 className="font-semibold">
                                            {stock.company}
                                        </h3>

                                        <p className="text-sm text-slate-400">
                                            {stock.symbol}
                                        </p>

                                    </div>

                                </div>

                            </td>

                            <td>{stock.qty}</td>

                            <td>{stock.avg}</td>

                            <td>{stock.ltp}</td>

                            <td className={stock.color}>
                                {stock.pnl}
                            </td>

                            <td>

                                <div className="flex items-center gap-3">

                                    <div className="h-2 w-24 rounded-full bg-slate-700">

                                        <div
                                            className="h-2 rounded-full bg-emerald-400"
                                            style={{
                                                width: stock.allocation,
                                            }}
                                        />

                                    </div>

                                    <span>{stock.allocation}</span>

                                </div>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}
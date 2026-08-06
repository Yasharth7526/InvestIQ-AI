"use client";

import {
    TrendingUp,
    TrendingDown,
} from "lucide-react";

const stocks = [
    { name: "NIFTY 50", price: "25,240", change: "+1.24%", up: true },
    { name: "RELIANCE", price: "₹2,824", change: "+0.84%", up: true },
    { name: "TCS", price: "₹4,126", change: "+2.31%", up: true },
    { name: "INFY", price: "₹1,498", change: "-1.15%", up: false },
    { name: "BTC", price: "₹98.4L", change: "+5.42%", up: true },
];

export default function Watchlist() {
    return (
        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">

            <h2 className="text-2xl font-bold">
                Watchlist
            </h2>

            <p className="mb-6 mt-1 text-slate-400">
                Market Movers
            </p>

            <div className="space-y-4">

                {stocks.map((stock) => (

                    <div
                        key={stock.name}
                        className="flex items-center justify-between rounded-2xl bg-slate-800 p-4 transition hover:bg-slate-700"
                    >

                        <div>

                            <h3 className="font-semibold">
                                {stock.name}
                            </h3>

                            <p className="text-sm text-slate-400">
                                {stock.price}
                            </p>

                        </div>

                        <div
                            className={`flex items-center gap-2 ${
                                stock.up
                                    ? "text-emerald-400"
                                    : "text-red-400"
                            }`}
                        >

                            {stock.up
                                ? <TrendingUp size={18}/>
                                : <TrendingDown size={18}/>
                            }

                            {stock.change}

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}
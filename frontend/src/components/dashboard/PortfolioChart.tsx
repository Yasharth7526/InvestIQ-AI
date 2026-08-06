"use client";

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

const data = [
    { month: "Jan", value: 65000 },
    { month: "Feb", value: 69000 },
    { month: "Mar", value: 72000 },
    { month: "Apr", value: 71000 },
    { month: "May", value: 82000 },
    { month: "Jun", value: 88000 },
    { month: "Jul", value: 96000 },
    { month: "Aug", value: 103000 },
    { month: "Sep", value: 110000 },
    { month: "Oct", value: 118000 },
    { month: "Nov", value: 129000 },
    { month: "Dec", value: 142350 },
];

export default function PortfolioChart() {
    return (
        <div
            className="
                rounded-3xl
                border
                border-white/10
                bg-slate-900
                p-7
                shadow-xl
            "
        >

            {/* Header */}

            <div className="flex items-center justify-between">

                <div>

                    <h2 className="text-2xl font-bold">

                        Portfolio Performance

                    </h2>

                    <p className="mt-1 text-slate-400">

                        Overall portfolio growth

                    </p>

                </div>

                <div className="flex gap-2">

                    {["1D", "1W", "1M", "6M", "1Y", "ALL"].map((item) => (

                        <button
                            key={item}
                            className={`
                                rounded-xl
                                px-4
                                py-2
                                text-sm
                                transition

                                ${
                                    item === "1Y"
                                        ? "bg-emerald-500 text-white"
                                        : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                                }
                            `}
                        >

                            {item}

                        </button>

                    ))}

                </div>

            </div>

            {/* Chart */}

            <div className="mt-8 h-[360px]">

                <ResponsiveContainer width="100%" height="100%">

                    <AreaChart data={data}>

                        <defs>

                            <linearGradient
                                id="portfolioFill"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >

                                <stop
                                    offset="0%"
                                    stopColor="#10B981"
                                    stopOpacity={0.35}
                                />

                                <stop
                                    offset="100%"
                                    stopColor="#10B981"
                                    stopOpacity={0}
                                />

                            </linearGradient>

                        </defs>

                        <CartesianGrid
                            stroke="#1e293b"
                            strokeDasharray="4 4"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="month"
                            tick={{
                                fill: "#94a3b8",
                            }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <YAxis
                            tick={{
                                fill: "#94a3b8",
                            }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <Tooltip
                            contentStyle={{
                                background: "#0f172a",
                                border: "1px solid #1e293b",
                                borderRadius: 14,
                            }}
                        />

                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#10B981"
                            strokeWidth={4}
                            fill="url(#portfolioFill)"
                            dot={false}
                            activeDot={{
                                r: 6,
                                fill: "#10B981",
                            }}
                            animationDuration={1800}
                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
}
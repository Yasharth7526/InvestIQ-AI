"use client";

import { useEffect, useState } from "react";

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import {
    getPortfolioHistory,
    PortfolioHistoryPoint,
} from "@/services/portfolio";

interface PortfolioChartProps {
    currentValue?: number;
}

const ranges = [
    "1M",
    "3M",
    "6M",
    "1Y",
    "ALL",
] as const;

type Range = (typeof ranges)[number];

const periodMap: Record<Range, string> = {
    "1M": "1m",
    "3M": "3m",
    "6M": "6m",
    "1Y": "1y",
    ALL: "all",
};

export default function PortfolioChart({
    currentValue = 0,
}: PortfolioChartProps) {

    const [selectedRange, setSelectedRange] =
        useState<Range>("1Y");

    const [data, setData] =
        useState<PortfolioHistoryPoint[]>([]);

    const [loading, setLoading] =
        useState(false);

    useEffect(() => {

        let cancelled = false;

        async function loadHistory() {

            try {

                setLoading(true);

                const result =
                    await getPortfolioHistory(
                        periodMap[selectedRange]
                    );

                if (!cancelled) {
                    setData(result);
                }

            } catch (error) {

                console.error(
                    "Portfolio history fetch failed:",
                    error
                );

                if (!cancelled) {
                    setData([]);
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }
        }

        loadHistory();

        return () => {
            cancelled = true;
        };

    }, [selectedRange]);

    const chartData = data.map((item) => ({
        label: new Date(item.date).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
            }
        ),
        value: item.value,
    }));

    const startValue =
        chartData[0]?.value ?? currentValue;

    const endValue =
        chartData[chartData.length - 1]?.value ??
        currentValue;

    const change =
        startValue > 0
            ? ((endValue - startValue) / startValue) * 100
            : 0;

    return (
        <div
            className="
                rounded-3xl
                border
                border-white/10
                bg-slate-900/80
                p-6
                shadow-xl
            "
        >

            {/* Header */}

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                <div>

                    <h2 className="text-2xl font-bold text-white">
                        Portfolio Performance
                    </h2>

                    <div className="mt-1 flex items-center gap-3">

                        <p className="text-sm text-slate-400">
                            Portfolio value
                        </p>

                        {!loading && chartData.length > 0 && (
                            <span
                                className={`
                                    text-sm
                                    font-semibold
                                    ${
                                        change >= 0
                                            ? "text-emerald-400"
                                            : "text-red-400"
                                    }
                                `}
                            >
                                {change >= 0 ? "+" : ""}
                                {change.toFixed(2)}%
                            </span>
                        )}

                    </div>

                </div>

                {/* Range buttons */}

                <div className="flex rounded-2xl bg-slate-800/80 p-1">

                    {ranges.map((range) => {

                        const active =
                            selectedRange === range;

                        return (
                            <button
                                key={range}
                                type="button"
                                onClick={() =>
                                    setSelectedRange(range)
                                }
                                className={`
                                    rounded-xl
                                    px-4
                                    py-2
                                    text-sm
                                    font-medium
                                    transition-all
                                    duration-200
                                    ${
                                        active
                                            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                            : "text-slate-400 hover:bg-slate-700 hover:text-white"
                                    }
                                `}
                            >
                                {range}
                            </button>
                        );
                    })}

                </div>

            </div>

            {/* Current value */}

            <div className="mt-6">

                <p className="text-sm text-slate-400">
                    Current portfolio value
                </p>

                <p className="mt-1 text-3xl font-bold text-white">

                    ₹
                    {currentValue.toLocaleString(
                        "en-IN",
                        {
                            maximumFractionDigits: 2,
                        }
                    )}

                </p>

            </div>

            {/* Chart */}

            <div className="mt-6 h-[350px] w-full">

                {loading ? (

                    <div className="flex h-full items-center justify-center">

                        <div className="text-sm text-slate-400">
                            Loading portfolio history...
                        </div>

                    </div>

                ) : chartData.length === 0 ? (

                    <div className="flex h-full items-center justify-center">

                        <div className="text-center">

                            <p className="text-sm text-slate-400">
                                No historical data available
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Try another time range
                            </p>

                        </div>

                    </div>

                ) : (

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <AreaChart
                            data={chartData}
                            margin={{
                                top: 10,
                                right: 10,
                                left: 0,
                                bottom: 0,
                            }}
                        >

                            <defs>

                                <linearGradient
                                    id="portfolioGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >

                                    <stop
                                        offset="0%"
                                        stopColor="#10b981"
                                        stopOpacity={0.35}
                                    />

                                    <stop
                                        offset="100%"
                                        stopColor="#10b981"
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
                                dataKey="label"
                                axisLine={false}
                                tickLine={false}
                                tick={{
                                    fill: "#94a3b8",
                                    fontSize: 12,
                                }}
                                minTickGap={35}
                            />

                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{
                                    fill: "#94a3b8",
                                    fontSize: 12,
                                }}
                                tickFormatter={(value) =>
                                    `₹${Number(
                                        value
                                    ).toLocaleString(
                                        "en-IN",
                                        {
                                            maximumFractionDigits: 0,
                                        }
                                    )}`
                                }
                                width={75}
                            />

                            <Tooltip
                                cursor={{
                                    stroke: "#334155",
                                    strokeDasharray:
                                        "4 4",
                                }}
                                contentStyle={{
                                    background:
                                        "#0f172a",
                                    border:
                                        "1px solid #334155",
                                    borderRadius: 14,
                                    color: "#fff",
                                }}
                                formatter={(value) => [
                                    `₹${Number(
                                        value
                                    ).toLocaleString(
                                        "en-IN",
                                        {
                                            maximumFractionDigits: 2,
                                        }
                                    )}`,
                                    "Portfolio",
                                ]}
                            />

                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke="#10b981"
                                strokeWidth={3}
                                fill="url(#portfolioGradient)"
                                dot={false}
                                activeDot={{
                                    r: 6,
                                    fill: "#10b981",
                                    stroke: "#0f172a",
                                    strokeWidth: 3,
                                }}
                                animationDuration={500}
                            />

                        </AreaChart>

                    </ResponsiveContainer>

                )}

            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4">

                <p className="text-xs text-slate-500">
                    {selectedRange} performance
                </p>

                <p className="text-xs text-slate-500">
                    Market data via Yahoo Finance
                </p>

            </div>

        </div>
    );
}
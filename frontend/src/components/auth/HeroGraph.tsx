"use client";

import {
    Area,
    AreaChart,
    ResponsiveContainer,
} from "recharts";

const data = [
    { value: 18 },
    { value: 22 },
    { value: 20 },
    { value: 28 },
    { value: 32 },
    { value: 36 },
    { value: 34 },
    { value: 45 },
    { value: 50 },
    { value: 62 },
    { value: 74 },
    { value: 95 },
];

export default function HeroChart() {
    return (
        <div className="absolute inset-0 pointer-events-none">

            <div className="absolute inset-x-0 bottom-0 h-[46%] opacity-70">

                <ResponsiveContainer>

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

                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#22d3ee"
                            strokeWidth={4}
                            fill="url(#portfolioFill)"
                            animationDuration={1800}
                            dot={false}
                            activeDot={false}
                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
}
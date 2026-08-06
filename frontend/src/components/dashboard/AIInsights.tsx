"use client";

import {
    BrainCircuit,
    TrendingUp,
    ShieldCheck,
    TriangleAlert,
    Sparkles,
} from "lucide-react";

const insights = [
    {
        icon: TrendingUp,
        title: "Portfolio Growth",
        description: "Portfolio outperformed NIFTY by 4.2%",
        color: "text-emerald-400",
    },
    {
        icon: ShieldCheck,
        title: "Risk Score",
        description: "Low Risk • Diversified Portfolio",
        color: "text-cyan-400",
    },
    {
        icon: TriangleAlert,
        title: "Suggestion",
        description: "Increase Pharma allocation by 5%",
        color: "text-yellow-400",
    },
];

export default function AIInsights() {
    return (
        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">

            <div className="flex items-center gap-3">

                <div className="rounded-2xl bg-emerald-500/15 p-3">

                    <BrainCircuit className="h-6 w-6 text-emerald-400"/>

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

            <div className="mt-8 flex justify-center">

                <div className="relative">

                    <svg width="150" height="150">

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
                            strokeDasharray="377"
                            strokeDashoffset="30"
                            transform="rotate(-90 75 75)"
                        />

                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">

                        <h1 className="text-4xl font-bold">

                            92

                        </h1>

                        <span className="text-sm text-slate-400">

                            AI Score

                        </span>

                    </div>

                </div>

            </div>

            <div className="mt-8 space-y-4">

                {insights.map((item) => {

                    const Icon = item.icon;

                    return (

                        <div
                            key={item.title}
                            className="
                                flex
                                items-start
                                gap-4
                                rounded-2xl
                                bg-slate-800
                                p-4
                            "
                        >

                            <Icon
                                className={`h-5 w-5 ${item.color}`}
                            />

                            <div>

                                <h3 className="font-semibold">

                                    {item.title}

                                </h3>

                                <p className="mt-1 text-sm text-slate-400">

                                    {item.description}

                                </p>

                            </div>

                        </div>

                    );

                })}

            </div>

            <button
                className="
                    mt-8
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
                "
            >

                <Sparkles className="h-5 w-5"/>

                Ask InvestIQ AI

            </button>

        </div>
    );
}
"use client";

import {
    Wallet,
    TrendingUp,
    BarChart3,
    BrainCircuit,
    Landmark,
} from "lucide-react";

const stats = [
    {
        title: "Portfolio Value",
        value: "₹1,42,350",
        change: "+8.42%",
        icon: Wallet,
        color: "from-emerald-500 to-green-400",
    },
    {
        title: "Today's P&L",
        value: "+₹3,285",
        change: "+2.15%",
        icon: TrendingUp,
        color: "from-cyan-500 to-blue-500",
    },
    {
        title: "Total Returns",
        value: "+₹18,920",
        change: "+15.64%",
        icon: BarChart3,
        color: "from-violet-500 to-fuchsia-500",
    },
    {
        title: "AI Score",
        value: "92 / 100",
        change: "Excellent",
        icon: BrainCircuit,
        color: "from-orange-500 to-yellow-500",
    },
    {
        title: "Available Cash",
        value: "₹24,500",
        change: "Ready",
        icon: Landmark,
        color: "from-pink-500 to-rose-500",
    },
];

export default function StatsCards() {
    return (
        <div className="grid grid-cols-5 gap-6">

            {stats.map((card) => {

                const Icon = card.icon;

                return (

                    <div
                        key={card.title}
                        className="
                            group
                            relative
                            overflow-hidden
                            rounded-3xl
                            border
                            border-white/10
                            bg-slate-900
                            p-6
                            transition-all
                            duration-300
                            hover:-translate-y-2
                            hover:border-emerald-400/30
                        "
                    >

                        <div
                            className={`
                                absolute
                                right-0
                                top-0
                                h-28
                                w-28
                                rounded-full
                                bg-gradient-to-br
                                ${card.color}
                                opacity-10
                                blur-2xl
                            `}
                        />

                        <div
                            className={`
                                flex
                                h-14
                                w-14
                                items-center
                                justify-center
                                rounded-2xl
                                bg-gradient-to-br
                                ${card.color}
                            `}
                        >

                            <Icon className="h-7 w-7 text-white" />

                        </div>

                        <p className="mt-5 text-sm text-slate-400">

                            {card.title}

                        </p>

                        <h2 className="mt-2 text-3xl font-bold">

                            {card.value}

                        </h2>

                        <p className="mt-4 text-sm font-medium text-emerald-400">

                            {card.change}

                        </p>

                    </div>

                );

            })}

        </div>
    );
}
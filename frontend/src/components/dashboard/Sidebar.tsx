"use client";

import Link from "next/link";
import {
    LayoutDashboard,
    BriefcaseBusiness,
    Eye,
    ArrowLeftRight,
    BrainCircuit,
    ChartCandlestick,
    Newspaper,
    Settings,
    Crown,
    LogOut,
    ChevronRight,
} from "lucide-react";

const menu = [
    {
        name: "Dashboard",
        icon: LayoutDashboard,
        href: "/dashboard",
        active: true,
    },
    {
        name: "Portfolio",
        icon: BriefcaseBusiness,
        href: "/portfolio",
    },
    {
        name: "Watchlist",
        icon: Eye,
        href: "/watchlist",
    },
    {
        name: "Transactions",
        icon: ArrowLeftRight,
        href: "/transactions",
    },
    {
        name: "AI Advisor",
        icon: BrainCircuit,
        href: "/advisor",
    },
    {
        name: "Market",
        icon: ChartCandlestick,
        href: "/market",
    },
    {
        name: "News",
        icon: Newspaper,
        href: "/news",
    },
    {
        name: "Settings",
        icon: Settings,
        href: "/settings",
    },
];

export default function Sidebar() {
    return (
        <aside
            className="
                w-[290px]
                border-r
                border-white/10
                bg-[#08111F]
                flex
                flex-col
                justify-between
                px-5
                py-7
            "
        >
            {/* ================= Logo ================= */}

            <div>

                <Link
                    href="/dashboard"
                    className="flex items-center gap-3"
                >
                    <div
                        className="
                            flex
                            h-12
                            w-12
                            items-center
                            justify-center
                            rounded-xl
                            bg-gradient-to-br
                            from-emerald-400
                            to-cyan-500
                            text-xl
                            font-bold
                        "
                    >
                        📈
                    </div>

                    <div>

                        <h1 className="text-3xl font-bold">

                            InvestIQ

                            <span className="text-emerald-400">
                                -AI
                            </span>

                        </h1>

                        <p className="text-xs tracking-[0.35em] text-slate-500 uppercase">

                            Smart Investing

                        </p>

                    </div>

                </Link>

                {/* ================= Menu ================= */}

                <div className="mt-12 space-y-2">

                    {menu.map((item) => {

                        const Icon = item.icon;

                        return (

                            <Link
                                key={item.name}
                                href={item.href}
                                className={`
                                    group
                                    flex
                                    items-center
                                    justify-between
                                    rounded-2xl
                                    px-5
                                    py-4
                                    transition-all
                                    duration-300

                                    ${
                                        item.active
                                            ? "bg-gradient-to-r from-emerald-500/25 to-cyan-500/15 border border-emerald-400/30"
                                            : "hover:bg-white/5"
                                    }
                                `}
                            >

                                <div className="flex items-center gap-4">

                                    <Icon
                                        className={`
                                            h-5
                                            w-5
                                            ${
                                                item.active
                                                    ? "text-emerald-400"
                                                    : "text-slate-400 group-hover:text-white"
                                            }
                                        `}
                                    />

                                    <span
                                        className={`
                                            text-[15px]
                                            ${
                                                item.active
                                                    ? "font-semibold text-white"
                                                    : "text-slate-300"
                                            }
                                        `}
                                    >

                                        {item.name}

                                    </span>

                                </div>

                                {item.active && (

                                    <ChevronRight
                                        className="h-4 w-4 text-emerald-400"
                                    />

                                )}

                            </Link>

                        );

                    })}

                </div>

            </div>

            {/* ================= Bottom ================= */}

            <div className="space-y-5">

                {/* Premium */}

                <div
                    className="
                        rounded-3xl
                        border
                        border-emerald-400/20
                        bg-gradient-to-br
                        from-emerald-500/10
                        to-cyan-500/10
                        p-5
                    "
                >

                    <div className="flex items-center gap-3">

                        <Crown className="text-yellow-400" />

                        <h3 className="font-semibold">

                            Go Premium

                        </h3>

                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-400">

                        Unlock AI insights, portfolio optimization,
                        broker sync and premium analytics.

                    </p>

                    <button
                        className="
                            mt-5
                            w-full
                            rounded-xl
                            bg-gradient-to-r
                            from-emerald-500
                            to-cyan-500
                            py-3
                            font-semibold
                        "
                    >

                        Upgrade

                    </button>

                </div>

                {/* User */}

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        rounded-2xl
                        border
                        border-white/10
                        bg-slate-900
                        p-4
                    "
                >

                    <div className="flex items-center gap-3">

                        <div
                            className="
                                flex
                                h-11
                                w-11
                                items-center
                                justify-center
                                rounded-full
                                bg-gradient-to-r
                                from-cyan-500
                                to-emerald-500
                                text-lg
                                font-bold
                            "
                        >

                            Y

                        </div>

                        <div>

                            <h4 className="font-medium">

                                Yasharth

                            </h4>

                            <p className="text-xs text-emerald-400">

                                Premium Plan

                            </p>

                        </div>

                    </div>

                    <LogOut
                        className="
                            h-5
                            w-5
                            cursor-pointer
                            text-slate-400
                            hover:text-red-400
                        "
                    />

                </div>

            </div>

        </aside>
    );
}
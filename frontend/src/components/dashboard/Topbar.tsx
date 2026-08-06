"use client";

import {
    Bell,
    Moon,
    Search,
    ChevronDown,
    Wifi,
} from "lucide-react";

export default function Topbar() {
    return (
        <header
            className="
                sticky
                top-0
                z-30
                flex
                items-center
                justify-between
                border-b
                border-white/10
                bg-[#020817]/80
                px-10
                py-5
                backdrop-blur-xl
            "
        >

            {/* ================= LEFT ================= */}

            <div className="flex items-center gap-6">

                {/* Search */}

                <div className="relative">

                    <Search
                        className="
                            absolute
                            left-4
                            top-1/2
                            h-5
                            w-5
                            -translate-y-1/2
                            text-slate-500
                        "
                    />

                    <input
                        placeholder="Search stocks, ETFs, mutual funds..."
                        className="
                            h-12
                            w-[430px]
                            rounded-2xl
                            border
                            border-white/10
                            bg-slate-900
                            pl-12
                            pr-4
                            text-sm
                            outline-none
                            transition
                            focus:border-emerald-400
                        "
                    />

                </div>

                {/* Market Status */}

                <div
                    className="
                        flex
                        items-center
                        gap-3
                        rounded-2xl
                        border
                        border-emerald-400/20
                        bg-emerald-500/10
                        px-5
                        py-3
                    "
                >

                    <Wifi className="h-4 w-4 text-emerald-400" />

                    <div>

                        <p className="text-xs text-slate-400">

                            Market

                        </p>

                        <p className="text-sm font-semibold text-emerald-400">

                            NSE Open

                        </p>

                    </div>

                </div>

            </div>

            {/* ================= RIGHT ================= */}

            <div className="flex items-center gap-5">

                {/* Notification */}

                <button
                    className="
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-white/10
                        bg-slate-900
                        hover:border-emerald-400/40
                    "
                >

                    <Bell className="h-5 w-5" />

                </button>

                {/* Theme */}

                <button
                    className="
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-white/10
                        bg-slate-900
                        hover:border-cyan-400/40
                    "
                >

                    <Moon className="h-5 w-5" />

                </button>

                {/* User */}

                <div
                    className="
                        flex
                        items-center
                        gap-4
                        rounded-2xl
                        border
                        border-white/10
                        bg-slate-900
                        px-4
                        py-2
                    "
                >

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
                            font-bold
                        "
                    >

                        Y

                    </div>

                    <div>

                        <h4 className="text-sm font-semibold">

                            Yasharth

                        </h4>

                        <p className="text-xs text-slate-400">

                            Premium User

                        </p>

                    </div>

                    <ChevronDown className="h-4 w-4 text-slate-400" />

                </div>

            </div>

        </header>
    );
}
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
    X,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useDashboardStore } from "@/store/dashboardStore";

const menu = [
    {
        name: "Dashboard",
        icon: LayoutDashboard,
        href: "/dashboard",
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

interface SidebarProps {
    mobileOpen?: boolean;
    onClose?: () => void;
}

export default function Sidebar({
    mobileOpen = false,
    onClose,
}: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const clearDashboard = useDashboardStore((state) => state.clearDashboard);

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose?.();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [mobileOpen, onClose]);

    function handleLogout() {
        logout();
        clearDashboard();
        onClose?.();
        router.replace("/login");
    }

    const displayName = user?.username || "Investor";
    const avatarInitial = displayName.charAt(0).toUpperCase();

    const sidebarContent = (
        <aside className="flex h-full w-[290px] flex-col justify-between overflow-y-auto border-r border-white/10 bg-[#08111F] px-5 py-7">
            {/* ================= Logo ================= */}

            <div>
                <div className="flex items-center justify-between gap-3">
                    <Link
                        href="/dashboard"
                        onClick={onClose}
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-xl font-bold">
                            📈
                        </div>

                        <div>
                            <h1 className="text-3xl font-bold">
                                InvestIQ
                                <span className="text-emerald-400">-AI</span>
                            </h1>

                            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">
                                Smart Investing
                            </p>
                        </div>
                    </Link>

                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close navigation menu"
                            className="rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    )}
                </div>

                {/* ================= Menu ================= */}

                <nav aria-label="Primary" className="mt-10 space-y-2">
                    {menu.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            pathname === item.href ||
                            (item.href !== "/dashboard" &&
                                pathname.startsWith(`${item.href}/`));

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={onClose}
                                aria-current={isActive ? "page" : undefined}
                                className={`group flex items-center justify-between rounded-2xl px-5 py-3.5 transition-all duration-300 ${
                                    isActive
                                        ? "border border-emerald-400/30 bg-gradient-to-r from-emerald-500/25 to-cyan-500/15"
                                        : "hover:bg-white/5"
                                }`}
                            >
                                <div className="flex items-center gap-4">
                                    <Icon
                                        aria-hidden="true"
                                        className={`h-5 w-5 ${
                                            isActive
                                                ? "text-emerald-400"
                                                : "text-slate-400 group-hover:text-white"
                                        }`}
                                    />

                                    <span
                                        className={`text-[15px] ${
                                            isActive
                                                ? "font-semibold text-white"
                                                : "text-slate-300"
                                        }`}
                                    >
                                        {item.name}
                                    </span>
                                </div>

                                {isActive && (
                                    <ChevronRight
                                        aria-hidden="true"
                                        className="h-4 w-4 text-emerald-400"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* ================= Bottom ================= */}

            <div className="mt-8 space-y-5">
                {/* AI / Broker Banner */}

                <div className="rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 p-5">
                    <div className="flex items-center gap-3">
                        <Crown className="text-yellow-400" aria-hidden="true" />
                        <h3 className="font-semibold">Portfolio Pro</h3>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-400">
                        Explore AI insights, portfolio analytics, and Groww
                        broker sync from your workspace.
                    </p>

                    <Link
                        href="/advisor"
                        onClick={onClose}
                        className="mt-5 block w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-center font-semibold text-white transition hover:opacity-90"
                    >
                        Open AI Advisor
                    </Link>
                </div>

                {/* User */}

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 text-lg font-bold">
                            {avatarInitial}
                        </div>

                        <div className="min-w-0">
                            <h4 className="truncate font-medium">
                                {displayName}
                            </h4>

                            <p className="truncate text-xs text-emerald-400">
                                {user?.email || "Active Session"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Sign out"
                        title="Sign out"
                        className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-red-400"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </aside>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <div className="hidden h-full lg:block">{sidebarContent}</div>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={onClose}
                        aria-hidden="true"
                    />
                    <div className="relative z-10 h-full">
                        {sidebarContent}
                    </div>
                </div>
            )}
        </>
    );
}

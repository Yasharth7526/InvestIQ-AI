"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Bell,
    ChevronDown,
    LogOut,
    Menu,
    Search,
    Settings,
    Wifi,
    WifiOff,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { searchCompanies } from "@/services/companies";
import { useDashboardStore } from "@/store/dashboardStore";
import { CompanySearchItem } from "@/types/company";

function isNseMarketOpen(): boolean {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === "weekday")?.value;
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

    if (weekday === "Sat" || weekday === "Sun") {
        return false;
    }

    const totalMinutes = hour * 60 + minute;
    return totalMinutes >= 9 * 60 + 15 && totalMinutes <= 15 * 60 + 30;
}

interface TopbarProps {
    onMenuClick?: () => void;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
    const router = useRouter();
    const { user, logout } = useAuth();
    const clearDashboard = useDashboardStore((state) => state.clearDashboard);

    const [query, setQuery] = useState("");
    const [results, setResults] = useState<CompanySearchItem[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [marketOpen, setMarketOpen] = useState<boolean>(false);

    const searchContainerRef = useRef<HTMLDivElement>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initialTimer = setTimeout(() => {
            setMarketOpen(isNseMarketOpen());
        }, 0);

        const interval = setInterval(() => {
            setMarketOpen(isNseMarketOpen());
        }, 60_000);

        return () => {
            clearTimeout(initialTimer);
            clearInterval(interval);
        };
    }, []);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                searchContainerRef.current &&
                !searchContainerRef.current.contains(event.target as Node)
            ) {
                setSearchOpen(false);
            }

            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(event.target as Node)
            ) {
                setUserMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const trimmed = query.trim();

        if (!trimmed) {
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                const items = await searchCompanies(trimmed, 8);
                if (!cancelled) {
                    setResults(items);
                }
            } catch (error) {
                console.error("Company search failed:", error);
                if (!cancelled) {
                    setResults([]);
                }
            } finally {
                if (!cancelled) {
                    setSearching(false);
                }
            }
        }, 250);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query]);

    function handleQueryChange(value: string) {
        setQuery(value);
        setSearchOpen(true);

        if (!value.trim()) {
            setResults([]);
            setSearching(false);
        } else {
            setSearching(true);
        }
    }

    function handleSelectCompany(symbol: string) {
        setSearchOpen(false);
        setQuery("");
        router.push(`/market/${encodeURIComponent(symbol)}`);
    }

    function handleLogout() {
        logout();
        clearDashboard();
        setUserMenuOpen(false);
        router.replace("/login");
    }

    const displayName = user?.username || "Investor";
    const avatarInitial = displayName.charAt(0).toUpperCase();

    return (
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-[#020817]/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-10 lg:py-5">
            {/* ================= LEFT ================= */}

            <div className="flex flex-1 items-center gap-3 sm:gap-5">
                {onMenuClick && (
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open navigation menu"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-slate-900 text-slate-300 hover:border-emerald-400/40 hover:text-white lg:hidden"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                )}

                {/* Search */}

                <div ref={searchContainerRef} className="relative w-full max-w-[430px]">
                    <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
                    />

                    <input
                        type="search"
                        value={query}
                        onFocus={() => setSearchOpen(true)}
                        onChange={(e) => handleQueryChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Escape") {
                                setSearchOpen(false);
                            } else if (e.key === "Enter" && results.length > 0) {
                                handleSelectCompany(results[0].symbol);
                            }
                        }}
                        enterKeyHint="search"
                        aria-label="Search stocks, ETFs, mutual funds"
                        placeholder="Search stocks, ETFs, mutual funds..."
                        className="h-12 w-full rounded-2xl border border-white/10 bg-slate-900 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
                    />

                    {searchOpen && query.trim().length > 0 && (
                        <div className="absolute left-0 right-0 top-14 z-50 max-h-80 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-2 shadow-2xl">
                            {searching ? (
                                <p className="px-4 py-3 text-sm text-slate-400">
                                    Searching market instruments...
                                </p>
                            ) : results.length === 0 ? (
                                <p className="px-4 py-3 text-sm text-slate-400">
                                    No matching stocks found for &ldquo;{query.trim()}&rdquo;
                                </p>
                            ) : (
                                results.map((item) => (
                                    <button
                                        key={`${item.exchange ?? "NSE"}-${item.symbol}`}
                                        type="button"
                                        onClick={() =>
                                            handleSelectCompany(item.symbol)
                                        }
                                        className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition hover:bg-slate-800"
                                    >
                                        <div className="min-w-0 pr-3">
                                            <p className="font-semibold text-white">
                                                {item.symbol}
                                            </p>
                                            <p className="truncate text-xs text-slate-400">
                                                {item.company_name}
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                                            {item.exchange || "NSE"}
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>
                    )}
                </div>

                {/* Market Status */}

                <div
                    className={`hidden items-center gap-3 rounded-2xl border px-4 py-2.5 md:flex ${
                        marketOpen
                            ? "border-emerald-400/20 bg-emerald-500/10"
                            : "border-white/10 bg-slate-900"
                    }`}
                >
                    {marketOpen ? (
                        <Wifi className="h-4 w-4 text-emerald-400" />
                    ) : (
                        <WifiOff className="h-4 w-4 text-slate-400" />
                    )}

                    <div>
                        <p className="text-xs text-slate-400">Market</p>
                        <p
                            className={`text-sm font-semibold ${
                                marketOpen
                                    ? "text-emerald-400"
                                    : "text-slate-300"
                            }`}
                        >
                            {marketOpen ? "NSE Open" : "NSE Closed"}
                        </p>
                    </div>
                </div>
            </div>

            {/* ================= RIGHT ================= */}

            <div className="flex items-center gap-3 sm:gap-4">
                {/* Watchlist / Alerts Shortcut */}

                <Link
                    href="/watchlist"
                    aria-label="Open Watchlist"
                    title="Watchlist"
                    className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-slate-900 transition hover:border-emerald-400/40 sm:flex"
                >
                    <Bell className="h-5 w-5 text-slate-300" />
                </Link>

                {/* User Menu */}

                <div ref={userMenuRef} className="relative">
                    <button
                        type="button"
                        onClick={() => setUserMenuOpen((prev) => !prev)}
                        aria-expanded={userMenuOpen}
                        className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900 px-3 py-2 transition hover:border-emerald-400/30 sm:gap-4 sm:px-4"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 font-bold text-white">
                            {avatarInitial}
                        </div>

                        <div className="hidden text-left sm:block">
                            <h4 className="text-sm font-semibold text-white">
                                {displayName}
                            </h4>
                            <p className="text-xs text-slate-400">
                                {user?.email || "Investor"}
                            </p>
                        </div>

                        <ChevronDown className="h-4 w-4 text-slate-400" />
                    </button>

                    {userMenuOpen && (
                        <div className="absolute right-0 top-16 z-50 w-52 rounded-2xl border border-white/10 bg-slate-900 p-2 shadow-2xl">
                            <Link
                                href="/settings"
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 transition hover:bg-slate-800"
                            >
                                <Settings className="h-4 w-4 text-slate-400" />
                                Account &amp; Broker Settings
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
                            >
                                <LogOut className="h-4 w-4" />
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    BrainCircuit,
    CheckCircle2,
    Send,
    ShieldCheck,
    Sparkles,
} from "lucide-react";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { getDashboard } from "@/services/dashboard";
import { getPortfolioAnalytics } from "@/services/portfolio";
import {
    DashboardResponse,
    PortfolioAnalyticsResponse,
} from "@/types/dashboard";

interface AdvisorMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
}

const SUGGESTED_PROMPTS = [
    "Analyze my concentration risk",
    "Review my sector diversification",
    "Summarize my portfolio health score",
    "Which holdings are winning or losing?",
];

function buildDeterministicReply(
    prompt: string,
    dashboard: DashboardResponse | null,
    analytics: PortfolioAnalyticsResponse | null
): string {
    if (!dashboard || !analytics) {
        return "Portfolio data is still loading or unavailable. Once your holdings load, I can break down your weights, sectors, and health score.";
    }

    const { health, allocation, sector_allocation, best_return, worst_return } =
        analytics;
    const summary = dashboard.portfolio_summary;
    const q = prompt.toLowerCase();

    if (allocation.length === 0) {
        return "You do not have any synced holdings yet. Connect your Groww account and sync holdings on the Portfolio or Settings page so I can analyze real positions.";
    }

    if (q.includes("concentration") || q.includes("risk")) {
        const largest = allocation[0];
        return `Your largest holding is ${largest.symbol} (${largest.weight.toFixed(2)}% of your portfolio, ₹${largest.current_value.toLocaleString("en-IN")}). Backend diversification rating is "${health.diversification}" with an overall health score of ${health.score}/100 (${health.rating}). Keeping any single position below 25–30% reduces single-asset concentration risk.`;
    }

    if (q.includes("sector") || q.includes("diversif")) {
        const sectors = Object.entries(sector_allocation).sort(
            (a, b) => b[1] - a[1]
        );
        const breakdown = sectors
            .map(([sec, pct]) => `${sec}: ${pct.toFixed(1)}%`)
            .join(", ");
        return `Across ${allocation.length} holding(s), your sector exposure is ${breakdown}. Diversification status is "${health.diversification}". Note: ETFs or instruments without sector metadata appear under "Unknown".`;
    }

    if (
        q.includes("win") ||
        q.includes("los") ||
        q.includes("perform") ||
        q.includes("gainer")
    ) {
        const bestText = best_return
            ? `Best return: ${best_return.symbol} (${best_return.pnl_percentage >= 0 ? "+" : ""}${best_return.pnl_percentage.toFixed(2)}%)`
            : "No best performer data";
        const worstText = worst_return
            ? `Weakest return: ${worst_return.symbol} (${worst_return.pnl_percentage >= 0 ? "+" : ""}${worst_return.pnl_percentage.toFixed(2)}%)`
            : "No weakest performer data";
        return `You currently have ${health.winning_positions} winning and ${health.losing_positions} losing position(s). ${bestText}. ${worstText}. Overall P&L is ₹${summary.total_pnl.toLocaleString("en-IN")} (${summary.total_pnl_percentage >= 0 ? "+" : ""}${summary.total_pnl_percentage.toFixed(2)}%).`;
    }

    return `Portfolio Snapshot — Invested: ₹${summary.total_investment.toLocaleString("en-IN")}, Current Value: ₹${summary.total_current_value.toLocaleString("en-IN")}, P&L: ₹${summary.total_pnl.toLocaleString("en-IN")} (${summary.total_pnl_percentage.toFixed(2)}%). Health Score: ${health.score}/100 (${health.rating}), Largest Holding Weight: ${health.largest_holding_weight.toFixed(1)}%. Ask about concentration risk, sector breakdown, or winners/losers—and once backend AI agents are connected, this workspace will stream deeper agent reasoning.`;
}

export default function AdvisorPage() {
    const { isAuthenticated } = useAuth();

    const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
    const [analytics, setAnalytics] =
        useState<PortfolioAnalyticsResponse | null>(null);
    const [loading, setLoading] = useState(true);

    const [input, setInput] = useState("");
    const msgCounterRef = useRef(0);
    const [messages, setMessages] = useState<AdvisorMessage[]>([
        {
            id: "welcome",
            role: "assistant",
            content:
                "Welcome to InvestIQ AI Advisor. Right now this workspace surfaces deterministic diagnostics from your live portfolio & analytics APIs and is ready to wire into your multi-agent backend once enabled.",
        },
    ]);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let cancelled = false;

        async function loadContext() {
            try {
                const [dashRes, analyticsRes] = await Promise.all([
                    getDashboard(),
                    getPortfolioAnalytics(),
                ]);
                if (!cancelled) {
                    setDashboard(dashRes);
                    setAnalytics(analyticsRes);
                }
            } catch (err) {
                console.error("Advisor context load failed:", err);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadContext();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    const insights = useMemo(() => {
        if (!analytics || !dashboard) return [];

        const list: {
            title: string;
            detail: string;
            tone: "good" | "warn";
        }[] = [];

        const largestWeight = analytics.health.largest_holding_weight;
        if (analytics.allocation.length === 0) {
            list.push({
                title: "No Portfolio Holdings Found",
                detail: "Sync your Groww holdings to generate concentration and sector diagnostics.",
                tone: "warn",
            });
            return list;
        }

        if (largestWeight > 35) {
            list.push({
                title: "High Concentration Risk",
                detail: `Your largest holding represents ${largestWeight.toFixed(1)}% of total value. Consider diversifying across additional holdings or sectors.`,
                tone: "warn",
            });
        } else {
            list.push({
                title: "Balanced Single-Stock Exposure",
                detail: `Largest holding weight is ${largestWeight.toFixed(1)}% (${analytics.health.diversification} diversification).`,
                tone: "good",
            });
        }

        const sectorCount = Object.keys(analytics.sector_allocation).filter(
            (s) => s !== "Unknown"
        ).length;

        list.push({
            title:
                sectorCount >= 3
                    ? "Multi-Sector Coverage"
                    : "Limited Sector Metadata",
            detail:
                sectorCount > 0
                    ? `Portfolio spans ${sectorCount} identified sector(s) across ${analytics.allocation.length} position(s).`
                    : "Holdings are currently ETFs or uncategorized symbols without sector tags.",
            tone: sectorCount >= 3 ? "good" : "warn",
        });

        list.push({
            title: `Rule-Based Health Score: ${analytics.health.score}/100`,
            detail: `Rating: ${analytics.health.rating} • ${analytics.health.winning_positions} winning vs ${analytics.health.losing_positions} losing position(s).`,
            tone: analytics.health.score >= 75 ? "good" : "warn",
        });

        return list;
    }, [analytics, dashboard]);

    function handleSend(text: string) {
        const trimmed = text.trim();
        if (!trimmed) return;

        msgCounterRef.current += 1;
        const userId = `u-${msgCounterRef.current}`;
        msgCounterRef.current += 1;
        const assistantId = `a-${msgCounterRef.current}`;

        const userMsg: AdvisorMessage = {
            id: userId,
            role: "user",
            content: trimmed,
        };

        const replyMsg: AdvisorMessage = {
            id: assistantId,
            role: "assistant",
            content: buildDeterministicReply(trimmed, dashboard, analytics),
        };

        setMessages((prev) => [...prev, userMsg, replyMsg]);
        setInput("");
    }

    return (
        <AppLayout>
            {/* ================= HEADER ================= */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-emerald-500/15 p-3">
                        <BrainCircuit className="h-6 w-6 text-emerald-400" />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold sm:text-4xl">
                            InvestIQ AI Advisor
                        </h1>
                        <p className="mt-1 text-slate-400">
                            Portfolio diagnostics backed by real holdings data —
                            ready for agent integration.
                        </p>
                    </div>
                </div>

                <span className="inline-flex items-center gap-2 self-start rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                    <Sparkles className="h-4 w-4" />
                    Agent Workspace Ready
                </span>
            </div>

            {/* ================= DIAGNOSTICS + CHAT ================= */}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Left: Live Diagnostics */}
                <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-5 w-5 text-cyan-400" />
                        <h2 className="text-xl font-bold">
                            Live Portfolio Diagnostics
                        </h2>
                    </div>

                    {loading ? (
                        <div className="flex min-h-[200px] items-center justify-center text-sm text-slate-400">
                            Evaluating portfolio metrics...
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {insights.map((item) => (
                                <div
                                    key={item.title}
                                    className="rounded-2xl border border-white/5 bg-slate-800/70 p-4"
                                >
                                    <div className="flex items-start gap-2.5">
                                        {item.tone === "good" ? (
                                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                        ) : (
                                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                        )}
                                        <div>
                                            <h3 className="text-sm font-semibold text-white">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-slate-400">
                                                {item.detail}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <Link
                                href="/portfolio"
                                className="mt-2 block w-full rounded-xl border border-white/10 py-2.5 text-center text-xs font-semibold text-slate-300 transition hover:border-emerald-400/40 hover:text-white"
                            >
                                Inspect Full Portfolio Breakdown →
                            </Link>
                        </div>
                    )}
                </div>

                {/* Right: Interactive Advisor Panel */}
                <div className="flex flex-col rounded-3xl border border-white/10 bg-slate-900 p-6 lg:col-span-2">
                    <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                        {SUGGESTED_PROMPTS.map((prompt) => (
                            <button
                                key={prompt}
                                type="button"
                                onClick={() => handleSend(prompt)}
                                className="rounded-xl border border-white/10 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-emerald-400/40 hover:text-white"
                            >
                                {prompt}
                            </button>
                        ))}
                    </div>

                    <div className="my-5 flex-1 space-y-4 overflow-y-auto pr-1 max-h-[420px]">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${
                                    msg.role === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                }`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                                        msg.role === "user"
                                            ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-white"
                                            : "border border-white/10 bg-slate-800/90 text-slate-200"
                                    }`}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend(input);
                        }}
                        className="flex gap-3 border-t border-white/10 pt-4"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about your portfolio concentration, sectors, or performance..."
                            aria-label="Ask InvestIQ AI"
                            className="h-12 flex-1 rounded-2xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400"
                        />

                        <button
                            type="submit"
                            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 text-sm font-semibold text-white transition hover:opacity-90"
                        >
                            <Send className="h-4 w-4" />
                            Ask
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}

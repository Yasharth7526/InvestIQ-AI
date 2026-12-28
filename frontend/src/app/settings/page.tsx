"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
    Link2,
    LogOut,
    RefreshCw,
    Settings,
    ShieldCheck,
    User as UserIcon,
} from "lucide-react";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { connectGroww, syncPortfolio } from "@/services/portfolio";
import { useDashboardStore } from "@/store/dashboardStore";

function extractApiError(err: unknown, fallback: string): string {
    if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        if (typeof detail === "string" && detail.trim()) {
            return detail;
        }
    }
    if (err instanceof Error && err.message) {
        return err.message;
    }
    return fallback;
}

export default function SettingsPage() {
    const router = useRouter();
    const { user, logout } = useAuth();
    const clearDashboard = useDashboardStore((state) => state.clearDashboard);

    const [connecting, setConnecting] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [brokerUserId, setBrokerUserId] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    async function handleConnectGroww() {
        setConnecting(true);
        setStatusMessage(null);

        try {
            const res = await connectGroww();
            setBrokerUserId(res.broker_user_id);
            setStatusMessage({
                type: "success",
                text: `${res.message} (Broker User ID: ${res.broker_user_id})`,
            });
        } catch (err: unknown) {
            setStatusMessage({
                type: "error",
                text: extractApiError(
                    err,
                    "Unable to connect Groww broker account."
                ),
            });
        } finally {
            setConnecting(false);
        }
    }

    async function handleSyncPortfolio() {
        setSyncing(true);
        setStatusMessage(null);

        try {
            const res = await syncPortfolio();
            setStatusMessage({
                type: "success",
                text: `${res.message} (${res.holdings_synced} holdings synchronized).`,
            });
        } catch (err: unknown) {
            setStatusMessage({
                type: "error",
                text: extractApiError(
                    err,
                    "Portfolio sync failed. Connect your Groww account first."
                ),
            });
        } finally {
            setSyncing(false);
        }
    }

    function handleLogout() {
        logout();
        clearDashboard();
        router.replace("/login");
    }

    const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

    return (
        <AppLayout>
            {/* ================= HEADER ================= */}

            <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-500/15 p-3">
                    <Settings className="h-6 w-6 text-emerald-400" />
                </div>

                <div>
                    <h1 className="text-3xl font-bold sm:text-4xl">Settings</h1>
                    <p className="mt-1 text-slate-400">
                        Manage your account profile, Groww broker integration,
                        and active session.
                    </p>
                </div>
            </div>

            {statusMessage && (
                <div
                    className={`rounded-2xl border px-5 py-3.5 text-sm ${
                        statusMessage.type === "success"
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                            : "border-red-500/25 bg-red-500/10 text-red-300"
                    }`}
                >
                    {statusMessage.text}
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* ================= ACCOUNT PROFILE ================= */}

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                        <div className="rounded-2xl bg-cyan-500/15 p-2.5">
                            <UserIcon className="h-5 w-5 text-cyan-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">
                                Account Profile
                            </h2>
                            <p className="text-xs text-slate-400">
                                Verified from /auth/me
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 space-y-4">
                        <div className="rounded-2xl bg-slate-800/70 p-4">
                            <p className="text-xs text-slate-400">User ID</p>
                            <p className="mt-1 font-semibold">
                                #{user?.id ?? "—"}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-slate-800/70 p-4">
                            <p className="text-xs text-slate-400">Username</p>
                            <p className="mt-1 font-semibold">
                                {user?.username ?? "—"}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-slate-800/70 p-4">
                            <p className="text-xs text-slate-400">
                                Email Address
                            </p>
                            <p className="mt-1 font-semibold">
                                {user?.email ?? "—"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ================= BROKER INTEGRATION ================= */}

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                        <div className="rounded-2xl bg-emerald-500/15 p-2.5">
                            <Link2 className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">
                                Groww Broker Integration
                            </h2>
                            <p className="text-xs text-slate-400">
                                Connect Groww and synchronize portfolio holdings
                            </p>
                        </div>
                    </div>

                    <p className="mt-5 text-sm leading-6 text-slate-400">
                        Use the controls below to connect or refresh your
                        Groww access token on the backend and import your latest
                        holdings into PostgreSQL.
                    </p>

                    {brokerUserId && (
                        <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                            Connected Broker User ID: {brokerUserId}
                        </div>
                    )}

                    <div className="mt-6 flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={handleConnectGroww}
                            disabled={connecting}
                            className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-5 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-50"
                        >
                            <Link2 className="h-4 w-4" />
                            {connecting
                                ? "Connecting Groww..."
                                : "Connect Groww Account"}
                        </button>

                        <button
                            type="button"
                            onClick={handleSyncPortfolio}
                            disabled={syncing}
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`}
                            />
                            {syncing
                                ? "Syncing Holdings..."
                                : "Sync Portfolio Holdings"}
                        </button>
                    </div>
                </div>
            </div>

            {/* ================= SESSION & ENVIRONMENT ================= */}

            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div className="rounded-2xl bg-slate-800 p-2.5">
                            <ShieldCheck className="h-5 w-5 text-emerald-400" />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold">
                                Session &amp; API Environment
                            </h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Backend Endpoint:{" "}
                                <code className="rounded bg-slate-800 px-2 py-0.5 text-xs text-cyan-300">
                                    {apiBaseUrl}
                                </code>
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                    </button>
                </div>
            </div>
        </AppLayout>
    );
}

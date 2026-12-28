"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowUpRight,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    X,
} from "lucide-react";

import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { searchCompanies } from "@/services/companies";
import {
    addTransaction,
    deleteTransaction,
    getTransactions,
} from "@/services/transactions";
import { CompanySearchItem } from "@/types/company";
import { Transaction } from "@/types/dashboard";

type TypeFilter = "ALL" | "BUY" | "SELL";
type SortOption = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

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

function getDefaultDateTimeLocal(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60_000);
    return local.toISOString().slice(0, 16);
}

export default function TransactionsPage() {
    const { isAuthenticated } = useAuth();

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [totalTransactions, setTotalTransactions] = useState(0);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
    const [searchText, setSearchText] = useState("");
    const [sortBy, setSortBy] = useState<SortOption>("date_desc");

    const [showForm, setShowForm] = useState(false);
    const [symbol, setSymbol] = useState("");
    const [exchange, setExchange] = useState<"NSE" | "BSE">("NSE");
    const [txType, setTxType] = useState<"BUY" | "SELL">("BUY");
    const [quantity, setQuantity] = useState("");
    const [price, setPrice] = useState("");
    const [charges, setCharges] = useState("0");
    const [taxes, setTaxes] = useState("0");
    const [txDate, setTxDate] = useState(() => getDefaultDateTimeLocal());
    const [brokerAccountId, setBrokerAccountId] = useState("1");

    const [suggestions, setSuggestions] = useState<CompanySearchItem[]>([]);
    const [searching, setSearching] = useState(false);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);
    const searchBoxRef = useRef<HTMLDivElement>(null);

    const [submitting, setSubmitting] = useState(false);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [actionMessage, setActionMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const loadTransactions = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        }

        try {
            const res = await getTransactions();
            setTransactions(res.transactions);
            setTotalTransactions(res.total_transactions);
            if (res.transactions.length > 0) {
                setBrokerAccountId(String(res.transactions[0].broker_account_id));
            }
            setError(null);
        } catch (err: unknown) {
            setError(extractApiError(err, "Unable to load transactions."));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let cancelled = false;

        async function initLoad() {
            try {
                const res = await getTransactions();
                if (!cancelled) {
                    setTransactions(res.transactions);
                    setTotalTransactions(res.total_transactions);
                    if (res.transactions.length > 0) {
                        setBrokerAccountId(
                            String(res.transactions[0].broker_account_id)
                        );
                    }
                    setError(null);
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    setError(
                        extractApiError(err, "Unable to load transactions.")
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        initLoad();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                searchBoxRef.current &&
                !searchBoxRef.current.contains(event.target as Node)
            ) {
                setSuggestionsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const trimmed = symbol.trim();
        if (!trimmed) {
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                const results = await searchCompanies(trimmed, 8);
                if (!cancelled) {
                    setSuggestions(results);
                }
            } catch (err) {
                console.error("Company search failed:", err);
                if (!cancelled) {
                    setSuggestions([]);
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
    }, [symbol]);

    function handleSymbolChange(value: string) {
        setSymbol(value);
        if (!value.trim()) {
            setSuggestions([]);
            setSearching(false);
            setSuggestionsOpen(false);
        } else {
            setSearching(true);
            setSuggestionsOpen(true);
        }
    }

    const computedTotal = useMemo(() => {
        const q = Number(quantity) || 0;
        const p = Number(price) || 0;
        const c = Number(charges) || 0;
        const t = Number(taxes) || 0;
        const gross = q * p;
        if (txType === "BUY") {
            return Math.max(0, gross + c + t);
        }
        return Math.max(0, gross - c - t);
    }, [quantity, price, charges, taxes, txType]);

    async function handleAddTransaction(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();
        setActionMessage(null);

        const q = Number(quantity);
        const p = Number(price);
        const c = Number(charges) || 0;
        const t = Number(taxes) || 0;
        const acctId = Number(brokerAccountId);

        if (!symbol.trim()) {
            setActionMessage({
                type: "error",
                text: "Stock symbol is required.",
            });
            return;
        }

        if (!Number.isFinite(q) || q <= 0 || !Number.isFinite(p) || p <= 0) {
            setActionMessage({
                type: "error",
                text: "Quantity and price must be positive numbers.",
            });
            return;
        }

        if (!Number.isInteger(acctId) || acctId <= 0) {
            setActionMessage({
                type: "error",
                text: "A valid positive Broker Account ID is required.",
            });
            return;
        }

        setSubmitting(true);

        try {
            const isoDate = txDate
                ? new Date(txDate).toISOString()
                : new Date().toISOString();

            await addTransaction({
                broker_account_id: acctId,
                symbol: symbol.trim().toUpperCase(),
                exchange,
                transaction_type: txType,
                quantity: q,
                price: p,
                charges: c,
                taxes: t,
                total_amount: Number(computedTotal.toFixed(2)),
                transaction_date: isoDate,
            });

            setSymbol("");
            setQuantity("");
            setPrice("");
            setCharges("0");
            setTaxes("0");
            setTxDate(getDefaultDateTimeLocal());
            setShowForm(false);
            setActionMessage({
                type: "success",
                text: "Transaction recorded successfully.",
            });
            await loadTransactions(true);
        } catch (err: unknown) {
            setActionMessage({
                type: "error",
                text: extractApiError(
                    err,
                    "Failed to add transaction. Ensure your broker account is connected."
                ),
            });
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(transactionId: number) {
        setDeletingId(transactionId);
        setActionMessage(null);

        try {
            const res = await deleteTransaction(transactionId);
            setTransactions((prev) =>
                prev.filter((item) => item.id !== transactionId)
            );
            setTotalTransactions((prev) => Math.max(0, prev - 1));
            setConfirmDeleteId(null);
            setActionMessage({
                type: "success",
                text: res.message,
            });
        } catch (err: unknown) {
            setActionMessage({
                type: "error",
                text: extractApiError(err, "Failed to delete transaction."),
            });
        } finally {
            setDeletingId(null);
        }
    }

    const summary = useMemo(() => {
        let buyVolume = 0;
        let sellVolume = 0;
        let totalFees = 0;

        for (const tx of transactions) {
            const kind = tx.transaction_type.toUpperCase();
            if (kind === "BUY") {
                buyVolume += tx.total_amount;
            } else if (kind === "SELL") {
                sellVolume += tx.total_amount;
            }
            totalFees += (tx.charges || 0) + (tx.taxes || 0);
        }

        return { buyVolume, sellVolume, totalFees };
    }, [transactions]);

    const visibleTransactions = useMemo(() => {
        const q = searchText.trim().toLowerCase();

        const filtered = transactions.filter((tx) => {
            const matchesType =
                typeFilter === "ALL" ||
                tx.transaction_type.toUpperCase() === typeFilter;

            const matchesQuery =
                !q ||
                tx.symbol.toLowerCase().includes(q) ||
                (tx.exchange || "").toLowerCase().includes(q);

            return matchesType && matchesQuery;
        });

        return [...filtered].sort((a, b) => {
            if (sortBy === "date_desc") {
                return (
                    new Date(b.transaction_date).getTime() -
                    new Date(a.transaction_date).getTime()
                );
            }
            if (sortBy === "date_asc") {
                return (
                    new Date(a.transaction_date).getTime() -
                    new Date(b.transaction_date).getTime()
                );
            }
            if (sortBy === "amount_desc") {
                return b.total_amount - a.total_amount;
            }
            return a.total_amount - b.total_amount;
        });
    }, [transactions, typeFilter, searchText, sortBy]);

    return (
        <AppLayout>
            {/* ================= HEADER ================= */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-emerald-500/15 p-3">
                        <ArrowLeftRight className="h-6 w-6 text-emerald-400" />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold sm:text-4xl">
                            Transactions
                        </h1>
                        <p className="mt-1 text-slate-400">
                            Complete trade ledger with BUY/SELL history, fees,
                            and manual entry.
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => loadTransactions(true)}
                        disabled={refreshing || loading}
                        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-emerald-400/40 hover:text-white disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setShowForm((prev) => !prev);
                            setActionMessage(null);
                        }}
                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                    >
                        {showForm ? (
                            <>
                                <X className="h-4 w-4" />
                                Close Form
                            </>
                        ) : (
                            <>
                                <Plus className="h-4 w-4" />
                                Add Transaction
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* ================= SUMMARY CARDS ================= */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <p className="text-sm text-slate-400">Total Trades</p>
                    <h2 className="mt-2 text-3xl font-bold">
                        {totalTransactions}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500">
                        Recorded orders
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <p className="text-sm text-slate-400">Total Bought</p>
                    <h2 className="mt-2 text-3xl font-bold text-emerald-400">
                        ₹
                        {summary.buyVolume.toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                        })}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500">
                        Cumulative BUY value
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <p className="text-sm text-slate-400">Total Sold</p>
                    <h2 className="mt-2 text-3xl font-bold text-cyan-400">
                        ₹
                        {summary.sellVolume.toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                        })}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500">
                        Cumulative SELL value
                    </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                    <p className="text-sm text-slate-400">Charges &amp; Taxes</p>
                    <h2 className="mt-2 text-3xl font-bold text-slate-200">
                        ₹
                        {summary.totalFees.toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                        })}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500">
                        Brokerage &amp; statutory fees
                    </p>
                </div>
            </div>

            {/* ================= ACTION BANNER ================= */}

            {actionMessage && (
                <div
                    className={`rounded-2xl border px-5 py-3.5 text-sm ${
                        actionMessage.type === "success"
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                            : "border-red-500/25 bg-red-500/10 text-red-300"
                    }`}
                >
                    {actionMessage.text}
                </div>
            )}

            {/* ================= ADD TRANSACTION FORM ================= */}

            {showForm && (
                <div className="rounded-3xl border border-emerald-400/20 bg-slate-900 p-6 sm:p-7">
                    <h2 className="text-xl font-bold">Record Transaction</h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Add a manual BUY or SELL trade to your ledger.
                    </p>

                    <form
                        onSubmit={handleAddTransaction}
                        className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        {/* Symbol */}
                        <div ref={searchBoxRef} className="relative">
                            <label
                                htmlFor="tx-symbol"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Symbol
                            </label>
                            <input
                                id="tx-symbol"
                                type="text"
                                required
                                value={symbol}
                                onFocus={() => {
                                    if (symbol.trim()) setSuggestionsOpen(true);
                                }}
                                onChange={(e) =>
                                    handleSymbolChange(e.target.value)
                                }
                                placeholder="e.g. RELIANCE"
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            />
                            {suggestionsOpen && symbol.trim().length > 0 && (
                                <div className="absolute left-0 right-0 top-[76px] z-40 max-h-56 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-2 shadow-2xl">
                                    {searching ? (
                                        <p className="px-3 py-2 text-xs text-slate-400">
                                            Searching...
                                        </p>
                                    ) : suggestions.length === 0 ? (
                                        <p className="px-3 py-2 text-xs text-slate-400">
                                            No match—symbol will be submitted as
                                            typed.
                                        </p>
                                    ) : (
                                        suggestions.map((item) => (
                                            <button
                                                key={`${item.exchange ?? "NSE"}-${item.symbol}`}
                                                type="button"
                                                onClick={() => {
                                                    setSymbol(item.symbol);
                                                    setExchange(
                                                        item.exchange === "BSE"
                                                            ? "BSE"
                                                            : "NSE"
                                                    );
                                                    setSuggestionsOpen(false);
                                                }}
                                                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-800"
                                            >
                                                <span className="font-semibold text-white">
                                                    {item.symbol}
                                                </span>
                                                <span className="truncate pl-2 text-xs text-slate-400">
                                                    {item.company_name}
                                                </span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Exchange */}
                        <div>
                            <label
                                htmlFor="tx-exchange"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Exchange
                            </label>
                            <select
                                id="tx-exchange"
                                value={exchange}
                                onChange={(e) =>
                                    setExchange(
                                        e.target.value as "NSE" | "BSE"
                                    )
                                }
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            >
                                <option value="NSE">NSE</option>
                                <option value="BSE">BSE</option>
                            </select>
                        </div>

                        {/* Type */}
                        <div>
                            <label
                                htmlFor="tx-type"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Type
                            </label>
                            <select
                                id="tx-type"
                                value={txType}
                                onChange={(e) =>
                                    setTxType(e.target.value as "BUY" | "SELL")
                                }
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            >
                                <option value="BUY">BUY</option>
                                <option value="SELL">SELL</option>
                            </select>
                        </div>

                        {/* Broker Account ID */}
                        <div>
                            <label
                                htmlFor="tx-broker-id"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Broker Account ID
                            </label>
                            <input
                                id="tx-broker-id"
                                type="number"
                                min="1"
                                step="1"
                                required
                                value={brokerAccountId}
                                onChange={(e) =>
                                    setBrokerAccountId(e.target.value)
                                }
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            />
                        </div>

                        {/* Quantity */}
                        <div>
                            <label
                                htmlFor="tx-quantity"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Quantity
                            </label>
                            <input
                                id="tx-quantity"
                                type="number"
                                min="0.0001"
                                step="any"
                                required
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                placeholder="e.g. 10"
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            />
                        </div>

                        {/* Price */}
                        <div>
                            <label
                                htmlFor="tx-price"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Price (₹)
                            </label>
                            <input
                                id="tx-price"
                                type="number"
                                min="0.01"
                                step="any"
                                required
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="e.g. 2450.50"
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            />
                        </div>

                        {/* Charges */}
                        <div>
                            <label
                                htmlFor="tx-charges"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Brokerage / Charges (₹)
                            </label>
                            <input
                                id="tx-charges"
                                type="number"
                                min="0"
                                step="any"
                                value={charges}
                                onChange={(e) => setCharges(e.target.value)}
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            />
                        </div>

                        {/* Taxes */}
                        <div>
                            <label
                                htmlFor="tx-taxes"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Taxes (₹)
                            </label>
                            <input
                                id="tx-taxes"
                                type="number"
                                min="0"
                                step="any"
                                value={taxes}
                                onChange={(e) => setTaxes(e.target.value)}
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            />
                        </div>

                        {/* Date */}
                        <div className="sm:col-span-2">
                            <label
                                htmlFor="tx-date"
                                className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400"
                            >
                                Transaction Date &amp; Time
                            </label>
                            <input
                                id="tx-date"
                                type="datetime-local"
                                required
                                value={txDate}
                                onChange={(e) => setTxDate(e.target.value)}
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none focus:border-emerald-400"
                            />
                        </div>

                        {/* Calculated Total & Submit */}
                        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-800/70 px-4 py-3 sm:col-span-2 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-xs text-slate-400">
                                    Net Total Amount
                                </p>
                                <p className="text-xl font-bold text-emerald-400">
                                    ₹
                                    {computedTotal.toLocaleString("en-IN", {
                                        maximumFractionDigits: 2,
                                    })}
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60 sm:mt-0"
                            >
                                <Plus className="h-4 w-4" />
                                {submitting
                                    ? "Saving..."
                                    : "Save Transaction"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ================= TRANSACTIONS LEDGER ================= */}

            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-7">
                <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        {(["ALL", "BUY", "SELL"] as const).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setTypeFilter(tab)}
                                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                                    typeFilter === tab
                                        ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:w-64">
                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500"
                            />
                            <input
                                type="search"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search symbol..."
                                aria-label="Search transactions by symbol"
                                className="h-10 w-full rounded-xl border border-white/10 bg-[#0B1220] pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400"
                            />
                        </div>

                        <select
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(e.target.value as SortOption)
                            }
                            aria-label="Sort transactions"
                            className="h-10 rounded-xl border border-white/10 bg-[#0B1220] px-3 text-sm text-slate-200 outline-none focus:border-emerald-400"
                        >
                            <option value="date_desc">Date: Newest First</option>
                            <option value="date_asc">Date: Oldest First</option>
                            <option value="amount_desc">
                                Amount: High to Low
                            </option>
                            <option value="amount_asc">
                                Amount: Low to High
                            </option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl bg-slate-800/50">
                        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
                        <p className="mt-4 text-sm text-slate-400">
                            Loading transactions...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
                        <p className="font-semibold text-red-400">
                            Unable to load transactions
                        </p>
                        <p className="mt-2 text-sm text-slate-400">{error}</p>
                        <button
                            type="button"
                            onClick={() => loadTransactions(true)}
                            className="mt-5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                        >
                            Retry
                        </button>
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl bg-slate-800/50 p-6 text-center">
                        <ArrowLeftRight className="h-12 w-12 text-slate-600" />
                        <h3 className="mt-4 text-lg font-semibold">
                            No transactions recorded yet
                        </h3>
                        <p className="mt-2 max-w-md text-sm text-slate-400">
                            Click &ldquo;Add Transaction&rdquo; above to log
                            your BUY and SELL activity.
                        </p>
                    </div>
                ) : visibleTransactions.length === 0 ? (
                    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl bg-slate-800/50 p-6 text-center">
                        <p className="font-medium text-slate-300">
                            No transactions match your current filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px]">
                            <thead>
                                <tr className="border-b border-white/10 text-left text-sm text-slate-400">
                                    <th className="pb-4">Date</th>
                                    <th className="pb-4">Instrument</th>
                                    <th className="pb-4">Type</th>
                                    <th className="pb-4">Qty</th>
                                    <th className="pb-4">Price</th>
                                    <th className="pb-4">Charges &amp; Taxes</th>
                                    <th className="pb-4">Total Amount</th>
                                    <th className="pb-4 text-right">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleTransactions.map((tx) => {
                                    const isBuy =
                                        tx.transaction_type.toUpperCase() ===
                                        "BUY";
                                    const fees =
                                        (tx.charges || 0) + (tx.taxes || 0);
                                    const isConfirming =
                                        confirmDeleteId === tx.id;
                                    const isDeleting = deletingId === tx.id;

                                    return (
                                        <tr
                                            key={tx.id}
                                            className="border-b border-white/5 transition hover:bg-slate-800/40"
                                        >
                                            <td className="py-4 text-sm text-slate-300">
                                                {new Date(
                                                    tx.transaction_date
                                                ).toLocaleDateString("en-IN", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </td>

                                            <td>
                                                <Link
                                                    href={`/market/${encodeURIComponent(tx.symbol)}`}
                                                    className="font-semibold text-white hover:text-emerald-400"
                                                >
                                                    {tx.symbol}
                                                </Link>
                                                <p className="text-xs text-slate-500">
                                                    {tx.exchange || "NSE"}
                                                </p>
                                            </td>

                                            <td>
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold ${
                                                        isBuy
                                                            ? "bg-emerald-500/15 text-emerald-400"
                                                            : "bg-red-500/15 text-red-400"
                                                    }`}
                                                >
                                                    {isBuy ? (
                                                        <ArrowDownLeft className="h-3.5 w-3.5" />
                                                    ) : (
                                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                                    )}
                                                    {isBuy ? "BUY" : "SELL"}
                                                </span>
                                            </td>

                                            <td>{tx.quantity}</td>

                                            <td>
                                                ₹
                                                {tx.price.toLocaleString(
                                                    "en-IN",
                                                    {
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>

                                            <td className="text-sm text-slate-400">
                                                ₹
                                                {fees.toLocaleString("en-IN", {
                                                    maximumFractionDigits: 2,
                                                })}
                                            </td>

                                            <td className="font-semibold">
                                                ₹
                                                {tx.total_amount.toLocaleString(
                                                    "en-IN",
                                                    {
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>

                                            <td className="text-right">
                                                {isConfirming ? (
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    tx.id
                                                                )
                                                            }
                                                            disabled={
                                                                isDeleting
                                                            }
                                                            className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
                                                        >
                                                            {isDeleting
                                                                ? "Deleting..."
                                                                : "Confirm"}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setConfirmDeleteId(
                                                                    null
                                                                )
                                                            }
                                                            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setConfirmDeleteId(
                                                                tx.id
                                                            )
                                                        }
                                                        aria-label={`Delete transaction ${tx.id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Delete
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

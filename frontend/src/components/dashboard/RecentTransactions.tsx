"use client";

const transactions = [
    {
        stock: "Reliance",
        type: "BUY",
        amount: "₹28,200",
        date: "Today",
    },
    {
        stock: "TCS",
        type: "SELL",
        amount: "₹16,500",
        date: "Yesterday",
    },
    {
        stock: "Infosys",
        type: "BUY",
        amount: "₹12,450",
        date: "2 Days Ago",
    },
];

export default function RecentTransactions() {
    return (
        <div className="rounded-3xl border border-white/10 bg-slate-900 p-7">

            <h2 className="text-2xl font-bold">
                Recent Transactions
            </h2>

            <p className="mb-6 mt-1 text-slate-400">
                Latest activity
            </p>

            <div className="space-y-4">

                {transactions.map((item) => (

                    <div
                        key={item.stock + item.date}
                        className="flex items-center justify-between rounded-2xl bg-slate-800 p-4"
                    >

                        <div>

                            <h3 className="font-semibold">
                                {item.stock}
                            </h3>

                            <p className="text-sm text-slate-400">
                                {item.date}
                            </p>

                        </div>

                        <div className="text-right">

                            <p
                                className={`font-semibold ${
                                    item.type === "BUY"
                                        ? "text-emerald-400"
                                        : "text-red-400"
                                }`}
                            >
                                {item.type}
                            </p>

                            <p className="text-sm text-slate-400">
                                {item.amount}
                            </p>

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}
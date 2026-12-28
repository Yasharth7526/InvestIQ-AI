"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
    const router = useRouter();

    useEffect(() => {
        const token =
            typeof window !== "undefined"
                ? localStorage.getItem("access_token")
                : null;

        if (token) {
            router.replace("/dashboard");
        } else {
            router.replace("/login");
        }
    }, [router]);

    return (
        <main className="flex h-screen items-center justify-center bg-[#020817] text-white">
            <div className="text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
                <p className="mt-4 text-sm text-slate-400">
                    Loading InvestIQ-AI...
                </p>
            </div>
        </main>
    );
}

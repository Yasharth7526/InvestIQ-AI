"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/hooks/useAuth";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const router = useRouter();
    const { isAuthenticated, isLoading, loadUser } = useAuth();
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        let active = true;

        async function verifyAuth() {
            const token =
                typeof window !== "undefined"
                    ? localStorage.getItem("access_token")
                    : null;

            if (!token) {
                router.replace("/login");
                return;
            }

            if (!isAuthenticated) {
                await loadUser();
            }

            if (active) {
                setChecked(true);
            }
        }

        verifyAuth();

        return () => {
            active = false;
        };
    }, [isAuthenticated, loadUser, router]);

    useEffect(() => {
        if (!checked || isLoading) {
            return;
        }

        const token =
            typeof window !== "undefined"
                ? localStorage.getItem("access_token")
                : null;

        if (!token || !isAuthenticated) {
            router.replace("/login");
        }
    }, [checked, isAuthenticated, isLoading, router]);

    if (!isAuthenticated || (!checked && isLoading)) {
        return (
            <main className="flex h-screen items-center justify-center bg-[#020817] text-white">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
                    <p className="mt-4 text-sm text-slate-400">
                        Verifying your session...
                    </p>
                </div>
            </main>
        );
    }

    return <>{children}</>;
}

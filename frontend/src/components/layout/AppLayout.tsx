"use client";

import { useState } from "react";

import ProtectedRoute from "@/components/layout/ProtectedRoute";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";

interface AppLayoutProps {
    children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <ProtectedRoute>
            <main className="flex h-screen overflow-hidden bg-[#020817] text-white">
                <Sidebar
                    mobileOpen={mobileMenuOpen}
                    onClose={() => setMobileMenuOpen(false)}
                />

                <section className="flex flex-1 flex-col overflow-hidden">
                    <Topbar onMenuClick={() => setMobileMenuOpen(true)} />

                    <div className="flex-1 space-y-8 overflow-y-auto p-4 sm:p-6 lg:p-8">
                        {children}
                    </div>
                </section>
            </main>
        </ProtectedRoute>
    );
}

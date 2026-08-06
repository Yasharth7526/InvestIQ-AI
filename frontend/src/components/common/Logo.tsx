"use client";

// =====================================================
// IMPORTS
// =====================================================

import { TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

// =====================================================
// COMPONENT
// =====================================================

export default function Logo() {
    return (
        <motion.div
            initial={{ opacity: 0, y: -25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="flex items-center gap-4"
        >
            {/* =====================================================
                ICON
            ====================================================== */}

            <div
                className="
                    flex
                    h-16
                    w-16
                    items-center
                    justify-center
                    rounded-2xl
                    bg-gradient-to-br
                    from-emerald-500
                    via-green-400
                    to-cyan-500
                    shadow-[0_0_35px_rgba(16,185,129,.35)]
                "
            >
                <TrendingUp className="h-9 w-9 text-white" />
            </div>

            {/* =====================================================
                TEXT
            ====================================================== */}

            <div>

                <h1 className="text-3xl font-black tracking-tight text-white">
                    InvestIQ
                    <span className="text-emerald-400">-AI</span>
                </h1>

                <p className="mt-1 text-xs uppercase tracking-[0.35em] text-slate-400">
                    Smart Investing Platform
                </p>

            </div>

        </motion.div>
    );
}
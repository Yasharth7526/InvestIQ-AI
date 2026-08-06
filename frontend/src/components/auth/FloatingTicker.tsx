"use client";

import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";

interface Props {
    title: string;
    value: string;
}

export default function FloatingTicker({
    title,
    value,
}: Props) {

    return (
        <motion.div

            animate={{
                y: [0, -12, 0],
            }}

            transition={{
                duration: 4,
                repeat: Infinity,
            }}

            className="
            rounded-2xl
            border
            border-white/10
            bg-slate-900/70
            px-5
            py-4
            backdrop-blur-2xl
            shadow-xl
            "

        >

            <div className="flex items-center gap-2">

                <TrendingUp
                    size={18}
                    className="text-emerald-400"
                />

                <span className="text-xs text-slate-400">
                    {title}
                </span>

            </div>

            <h2 className="mt-2 text-xl font-bold text-emerald-400">
                {value}
            </h2>

        </motion.div>
    );

}
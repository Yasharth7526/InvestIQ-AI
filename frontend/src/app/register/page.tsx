"use client";

import { motion } from "framer-motion";
import { Activity, BrainCircuit, ShieldCheck } from "lucide-react";

import BackgroundEffects from "@/components/auth/BackgroundEffects";
import FeatureCard from "@/components/auth/FeatureCard";
import HeroGraph from "@/components/auth/HeroGraph";
import RegisterForm from "@/components/auth/RegisterForm";
import Logo from "@/components/common/Logo";

export default function RegisterPage() {
    return (
        <main className="relative min-h-screen overflow-hidden bg-[#020817]">
            <BackgroundEffects />
            <HeroGraph />

            <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1850px] flex-col items-center justify-center gap-12 px-6 py-12 lg:flex-row lg:px-20">
                <motion.section
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7 }}
                    className="hidden w-[60%] flex-col justify-center pr-16 lg:flex"
                >
                    <Logo />

                    <p className="mt-10 text-sm font-bold uppercase tracking-[0.45em] text-emerald-400">
                        Next Generation AI Investing
                    </p>

                    <h1 className="mt-5 text-[76px] font-black leading-[0.95] text-white xl:text-[88px]">
                        Invest
                        <br />
                        Smarter.
                        <br />
                        <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                            Grow Your Wealth.
                        </span>
                    </h1>

                    <p className="mt-8 max-w-[760px] text-[22px] leading-10 text-slate-400">
                        Connect your portfolio, track live market movements,
                        monitor transactions, and unlock intelligent portfolio
                        analytics in one unified terminal.
                    </p>

                    <div className="mt-16 grid grid-cols-3 gap-8">
                        <FeatureCard
                            icon={Activity}
                            title="Live Market"
                            description="Track stocks, ETFs & mutual funds in real time."
                        />

                        <FeatureCard
                            icon={BrainCircuit}
                            title="AI Advisor"
                            description="Receive intelligent portfolio analysis and diversification insights."
                        />

                        <FeatureCard
                            icon={ShieldCheck}
                            title="Secure Investing"
                            description="Enterprise-grade authentication with encrypted security."
                        />
                    </div>
                </motion.section>

                <motion.section
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="flex w-full justify-center lg:w-[40%]"
                >
                    <RegisterForm />
                </motion.section>
            </div>
        </main>
    );
}

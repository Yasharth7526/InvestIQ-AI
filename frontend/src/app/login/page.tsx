"use client";

import { motion } from "framer-motion";

import Logo from "@/components/common/Logo";
import LoginForm from "@/components/auth/LoginForm";
import FeatureCard from "@/components/auth/FeatureCard";
import BackgroundEffects from "@/components/auth/BackgroundEffects";
import HeroGraph from "@/components/auth/HeroGraph";

import {
    Activity,
    BrainCircuit,
    ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
    return (
        <main className="relative h-screen overflow-hidden bg-[#020817]">

            {/* Background */}
            <BackgroundEffects />
            <HeroGraph />

            {/* Main Layout */}
            <div className="relative z-10 mx-auto flex h-screen w-full max-w-[1850px] items-center px-20">

                {/* LEFT SECTION */}

                <motion.section
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7 }}
                    className="flex w-[60%] flex-col justify-center pr-16"
                >

                    <Logo />

                    <p className="mt-10 text-sm font-bold uppercase tracking-[0.45em] text-emerald-400">
                        Next Generation AI Investing
                    </p>

                    <h1 className="mt-5 text-[88px] font-black leading-[0.92] text-white">

                        Invest

                        <br />

                        Smarter.

                        <br />

                        <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                            Grow Your Wealth.
                        </span>

                    </h1>

                    <p className="mt-8 max-w-[760px] text-[22px] leading-10 text-slate-400">

                        AI-powered portfolio analytics,
                        intelligent investment recommendations,
                        live market monitoring,
                        portfolio tracking and personalized insights —
                        everything you need to invest confidently.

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
                            description="Receive intelligent buy, sell and portfolio recommendations."
                        />

                        <FeatureCard
                            icon={ShieldCheck}
                            title="Secure Investing"
                            description="Enterprise-grade authentication with encrypted security."
                        />

                    </div>

                </motion.section>

                {/* RIGHT SECTION */}

                <motion.section
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.7,
                        delay: 0.2,
                    }}
                    className="flex w-[40%] justify-center"
                >

                    <LoginForm />

                </motion.section>

            </div>

        </main>
    );
}
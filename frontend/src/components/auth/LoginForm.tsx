"use client";

// =====================================================
// IMPORTS
// =====================================================

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";

import {
    ArrowRight,
    Eye,
    EyeOff,
    Lock,
    User,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { LoginRequest } from "@/types/auth";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// =====================================================
// COMPONENT
// =====================================================

export default function LoginForm() {

    // =====================================================
    // ROUTER & AUTH
    // =====================================================

    const router = useRouter();
    const { login } = useAuth();

    // =====================================================
    // STATES
    // =====================================================

    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // =====================================================
    // FORM
    // =====================================================

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<LoginRequest>();

    // =====================================================
    // LOGIN
    // =====================================================

    async function onSubmit(data: LoginRequest) {

        try {

            setError("");

            await login(data);

            router.push("/dashboard");

        } catch {

            setError("Invalid username or password.");

        }

    }

    // =====================================================
    // UI
    // =====================================================

    return (

        <motion.div

            initial={{
                opacity: 0,
                scale: 0.95,
            }}

            animate={{
                opacity: 1,
                scale: 1,
            }}

            transition={{
                duration: 0.6,
            }}

            whileHover={{
                y: -4,
            }}

        >

            <Card

                className="
                    rounded-[34px]
                    border
                    border-white/5
                    bg-slate-900/80
                    backdrop-blur-3xl
                    shadow-[0_25px_80px_rgba(0,0,0,.65)]
                "

            >

                <CardContent className="p-9">

                    {/* =====================================================
                        HEADER
                    ====================================================== */}

                    <div className="text-center">

                        <div

                            className="
                                mx-auto
                                flex
                                h-20
                                w-20
                                items-center
                                justify-center
                                rounded-full
                                bg-gradient-to-br
                                from-emerald-500
                                to-cyan-500
                            "

                        >

                            <Lock className="h-8 w-8 text-white" />

                        </div>

                        <h1 className="mt-8 text-3xl font-bold text-white">

                            Welcome Back

                        </h1>

                        <p className="mt-2 text-sm uppercase tracking-[0.25em] text-emerald-400">

                            Secure Login

                        </p>

                        <p className="mt-3 text-slate-400">

                            Continue your investing journey

                        </p>

                    </div>

                    {/* =====================================================
                        LOGIN FORM
                    ====================================================== */}

                    <form

                        onSubmit={handleSubmit(onSubmit)}

                        className="mt-8 space-y-5"

                    >

                        {/* USERNAME */}

                        <div>

                            <label className="mb-2 block text-sm text-slate-300">

                                Username

                            </label>

                            <div className="relative">

                                <User

                                    size={18}

                                    className="absolute left-4 top-4 text-slate-500"

                                />

                                <Input

                                    placeholder="Enter username"

                                    className="
                                        h-14
                                        rounded-xl
                                        border-slate-700
                                        bg-[#111827]
                                        pl-12
                                        text-white
                                        focus:border-emerald-400
                                        focus:ring-4
                                        focus:ring-emerald-500/15
                                    "

                                    {...register("username", {

                                        required: "Username is required",

                                    })}

                                />

                            </div>

                            {errors.username && (

                                <p className="mt-2 text-sm text-red-400">

                                    {errors.username.message}

                                </p>

                            )}

                        </div>

                        {/* PASSWORD */}

                        <div>

                            <label className="mb-2 block text-sm text-slate-300">

                                Password

                            </label>

                            <div className="relative">

                                <Lock

                                    size={18}

                                    className="absolute left-4 top-4 text-slate-500"

                                />

                                <Input

                                    type={showPassword ? "text" : "password"}

                                    placeholder="Enter password"

                                    className="
                                        h-14
                                        rounded-xl
                                        border-slate-700
                                        bg-[#111827]
                                        pl-12
                                        pr-12
                                        text-white
                                        focus:border-emerald-400
                                        focus:ring-4
                                        focus:ring-emerald-500/15
                                    "

                                    {...register("password", {

                                        required: "Password is required",

                                    })}

                                />

                                <button

                                    type="button"

                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }

                                    className="absolute right-4 top-4 text-slate-500 hover:text-white"

                                >

                                    {

                                        showPassword

                                            ? <EyeOff size={18} />

                                            : <Eye size={18} />

                                    }

                                </button>

                            </div>

                            {errors.password && (

                                <p className="mt-2 text-sm text-red-400">

                                    {errors.password.message}

                                </p>

                            )}

                        </div>

                        {/* REMEMBER ME */}

                        <div className="flex items-center justify-between">

                            <label className="flex items-center gap-2 text-sm text-slate-400">

                                <input

                                    type="checkbox"

                                    className="accent-emerald-500"

                                />

                                Remember me

                            </label>

                            <button

                                type="button"

                                className="text-sm text-emerald-400 hover:text-emerald-300"

                            >

                                Forgot Password?

                            </button>

                        </div>

                        {/* ERROR */}

                        {

                            error && (

                                <div

                                    className="
                                        rounded-xl
                                        border
                                        border-red-500/20
                                        bg-red-500/10
                                        p-3
                                        text-sm
                                        text-red-400
                                    "

                                >

                                    {error}

                                </div>

                            )

                        }

                        {/* SIGN IN BUTTON */}

                        <Button

                            type="submit"

                            disabled={isSubmitting}

                            className="
                                group
                                relative
                                h-14
                                w-full
                                overflow-hidden
                                rounded-xl
                                bg-gradient-to-r
                                from-emerald-500
                                via-green-500
                                to-cyan-500
                                text-base
                                font-semibold
                                transition-all
                                duration-300
                                hover:shadow-[0_0_40px_rgba(16,185,129,.45)]
                                active:scale-[0.99]
                            "

                        >

                            {

                                isSubmitting

                                    ? "Signing In..."

                                    : (

                                        <div className="flex items-center justify-center gap-2">

                                            <span>Sign In</span>

                                            <ArrowRight

                                                size={18}

                                                className="transition-transform duration-300 group-hover:translate-x-1"

                                            />

                                        </div>

                                    )

                            }

                        </Button>

                    </form>

                    {/* =====================================================
                        FOOTER
                    ====================================================== */}

                    <div className="mt-8 text-center text-sm text-slate-400">

                        New to InvestIQ-AI?

                        <Link

                            href="/register"

                            className="ml-2 font-semibold text-emerald-400 hover:text-emerald-300"

                        >

                            Create Account

                        </Link>

                    </div>

                </CardContent>

            </Card>

        </motion.div>

    );

}
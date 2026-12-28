"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";

import {
    ArrowRight,
    Eye,
    EyeOff,
    Lock,
    Mail,
    User,
    UserPlus,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { RegisterRequest } from "@/types/auth";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function RegisterForm() {
    const router = useRouter();
    const { register: registerUser } = useAuth();

    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterRequest>();

    async function onSubmit(data: RegisterRequest) {
        try {
            setError("");
            await registerUser(data);
            router.push("/login");
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                const detail = err.response?.data?.detail;
                if (typeof detail === "string") {
                    setError(detail);
                    return;
                }
            }
            setError("Unable to create account. Please check your details.");
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -4 }}
            className="w-full max-w-[460px]"
        >
            <Card className="rounded-[34px] border border-white/5 bg-slate-900/80 shadow-[0_25px_80px_rgba(0,0,0,.65)] backdrop-blur-3xl">
                <CardContent className="p-9">
                    <div className="text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500">
                            <UserPlus className="h-8 w-8 text-white" />
                        </div>

                        <h1 className="mt-8 text-3xl font-bold text-white">
                            Create Account
                        </h1>

                        <p className="mt-2 text-sm uppercase tracking-[0.25em] text-emerald-400">
                            Start Smart Investing
                        </p>

                        <p className="mt-3 text-slate-400">
                            Build your personal portfolio workspace
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="mt-8 space-y-5"
                    >
                        {/* USERNAME */}
                        <div>
                            <label
                                htmlFor="register-username"
                                className="mb-2 block text-sm text-slate-300"
                            >
                                Username
                            </label>

                            <div className="relative">
                                <User
                                    size={18}
                                    aria-hidden="true"
                                    className="absolute left-4 top-4 text-slate-500"
                                />

                                <Input
                                    id="register-username"
                                    type="text"
                                    autoComplete="username"
                                    spellCheck={false}
                                    autoCapitalize="none"
                                    enterKeyHint="next"
                                    placeholder="Choose a username"
                                    className="h-14 rounded-xl border-slate-700 bg-[#111827] pl-12 text-white focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/15"
                                    {...register("username", {
                                        required: "Username is required",
                                        minLength: {
                                            value: 3,
                                            message:
                                                "Username must be at least 3 characters",
                                        },
                                        maxLength: {
                                            value: 50,
                                            message:
                                                "Username must be 50 characters or fewer",
                                        },
                                    })}
                                />
                            </div>

                            {errors.username && (
                                <p className="mt-2 text-sm text-red-400">
                                    {errors.username.message}
                                </p>
                            )}
                        </div>

                        {/* EMAIL */}
                        <div>
                            <label
                                htmlFor="register-email"
                                className="mb-2 block text-sm text-slate-300"
                            >
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    aria-hidden="true"
                                    className="absolute left-4 top-4 text-slate-500"
                                />

                                <Input
                                    id="register-email"
                                    type="email"
                                    autoComplete="email"
                                    spellCheck={false}
                                    enterKeyHint="next"
                                    placeholder="you@example.com"
                                    className="h-14 rounded-xl border-slate-700 bg-[#111827] pl-12 text-white focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/15"
                                    {...register("email", {
                                        required: "Email is required",
                                    })}
                                />
                            </div>

                            {errors.email && (
                                <p className="mt-2 text-sm text-red-400">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* PASSWORD */}
                        <div>
                            <label
                                htmlFor="register-password"
                                className="mb-2 block text-sm text-slate-300"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={18}
                                    aria-hidden="true"
                                    className="absolute left-4 top-4 text-slate-500"
                                />

                                <Input
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="new-password"
                                    enterKeyHint="done"
                                    placeholder="Minimum 8 characters"
                                    className="h-14 rounded-xl border-slate-700 bg-[#111827] pl-12 pr-12 text-white focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/15"
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: {
                                            value: 8,
                                            message:
                                                "Password must be at least 8 characters",
                                        },
                                        maxLength: {
                                            value: 128,
                                            message:
                                                "Password must be 128 characters or fewer",
                                        },
                                    })}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-4 top-4 text-slate-500 hover:text-white"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>

                            {errors.password && (
                                <p className="mt-2 text-sm text-red-400">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        {error && (
                            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="group relative h-14 w-full overflow-hidden rounded-xl bg-gradient-to-r from-emerald-500 via-green-500 to-cyan-500 text-base font-semibold transition-all duration-300 hover:shadow-[0_0_40px_rgba(16,185,129,.45)] active:scale-[0.99]"
                        >
                            {isSubmitting ? (
                                "Creating Account..."
                            ) : (
                                <div className="flex items-center justify-center gap-2">
                                    <span>Create Account</span>
                                    <ArrowRight
                                        size={18}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </div>
                            )}
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-sm text-slate-400">
                        Already have an account?
                        <Link
                            href="/login"
                            className="ml-2 font-semibold text-emerald-400 hover:text-emerald-300"
                        >
                            Sign In
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}

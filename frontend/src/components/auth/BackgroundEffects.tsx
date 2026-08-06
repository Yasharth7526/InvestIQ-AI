"use client";

export default function BackgroundEffects() {
    return (
        <>
            {/* Base Background */}
            <div className="absolute inset-0 -z-30 bg-[#020817]" />

            {/* Left Glow */}
            <div
                className="
                    absolute
                    -left-48
                    top-0
                    -z-20
                    h-[700px]
                    w-[700px]
                    rounded-full
                    bg-emerald-500/10
                    blur-[180px]
                "
            />

            {/* Right Glow */}
            <div
                className="
                    absolute
                    -right-40
                    top-32
                    -z-20
                    h-[600px]
                    w-[600px]
                    rounded-full
                    bg-cyan-500/10
                    blur-[180px]
                "
            />

            {/* Grid */}
            <div
                className="
                    absolute
                    inset-0
                    -z-10
                    opacity-[0.06]
                    [background-image:linear-gradient(rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.25)_1px,transparent_1px)]
                    [background-size:52px_52px]
                "
            />
        </>
    );
}
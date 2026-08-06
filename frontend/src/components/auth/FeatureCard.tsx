// =====================================================
// IMPORTS
// =====================================================

import { LucideIcon } from "lucide-react";

// =====================================================
// TYPES
// =====================================================

interface FeatureCardProps {
    icon: LucideIcon;
    title: string;
    description: string;
}

// =====================================================
// COMPONENT
// =====================================================

export default function FeatureCard({
    icon: Icon,
    title,
    description,
}: FeatureCardProps) {

    return (

        <div

            className="
               rounded-3xl
                border
                border-white/10
                bg-[#101827]/90
                p-7
                transition-all
                duration-300
                hover:-translate-y-2
                hover:border-emerald-400/30
                hover:shadow-xl
            "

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
                    from-emerald-500/25
                    to-cyan-500/20
                    transition-all
                    duration-300
                    group-hover:scale-110
                "

            >

                <Icon

                    className="
                        h-8
                        w-8
                        text-emerald-400
                    "

                />

            </div>

            {/* =====================================================
                TITLE
            ====================================================== */}

            <h3

                className="
                    mt-5
                    text-center
                    text-xl
                    font-semibold
                    text-white
                "

            >

                {title}

            </h3>

            {/* =====================================================
                DESCRIPTION
            ====================================================== */}

            <p

                className="
                    mt-3
                    text-center
                    text-sm
                    leading-7
                    text-slate-400
                "

            >

                {description}

            </p>

        </div>

    );

}
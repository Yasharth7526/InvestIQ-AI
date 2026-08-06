"use client";

import { useEffect } from "react";

import { useAuthStore } from "@/store/auth.store";

export default function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    useEffect(() => {
        useAuthStore.getState().loadUser();
    }, []);

    return <>{children}</>;
}
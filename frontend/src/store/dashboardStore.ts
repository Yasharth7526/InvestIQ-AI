import { create } from "zustand";

import {
    DashboardResponse,
} from "@/types/dashboard";

import {
    getDashboard,
} from "@/services/dashboard";

interface DashboardState {
    data: DashboardResponse | null;

    isLoading: boolean;

    error: string | null;

    fetchDashboard: () => Promise<void>;

    clearDashboard: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({

    data: null,

    isLoading: false,

    error: null,

    // =====================================================
    // FETCH DASHBOARD
    // =====================================================

    async fetchDashboard() {
    set({
        isLoading: true,
        error: null,
    });

    try {
        const data = await getDashboard();

        set({
            data,
            isLoading: false,
            error: null,
        });
    } catch (error: unknown) {
        console.error("Dashboard fetch failed:", error);

        let message = "Unable to load dashboard";

        if (error instanceof Error) {
            message = error.message;
        }

        set({
            data: null,
            isLoading: false,
            error: message,
        });
    }
},

    // =====================================================
    // CLEAR
    // =====================================================

    clearDashboard() {

        set({
            data: null,
            isLoading: false,
            error: null,
        });

    },
}));
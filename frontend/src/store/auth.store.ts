import { create } from "zustand";
import { User } from "../types/auth";

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;

    setUser: (user: User | null) => void;
    setToken: (token: string | null) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    setUser: (user) =>
        set({
            user,
            isAuthenticated: !!user,
        }),

    setToken: (token) => {
        if (token) {
            localStorage.setItem("access_token", token);
        } else {
            localStorage.removeItem("access_token");
        }

        set({
            token,
            isAuthenticated: !!token,
        });
    },

    logout: () => {
        localStorage.removeItem("access_token");

        set({
            user: null,
            token: null,
            isAuthenticated: false,
        });
    },
}));
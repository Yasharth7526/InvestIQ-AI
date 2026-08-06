import { create } from "zustand";

import authService from "../services/auth.service";
import { LoginRequest, RegisterRequest, User } from "../types/auth";

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    login: (data: LoginRequest) => Promise<void>;
    register: (data: RegisterRequest) => Promise<void>;
    logout: () => void;

    loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,

    async login(data) {
        set({ isLoading: true });

        try {
            const token = await authService.login(data);

            authService.saveToken(token.access_token);

            // This requires GET /auth/me on the backend.
            const user = await authService.getCurrentUser();

            set({
                user,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error) {
            authService.logout();

            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });

            throw error;
        }
    },

    async register(data) {
        await authService.register(data);
    },

    logout() {
        authService.logout();

        set({
            user: null,
            isAuthenticated: false,
        });
    },

    async loadUser() {
        if (!authService.isAuthenticated()) {
            return;
        }

        set({ isLoading: true });

        try {
            const user = await authService.getCurrentUser();

            set({
                user,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch {
            authService.logout();

            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    },
}));
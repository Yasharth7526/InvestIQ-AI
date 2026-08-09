import { create } from "zustand";

import authService from "../services/auth.service";
import {
    LoginRequest,
    RegisterRequest,
    User,
} from "../types/auth";

// =====================================================
// AUTH STATE
// =====================================================

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    login: (data: LoginRequest) => Promise<void>;
    register: (data: RegisterRequest) => Promise<void>;
    logout: () => void;

    loadUser: () => Promise<void>;
}

// =====================================================
// AUTH STORE
// =====================================================

export const useAuthStore = create<AuthState>((set) => ({

    user: null,

    isAuthenticated: false,

    isLoading: false,

    // =================================================
    // LOGIN
    // =================================================

    async login(data: LoginRequest) {

        set({
            isLoading: true,
        });

        try {

            // -----------------------------------------
            // Request JWT from backend
            // -----------------------------------------

            const token = await authService.login(data);

            // -----------------------------------------
            // Save JWT
            // -----------------------------------------

            authService.saveToken(
                token.access_token
            );

            // -----------------------------------------
            // Get authenticated user
            // -----------------------------------------

            const user =
                await authService.getCurrentUser();

            // -----------------------------------------
            // Update state
            // -----------------------------------------

            set({
                user,
                isAuthenticated: true,
                isLoading: false,
            });

        } catch (error) {

            // -----------------------------------------
            // Remove invalid token
            // -----------------------------------------

            authService.logout();

            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });

            throw error;
        }
    },

    // =================================================
    // REGISTER
    // =================================================

    async register(data: RegisterRequest) {

        await authService.register(data);

    },

    // =================================================
    // LOGOUT
    // =================================================

    logout() {

        authService.logout();

        set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    },

    // =================================================
    // LOAD USER
    // =================================================

    async loadUser() {

        // -----------------------------------------
        // No token = not authenticated
        // -----------------------------------------

        if (!authService.isAuthenticated()) {

            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });

            return;
        }

        set({
            isLoading: true,
        });

        try {

            // -----------------------------------------
            // Validate token through /auth/me
            // -----------------------------------------

            const user =
                await authService.getCurrentUser();

            set({
                user,
                isAuthenticated: true,
                isLoading: false,
            });

        } catch {

            // -----------------------------------------
            // Token invalid / expired
            // -----------------------------------------

            authService.logout();

            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    },
}));
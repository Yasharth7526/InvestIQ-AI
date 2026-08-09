import api from "../lib/axios";
import {
    LoginRequest,
    RegisterRequest,
    RegisterResponse,
    TokenResponse,
    User,
} from "../types/auth";



class AuthService {
    async login(data: LoginRequest): Promise<TokenResponse> {
        const formData = new URLSearchParams();

        formData.append("username", data.username);
        formData.append("password", data.password);

        const response = await api.post<TokenResponse>(
            "/auth/login",
            formData,
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            }
        );

        return response.data;
    }

    async register(data: RegisterRequest): Promise<RegisterResponse> {
        const response = await api.post<RegisterResponse>(
            "/auth/register",
            data
        );

        return response.data;
    }

    async getCurrentUser(): Promise<User> {
        const response = await api.get<User>("/auth/me");
        return response.data;
    }

    logout(): void {
        localStorage.removeItem("access_token");
    }

    saveToken(token: string): void {
        localStorage.setItem("access_token", token);
    }

    getToken(): string | null {
        return localStorage.getItem("access_token");
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }
}

const authService = new AuthService();

export default authService;
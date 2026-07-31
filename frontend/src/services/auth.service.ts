import api from "../lib/axios";
import {
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    User,
} from "../types/auth";

class AuthService {
    async login(username: string, password: string): Promise<TokenResponse> {
    const formData = new URLSearchParams();

    formData.append("username", username);
    formData.append("password", password);

        const response = await api.post(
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

    async register(data: RegisterRequest): Promise<User> {
        const response = await api.post("/auth/register", data);
        return response.data;
    }

    async getCurrentUser(): Promise<User> {
        const response = await api.get("/auth/me");
        return response.data;
    }
}

const authService = new AuthService();

export default authService;
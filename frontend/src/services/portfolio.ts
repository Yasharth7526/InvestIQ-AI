import api from "@/lib/axios";
import {
    PortfolioResponse,
} from "@/types/dashboard";

export async function getPortfolio(): Promise<PortfolioResponse> {
    const response =
        await api.get<PortfolioResponse>("/portfolio/");

    return response.data;
}

export interface PortfolioHistoryPoint {
    date: string;
    value: number;
}

export async function getPortfolioHistory(
    period: string
): Promise<PortfolioHistoryPoint[]> {

    const response =
        await api.get<PortfolioHistoryPoint[]>(
            `/portfolio/history?period=${period}`
        );

    return response.data;
}
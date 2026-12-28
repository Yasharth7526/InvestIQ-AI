import api from "@/lib/axios";
import {
    BrokerConnectResponse,
    PortfolioAnalyticsResponse,
    PortfolioResponse,
    PortfolioSyncResponse,
} from "@/types/dashboard";

export async function getPortfolio(): Promise<PortfolioResponse> {
    const response = await api.get<PortfolioResponse>("/portfolio/");
    return response.data;
}

export interface PortfolioHistoryPoint {
    date: string;
    value: number;
}

export async function getPortfolioHistory(
    period: string
): Promise<PortfolioHistoryPoint[]> {
    const response = await api.get<PortfolioHistoryPoint[]>(
        `/portfolio/history?period=${period}`
    );
    return response.data;
}

export async function getPortfolioAnalytics(): Promise<PortfolioAnalyticsResponse> {
    const response = await api.get<PortfolioAnalyticsResponse>(
        "/portfolio/analytics"
    );
    return response.data;
}

export async function syncPortfolio(): Promise<PortfolioSyncResponse> {
    const response = await api.post<PortfolioSyncResponse>("/portfolio/sync");
    return response.data;
}

export async function connectGroww(): Promise<BrokerConnectResponse> {
    const response = await api.post<BrokerConnectResponse>(
        "/brokers/groww/connect"
    );
    return response.data;
}

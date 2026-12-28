import api from "@/lib/axios";
import {
    CompanyDetailsResponse,
    CompanyHistoryResponse,
    CompanySearchItem,
    FundamentalsResponse,
    LivePriceResponse,
} from "@/types/company";

export async function searchCompanies(
    query: string,
    limit = 10
): Promise<CompanySearchItem[]> {
    const trimmed = query.trim();

    if (!trimmed) {
        return [];
    }

    const response = await api.get<CompanySearchItem[]>("/companies/search", {
        params: { q: trimmed, limit },
    });

    return response.data;
}

export async function getCompanyDetails(
    symbol: string
): Promise<CompanyDetailsResponse> {
    const response = await api.get<CompanyDetailsResponse>(
        `/companies/${encodeURIComponent(symbol.toUpperCase())}`
    );
    return response.data;
}

export async function getCompanyPrice(
    symbol: string
): Promise<LivePriceResponse> {
    const response = await api.get<LivePriceResponse>(
        `/companies/${encodeURIComponent(symbol.toUpperCase())}/price`
    );
    return response.data;
}

export async function getCompanyFundamentals(
    symbol: string
): Promise<FundamentalsResponse> {
    const response = await api.get<FundamentalsResponse>(
        `/companies/${encodeURIComponent(symbol.toUpperCase())}/fundamentals`
    );
    return response.data;
}

export async function getCompanyHistory(
    symbol: string,
    period = "1mo",
    interval = "1d"
): Promise<CompanyHistoryResponse> {
    const response = await api.get<CompanyHistoryResponse>(
        `/companies/${encodeURIComponent(symbol.toUpperCase())}/history`,
        { params: { period, interval } }
    );
    return response.data;
}

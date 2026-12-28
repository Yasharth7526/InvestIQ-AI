import api from "@/lib/axios";
import { WatchlistItem } from "@/types/dashboard";

export interface WatchlistResponse {
    watchlist: WatchlistItem[];
}

export interface WatchlistCreateRequest {
    symbol: string;
    exchange?: string;
}

export interface WatchlistMessageResponse {
    message: string;
}

export async function getWatchlist(): Promise<WatchlistItem[]> {
    const response = await api.get<WatchlistResponse>("/watchlist/");
    return response.data.watchlist;
}

export async function addToWatchlist(
    payload: WatchlistCreateRequest
): Promise<WatchlistMessageResponse> {
    const response = await api.post<WatchlistMessageResponse>("/watchlist/", {
        symbol: payload.symbol.trim().toUpperCase(),
        exchange: (payload.exchange || "NSE").trim().toUpperCase(),
    });
    return response.data;
}

export async function removeFromWatchlist(
    symbol: string
): Promise<WatchlistMessageResponse> {
    const response = await api.delete<WatchlistMessageResponse>(
        `/watchlist/${encodeURIComponent(symbol.trim().toUpperCase())}`
    );
    return response.data;
}

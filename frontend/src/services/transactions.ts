import api from "@/lib/axios";
import { Transaction } from "@/types/dashboard";

export interface TransactionListResponse {
    total_transactions: number;
    transactions: Transaction[];
}

export interface TransactionCreateRequest {
    broker_account_id: number;
    symbol: string;
    exchange?: string | null;
    transaction_type: "BUY" | "SELL";
    quantity: number;
    price: number;
    charges?: number;
    taxes?: number;
    total_amount: number;
    transaction_date: string;
}

export interface TransactionDeleteResponse {
    message: string;
}

export async function getTransactions(): Promise<TransactionListResponse> {
    const response = await api.get<TransactionListResponse>("/transactions/");
    return response.data;
}

export async function addTransaction(
    payload: TransactionCreateRequest
): Promise<Transaction> {
    const response = await api.post<Transaction>("/transactions/", {
        ...payload,
        symbol: payload.symbol.trim().toUpperCase(),
        exchange: payload.exchange ? payload.exchange.trim().toUpperCase() : "NSE",
        transaction_type: payload.transaction_type.toUpperCase(),
        charges: payload.charges ?? 0,
        taxes: payload.taxes ?? 0,
    });
    return response.data;
}

export async function deleteTransaction(
    transactionId: number
): Promise<TransactionDeleteResponse> {
    const response = await api.delete<TransactionDeleteResponse>(
        `/transactions/${transactionId}`
    );
    return response.data;
}

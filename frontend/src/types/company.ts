export interface CompanySearchItem {
    symbol: string;
    company_name: string;
    exchange: string | null;
}

export interface LivePriceResponse {
    symbol: string;
    current_price: number | null;
    previous_close: number | null;
    day_change: number | null;
    day_change_percent: number | null;
    currency: string | null;
}

export interface FundamentalsResponse {
    market_cap: number | null;
    enterprise_value: number | null;
    pe: number | null;
    forward_pe: number | null;
    pb: number | null;
    eps: number | null;
    roe: number | null;
    dividend_yield: number | null;
    beta: number | null;
    fifty_two_week_high: number | null;
    fifty_two_week_low: number | null;
}

export interface CompanyDetailsResponse {
    symbol: string;
    company_name: string;
    exchange: string | null;
    sector: string | null;
    industry: string | null;
    isin: string | null;
    asset_type: string | null;
    market_data: LivePriceResponse;
    fundamentals: FundamentalsResponse;
    website: string | null;
}

export interface CompanyHistoryPoint {
    date: string;
    open: number | null;
    high: number | null;
    low: number | null;
    close: number | null;
    adj_close?: number | null;
    volume: number | null;
    dividends?: number | null;
    stock_splits?: number | null;
}

export interface CompanyHistoryResponse {
    symbol: string;
    period: string;
    interval: string;
    history: CompanyHistoryPoint[];
}

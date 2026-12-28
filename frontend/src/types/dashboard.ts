export interface DashboardPerformer {
    symbol: string;
    exchange: string;
    current_price: number;
    pnl: number;
    pnl_percentage: number;
}

export interface PortfolioSummary {
    total_holdings: number;
    total_investment: number;
    total_current_value: number;
    total_pnl: number;
    total_pnl_percentage: number;
}

export interface PortfolioHealth {
    score: number;
    rating: string;
    diversification: string;
    largest_holding_weight: number;
    winning_positions: number;
    losing_positions: number;
}

export interface Holding {
    symbol: string;
    exchange: string;
    isin: string | null;

    quantity: number;
    average_price: number;

    current_price: number;

    invested_value: number;
    current_value: number;

    pnl: number;
    pnl_percentage: number;

    day_change: number;
    day_change_percentage: number;

    updated_at: string | null;
}

export interface PortfolioResponse {
    summary: PortfolioSummary;
    holdings: Holding[];
}

export interface Transaction {
    id: number;
    user_id: number;
    broker_account_id: number;

    symbol: string;
    exchange: string | null;

    transaction_type: string;

    quantity: number;
    price: number;

    charges: number;
    taxes: number;

    total_amount: number;

    transaction_date: string;
    created_at: string;
}

export interface WatchlistItem {
    id: number;
    symbol: string;
    exchange: string;

    current_price: number;
    day_change: number;
    day_change_percentage: number;

    created_at: string;
}

export interface DashboardResponse {
    portfolio_summary: PortfolioSummary;

    portfolio_health: PortfolioHealth;

    total_holdings: number;
    watchlist_count: number;
    transaction_count: number;

    top_gainer: DashboardPerformer | null;
    top_loser: DashboardPerformer | null;

    recent_transactions: Transaction[];

    watchlist: WatchlistItem[];

    last_updated: string;
}

export interface AllocationItem {
    symbol: string;
    company_name: string;
    sector: string | null;
    industry: string | null;
    quantity: number;
    average_price: number;
    current_price: number;
    invested_value: number;
    current_value: number;
    weight: number;
    pnl: number;
    pnl_percentage: number;
}

export interface PortfolioAnalyticsResponse {
    allocation: AllocationItem[];
    sector_allocation: Record<string, number>;
    industry_allocation: Record<string, number>;
    top_gainer: AllocationItem | null;
    top_loser: AllocationItem | null;
    best_return: AllocationItem | null;
    worst_return: AllocationItem | null;
    health: PortfolioHealth;
}

export interface PortfolioSyncResponse {
    message: string;
    holdings_synced: number;
}

export interface BrokerConnectResponse {
    message: string;
    broker_user_id: string;
}
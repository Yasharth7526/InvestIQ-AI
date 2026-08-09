from datetime import datetime
from typing import List

from pydantic import BaseModel


class PortfolioHoldingPerformance(BaseModel):
    symbol: str
    exchange: str
    isin: str | None = None

    quantity: float
    average_price: float
    current_price: float

    invested_value: float
    current_value: float

    pnl: float
    pnl_percentage: float

    day_change: float
    day_change_percentage: float

    updated_at: datetime | None = None


class PortfolioPerformanceSummary(BaseModel):
    total_holdings: int

    total_investment: float
    total_current_value: float

    total_pnl: float
    total_pnl_percentage: float


class PortfolioPerformanceMetrics(BaseModel):
    winning_positions: int
    losing_positions: int

    win_rate: float

    best_stock: str | None = None
    worst_stock: str |None = None

    largest_holding: str | None = None
    largest_holding_weight: float


class PortfolioPerformanceResponse(BaseModel):
    summary: PortfolioPerformanceSummary
    metrics: PortfolioPerformanceMetrics
    holdings: List[PortfolioHoldingPerformance]

class PortfolioHistoryPoint(BaseModel):
    date: str
    value: float
from datetime import datetime
from pydantic import BaseModel


class HoldingResponse(BaseModel):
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


class PortfolioSummaryResponse(BaseModel):
    total_holdings: int

    total_investment: float

    total_current_value: float

    total_pnl: float

    total_pnl_percentage: float


class PortfolioResponse(BaseModel):
    summary: PortfolioSummaryResponse
    holdings: list[HoldingResponse]
from pydantic import BaseModel


class DashboardPortfolio(BaseModel):
    total_investment: float
    current_value: float
    total_pnl: float
    total_pnl_percentage: float


class MarketIndex(BaseModel):
    name: str
    current_value: float
    day_change: float
    day_change_percentage: float


class DashboardResponse(BaseModel):
    portfolio: DashboardPortfolio
    indices: list[MarketIndex]
from typing import Optional

from pydantic import BaseModel


class CompanySearchResponse(BaseModel):
    symbol: str
    company_name: str
    exchange: Optional[str] = None


class LivePriceResponse(BaseModel):
    symbol: str
    current_price: Optional[float] = None
    previous_close: Optional[float] = None
    day_change: Optional[float] = None
    day_change_percent: Optional[float] = None
    currency: Optional[str] = None


class FundamentalsResponse(BaseModel):
    market_cap: Optional[int] = None
    enterprise_value: Optional[int] = None
    pe: Optional[float] = None
    forward_pe: Optional[float] = None
    pb: Optional[float] = None
    eps: Optional[float] = None
    roe: Optional[float] = None
    dividend_yield: Optional[float] = None
    beta: Optional[float] = None
    fifty_two_week_high: Optional[float] = None
    fifty_two_week_low: Optional[float] = None


class CompanyDetailsResponse(BaseModel):
    symbol: str
    company_name: str
    exchange: Optional[str] = None
    sector: Optional[str] = None
    industry: Optional[str] = None
    isin: Optional[str] = None
    asset_type: Optional[str] = None

    market_data: LivePriceResponse

    fundamentals: FundamentalsResponse

    website: Optional[str] = None


class HistoryPoint(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int


class HistoryResponse(BaseModel):
    symbol: str
    period: str
    interval: str
    history: list[HistoryPoint]
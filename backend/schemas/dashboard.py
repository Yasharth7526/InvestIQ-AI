from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from backend.schemas.portfolio import PortfolioSummaryResponse
from backend.schemas.portfolio_analytics import PortfolioHealthResponse
from backend.schemas.transaction import TransactionResponse
from backend.schemas.watchlist import WatchlistItem


class DashboardPerformer(BaseModel):
    symbol: str
    exchange: str

    current_price: float

    pnl: float
    pnl_percentage: float


class DashboardResponse(BaseModel):
    portfolio_summary: PortfolioSummaryResponse
    portfolio_health: PortfolioHealthResponse

    total_holdings: int
    watchlist_count: int
    transaction_count: int

    top_gainer: Optional[DashboardPerformer] = None
    top_loser: Optional[DashboardPerformer] = None

    recent_transactions: List[TransactionResponse]
    watchlist: List[WatchlistItem]

    last_updated: datetime
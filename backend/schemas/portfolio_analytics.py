from pydantic import BaseModel


class AllocationResponse(BaseModel):
    symbol: str
    company_name: str
    sector: str | None = None
    industry: str | None = None

    quantity: float

    average_price: float
    current_price: float

    invested_value: float
    current_value: float

    weight: float

    pnl: float
    pnl_percentage: float


class PortfolioHealthResponse(BaseModel):
    score: int
    rating: str

    diversification: str

    largest_holding_weight: float

    winning_positions: int
    losing_positions: int


class PortfolioAnalyticsResponse(BaseModel):

    allocation: list[AllocationResponse]

    sector_allocation: dict[str, float]

    industry_allocation: dict[str, float]

    top_gainer: AllocationResponse | None = None

    top_loser: AllocationResponse | None = None

    best_return: AllocationResponse | None = None

    worst_return: AllocationResponse | None = None

    health: PortfolioHealthResponse
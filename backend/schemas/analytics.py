from pydantic import BaseModel, ConfigDict


class PortfolioOverview(BaseModel):
    invested_amount: float
    current_value: float
    overall_profit: float
    overall_return: float

    model_config = ConfigDict(from_attributes=True)


class AllocationItem(BaseModel):
    asset_type: str
    value: float
    percentage: float

    model_config = ConfigDict(from_attributes=True)


class AllocationResponse(BaseModel):
    allocation: list[AllocationItem]


class SectorItem(BaseModel):
    sector: str
    value: float
    percentage: float

    model_config = ConfigDict(from_attributes=True)


class SectorResponse(BaseModel):
    sectors: list[SectorItem]


class PerformanceItem(BaseModel):
    symbol: str
    current_price: float
    invested_value: float
    current_value: float
    pnl: float
    pnl_percentage: float

    model_config = ConfigDict(from_attributes=True)


class PerformanceResponse(BaseModel):
    holdings: list[PerformanceItem]


class DiversificationResponse(BaseModel):
    score: int
    level: str
    message: str

    model_config = ConfigDict(from_attributes=True)
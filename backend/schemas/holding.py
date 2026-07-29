from pydantic import BaseModel
from typing import Optional


class HoldingResponse(BaseModel):
    id: int
    symbol: str
    exchange: Optional[str]
    quantity: float
    average_price: float
    last_price: Optional[float]
    invested_value: Optional[float]
    current_value: Optional[float]
    pnl: Optional[float]
    pnl_percentage: Optional[float]
    day_change: Optional[float]
    day_change_percentage: Optional[float]

    model_config = {
        "from_attributes": True
    }


class HoldingSyncResponse(BaseModel):
    message: str
    synced_holdings: int
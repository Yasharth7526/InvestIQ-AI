from datetime import datetime

from pydantic import BaseModel, Field, field_validator
from pydantic import ConfigDict

class WatchlistCreate(BaseModel):
    symbol: str = Field(
        ...,
        examples=["RELIANCE"],
    )

    exchange: str = Field(
        default="NSE",
        examples=["NSE"],
    )

    @field_validator("symbol")
    @classmethod
    def validate_symbol(cls, value: str):
        value = value.strip().upper()

        if not value:
            raise ValueError("Symbol cannot be empty.")

        if value == "STRING":
            raise ValueError("Please enter a valid stock symbol.")

        return value

    @field_validator("exchange")
    @classmethod
    def validate_exchange(cls, value: str):
        return value.strip().upper()


class WatchlistItem(BaseModel):
    id: int
    symbol: str
    exchange: str

    current_price: float
    day_change: float
    day_change_percentage: float

    created_at: datetime

    model_config = ConfigDict(
    from_attributes=True,
)


class WatchlistResponse(BaseModel):
    watchlist: list[WatchlistItem]
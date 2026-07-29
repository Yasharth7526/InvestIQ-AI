from datetime import datetime
from typing import List

from pydantic import BaseModel, ConfigDict


class TransactionBase(BaseModel):
    symbol: str
    exchange: str | None = None

    transaction_type: str

    quantity: float
    price: float

    charges: float = 0
    taxes: float = 0

    total_amount: float

    transaction_date: datetime


class TransactionCreate(TransactionBase):
    broker_account_id: int


class TransactionResponse(TransactionBase):
    id: int
    user_id: int
    broker_account_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TransactionListResponse(BaseModel):
    total_transactions: int
    transactions: List[TransactionResponse]
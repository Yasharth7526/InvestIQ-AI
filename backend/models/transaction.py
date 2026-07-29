from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship

from backend.database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    broker_account_id = Column(Integer, ForeignKey("broker_accounts.id"), nullable=False)

    symbol = Column(String, nullable=False)
    exchange = Column(String)

    transaction_type = Column(String, nullable=False)   # BUY / SELL

    quantity = Column(Float, nullable=False)
    price = Column(Float, nullable=False)

    charges = Column(Float, default=0)
    taxes = Column(Float, default=0)

    total_amount = Column(Float, nullable=False)

    transaction_date = Column(DateTime, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")
    broker_account = relationship("BrokerAccount")
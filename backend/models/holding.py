from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    ForeignKey,
    DateTime
)
from sqlalchemy.orm import relationship
from datetime import datetime

from backend.database import Base


class Holding(Base):
    __tablename__ = "holdings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    broker_account_id = Column(Integer, ForeignKey("broker_accounts.id"), nullable=False)

    exchange = Column(String)
    symbol = Column(String, nullable=False)
    isin = Column(String)

    quantity = Column(Float, nullable=False)
    average_price = Column(Float)

    last_price = Column(Float)

    invested_value = Column(Float)
    current_value = Column(Float)

    pnl = Column(Float)
    pnl_percentage = Column(Float)

    day_change = Column(Float)
    day_change_percentage = Column(Float)

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    user = relationship("User")
    broker_account = relationship("BrokerAccount")
from sqlalchemy import (
    Column,
    Integer,
    String,
)

from backend.database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)

    symbol = Column(
        String,
        unique=True,
        nullable=False,
        index=True,
    )

    company_name = Column(
        String,
        nullable=False,
    )

    exchange = Column(
        String,
        nullable=False,
        default="NSE",
    )

    isin = Column(
        String(20),
        unique=True,
        nullable=True,
    )

    series = Column(
        String(10),
        nullable=True,
    )

    sector = Column(
        String,
        nullable=True,
    )

    industry = Column(
        String,
        nullable=True,
    )

    asset_type = Column(
        String,
        default="Stock",
    )
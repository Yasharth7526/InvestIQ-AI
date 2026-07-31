import math

from sqlalchemy.orm import Session

from backend.models.company import Company
from backend.services.market_data_service import MarketDataService
from backend.utils.formatter import round2


def clean(value):
    """
    Converts NaN/Infinity to None so FastAPI can serialize JSON.
    """

    if value is None:
        return None

    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value):
            return None

    value = round2(value)

    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value):
            return None

    return value


class CompanyService:

    def __init__(self):
        self.market_service = MarketDataService()

    def search_companies(
        self,
        db: Session,
        query: str,
        limit: int = 20,
    ):

        return (
            db.query(Company)
            .filter(
                Company.company_name.ilike(f"%{query}%")
                | Company.symbol.ilike(f"%{query}%")
            )
            .limit(limit)
            .all()
        )

    def get_company(self, db: Session, symbol: str):

        company = (
            db.query(Company)
            .filter(Company.symbol == symbol.upper())
            .first()
        )

        if not company:
            return None

        market = self.market_service.get_company_overview(symbol)

        return {
            "symbol": company.symbol,
            "company_name": company.company_name,
            "exchange": company.exchange,
            "sector": company.sector,
            "industry": company.industry,
            "isin": company.isin,
            "asset_type": company.asset_type,
            "market_data": market["price"],
            "fundamentals": market["fundamentals"],
            "website": market["website"],
        }

    def get_live_price(self, symbol: str):

        return self.market_service.get_live_price(symbol)

    def get_history(
        self,
        symbol: str,
        period: str = "1mo",
        interval: str = "1d",
    ):

        history = self.market_service.get_history(
            symbol=symbol,
            period=period,
            interval=interval,
        )

        history = history.reset_index()

        records = []

        for row in history.to_dict(orient="records"):

            volume = row.get("Volume")

            if volume is None:
                volume = None
            elif isinstance(volume, float) and (
                math.isnan(volume) or math.isinf(volume)
            ):
                volume = None
            else:
                volume = int(volume)

            records.append(
                {
                    "date": row["Date"].strftime("%Y-%m-%d"),
                    "open": clean(row.get("Open")),
                    "high": clean(row.get("High")),
                    "low": clean(row.get("Low")),
                    "close": clean(row.get("Close")),
                    "adj_close": clean(row.get("Adj Close")),
                    "volume": volume,
                    "dividends": clean(row.get("Dividends")),
                    "stock_splits": clean(row.get("Stock Splits")),
                }
            )

        return {
            "symbol": symbol.upper(),
            "period": period,
            "interval": interval,
            "history": records,
        }

    def get_fundamentals(self, symbol: str):

        return self.market_service.get_fundamentals(symbol)

    def get_company_by_symbol(
        self,
        db: Session,
        symbol: str,
    ):

        return (
            db.query(Company)
            .filter(Company.symbol == symbol.upper())
            .first()
        )
from sqlalchemy.orm import Session

from backend.database import SessionLocal
from backend.models.company import Company
from backend.models.holding import Holding
from backend.models.watchlist import Watchlist
from backend.services.market_data_service import MarketDataService
from backend.services.portfolio_analytics_service import classify_etf_metadata
from backend.utils.symbol_mapper import SymbolMapper


def update_companies(limit_to_active: bool = True) -> None:
    """
    Backfills missing sector, industry, and asset_type fields in the companies table.
    When limit_to_active=True, updates held and watchlisted symbols first.
    """
    db: Session = SessionLocal()
    market_service = MarketDataService()

    try:
        if limit_to_active:
            holding_symbols = {
                (h.symbol.upper(), (h.exchange or "NSE").upper(), h.isin)
                for h in db.query(Holding).all()
            }
            watchlist_symbols = {
                (w.symbol.upper(), (w.exchange or "NSE").upper(), None)
                for w in db.query(Watchlist).all()
            }
            targets = list(holding_symbols | watchlist_symbols)
        else:
            targets = [
                (c.symbol, c.exchange, c.isin)
                for c in db.query(Company).filter(Company.sector.is_(None)).all()
            ]

        updated = 0
        created = 0

        for symbol, exchange, isin in targets:
            yahoo_symbol = SymbolMapper.to_yahoo(symbol, exchange)

            try:
                info = market_service.get_company_info(yahoo_symbol)
            except Exception as exc:
                print(f"Skipping {symbol}: {exc}")
                continue

            if not isinstance(info, dict):
                continue

            quote_type = (info.get("quoteType") or "").upper()
            long_name = info.get("longName") or info.get("shortName") or symbol
            sector = info.get("sector")
            industry = info.get("industry")

            is_etf = (
                quote_type == "ETF"
                or "ETF" in long_name.upper()
                or "BEES" in symbol.upper()
                or (isin is not None and isin.startswith("INF"))
            )

            if not sector and is_etf:
                sector, industry = classify_etf_metadata(symbol, long_name)
                asset_type = "ETF"
            elif sector:
                asset_type = "ETF" if is_etf else "Stock"
            else:
                continue

            company = (
                db.query(Company)
                .filter(Company.symbol == symbol)
                .first()
            )

            if company:
                company.sector = sector
                company.industry = industry or company.industry
                company.asset_type = asset_type
                updated += 1
            else:
                db.add(
                    Company(
                        symbol=symbol,
                        company_name=long_name,
                        exchange=exchange,
                        isin=isin,
                        sector=sector,
                        industry=industry,
                        asset_type=asset_type,
                    )
                )
                created += 1

        db.commit()
        print(f"Company enrichment complete: updated={updated}, created={created}")
    finally:
        db.close()


if __name__ == "__main__":
    update_companies(limit_to_active=True)

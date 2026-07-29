from fastapi import HTTPException
from sqlalchemy.orm import Session

from backend.models.watchlist import Watchlist
from backend.schemas.watchlist import (
    WatchlistCreate,
    WatchlistItem,
    WatchlistResponse,
)
from backend.services.broker_market_service import MarketService


class WatchlistService:

    def __init__(self):
        self.market_service = MarketService()

    def add_stock(
        self,
        db: Session,
        user_id: int,
        stock: WatchlistCreate,
    ):

        existing = (
            db.query(Watchlist)
            .filter(
                Watchlist.user_id == user_id,
                Watchlist.symbol == stock.symbol.upper(),
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Stock already exists in watchlist.",
            )

        try:
            self.market_service.get_price(
                stock.symbol,
                stock.exchange,
            )
        except Exception:
            raise HTTPException(
                status_code=400,
                detail="Invalid stock symbol.",
            )

        watchlist = Watchlist(
            user_id=user_id,
            symbol=stock.symbol.upper(),
            exchange=stock.exchange.upper(),
        )

        db.add(watchlist)
        db.commit()

        return {
            "message": f"{stock.symbol.upper()} added to watchlist."
        }

    def get_watchlist(
        self,
        db: Session,
        user_id: int,
    ) -> WatchlistResponse:

        items = (
            db.query(Watchlist)
            .filter(
                Watchlist.user_id == user_id,
            )
            .all()
        )

        if not items:
            return WatchlistResponse(
                watchlist=[],
            )

        prices = self.market_service.get_prices(items)

        watchlist = []

        for item in items:

            market = prices.get(item.symbol)

            if not market:
                continue

            watchlist.append(
                WatchlistItem(
                    id=item.id,
                    symbol=item.symbol,
                    exchange=item.exchange,
                    current_price=round(
                        market.get("current_price") or 0,
                        2,
                    ),
                    day_change=round(
                        market.get("day_change") or 0,
                        2,
                    ),
                    day_change_percentage=round(
                        market.get("day_change_percent") or 0,
                        2,
                    ),
                    created_at=item.created_at,
                )
            )

        return WatchlistResponse(
            watchlist=watchlist,
        )

    def remove_stock(
        self,
        db: Session,
        user_id: int,
        symbol: str,
    ):

        stock = (
            db.query(Watchlist)
            .filter(
                Watchlist.user_id == user_id,
                Watchlist.symbol == symbol.upper(),
            )
            .first()
        )

        if not stock:
            raise HTTPException(
                status_code=404,
                detail="Stock not found in watchlist.",
            )

        db.delete(stock)
        db.commit()

        return {
            "message": f"{symbol.upper()} removed successfully."
        }
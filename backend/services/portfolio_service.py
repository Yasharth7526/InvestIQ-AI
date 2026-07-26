from sqlalchemy.orm import Session

from backend.models.holding import Holding
from backend.schemas.portfolio import (
    HoldingResponse,
    PortfolioResponse,
    PortfolioSummaryResponse,
)
from backend.services.market_service import MarketService


class PortfolioService:

    def __init__(self):
        self.market_service = MarketService()

    def get_portfolio(self, db: Session, user_id: int) -> PortfolioResponse:

        holdings = (
            db.query(Holding)
            .filter(Holding.user_id == user_id)
            .all()
        )

        if not holdings:
            return PortfolioResponse(
                summary = PortfolioSummaryResponse(
                total_holdings=len(response_holdings),
                total_investment=round(total_investment, 2),
                total_current_value=round(total_current_value, 2),
                total_pnl=round(total_pnl, 2),
                total_pnl_percentage=round(total_pnl_percentage, 2),
            ),
                holdings=[],
            )

        # Fetch live prices in one request
        prices = self.market_service.get_prices(holdings)

        response_holdings = []

        total_investment = 0.0
        total_current_value = 0.0

        for holding in holdings:

            market = prices.get(holding.symbol)

            # Skip if price unavailable
            if market is None:
                continue

            current_price = market["current_price"]

            invested_value = (
                holding.invested_value
                if holding.invested_value is not None
                else (holding.average_price or 0) * holding.quantity
            )

            current_value = current_price * holding.quantity

            pnl = current_value - invested_value

            pnl_percentage = (
                (pnl / invested_value) * 100
                if invested_value
                else 0.0
            )

            total_investment += invested_value
            total_current_value += current_value

            response_holdings.append(
                HoldingResponse(
                    symbol=holding.symbol,
                    exchange=holding.exchange,
                    isin=holding.isin,

                    quantity=holding.quantity,
                    average_price=holding.average_price,
                    current_price=round(current_price, 2),
                        invested_value=round(invested_value, 2),
                        current_value=round(current_value, 2),
                        pnl=round(pnl, 2),
                        pnl_percentage=round(pnl_percentage, 2),
                        day_change=round(market["day_change"], 2),
                        day_change_percentage=round(market["day_change_percent"], 2),

                    updated_at=holding.updated_at,
                )
            )

        total_pnl = total_current_value - total_investment

        total_pnl_percentage = (
            (total_pnl / total_investment) * 100
            if total_investment
            else 0.0
        )

        summary = PortfolioSummaryResponse(
            total_holdings=len(response_holdings),
            total_investment=total_investment,
            total_current_value=total_current_value,
            total_pnl=total_pnl,
            total_pnl_percentage=total_pnl_percentage,
        )

        return PortfolioResponse(
            summary=summary,
            holdings=response_holdings,
        )
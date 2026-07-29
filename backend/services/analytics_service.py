from sqlalchemy.orm import Session

from backend.models.holding import Holding

from backend.schemas.analytics import (
    PortfolioOverview,
    AllocationItem,
    AllocationResponse,
    PerformanceItem,
    PerformanceResponse,
)

from backend.services.broker_market_service import MarketService


class AnalyticsService:

    def __init__(self):
        self.market_service = MarketService()

    def _calculate_performance(self, holdings):

        prices = self.market_service.get_prices(holdings)

        performance = []

        for holding in holdings:

            market = prices.get(holding.symbol)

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
                else 0
            )

            performance.append(
                PerformanceItem(
                    symbol=holding.symbol,
                    current_price=round(current_price, 2),
                    invested_value=round(invested_value, 2),
                    current_value=round(current_value, 2),
                    pnl=round(pnl, 2),
                    pnl_percentage=round(pnl_percentage, 2),
                )
            )

        return performance

    def get_overview(self, db: Session, user_id: int):

        holdings = (
            db.query(Holding)
            .filter(Holding.user_id == user_id)
            .all()
        )

        if not holdings:
            return PortfolioOverview(
                invested_amount=0,
                current_value=0,
                overall_profit=0,
                overall_return=0,
            )

        performance = self._calculate_performance(holdings)

        invested = sum(x.invested_value for x in performance)
        current = sum(x.current_value for x in performance)

        profit = current - invested

        returns = (
            (profit / invested) * 100
            if invested
            else 0
        )

        return PortfolioOverview(
            invested_amount=round(invested, 2),
            current_value=round(current, 2),
            overall_profit=round(profit, 2),
            overall_return=round(returns, 2),
        )

    def get_allocation(self, db: Session, user_id: int):

        holdings = (
            db.query(Holding)
            .filter(Holding.user_id == user_id)
            .all()
        )

        if not holdings:
            return AllocationResponse(allocation=[])

        allocation = {}
        total = 0

        for holding in holdings:

            value = (
                holding.invested_value
                if holding.invested_value is not None
                else (holding.average_price or 0) * holding.quantity
            )

            symbol = holding.symbol.upper()

            if "BEES" in symbol or "ETF" in symbol:
                asset = "ETF"
            elif "GROWW" in symbol:
                asset = "Mutual Fund"
            else:
                asset = "Stock"

            allocation[asset] = allocation.get(asset, 0) + value
            total += value

        result = []

        for asset, value in allocation.items():

            result.append(
                AllocationItem(
                    asset_type=asset,
                    value=round(value, 2),
                    percentage=round((value / total) * 100, 2),
                )
            )

        return AllocationResponse(
            allocation=result
        )

    def get_top_gainers(self, db: Session, user_id: int):

        holdings = (
            db.query(Holding)
            .filter(Holding.user_id == user_id)
            .all()
        )

        performance = self._calculate_performance(holdings)

        performance.sort(
            key=lambda x: x.pnl,
            reverse=True
        )

        return PerformanceResponse(
            holdings=performance[:5]
        )

    def get_top_losers(self, db: Session, user_id: int):

        holdings = (
            db.query(Holding)
            .filter(Holding.user_id == user_id)
            .all()
        )

        performance = self._calculate_performance(holdings)

        performance.sort(
            key=lambda x: x.pnl
        )

        return PerformanceResponse(
            holdings=performance[:5]
        )
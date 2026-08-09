from sqlalchemy.orm import Session

from backend.models.holding import Holding
from backend.schemas.portfolio_performance import (
    PortfolioHoldingPerformance,
    PortfolioPerformanceMetrics,
    PortfolioPerformanceResponse,
    PortfolioPerformanceSummary,
)
from backend.services.broker_market_service import MarketService
from backend.utils.formatter import round2
from backend.utils.symbol_mapper import SymbolMapper

class PortfolioPerformanceService:

    def __init__(
        self,
        market_service: MarketService | None = None,
    ):
        self.market_service = market_service or MarketService()

    def calculate(
        self,
        db: Session,
        user_id: int,
    ) -> PortfolioPerformanceResponse:

        holdings = (
            db.query(Holding)
            .filter(Holding.user_id == user_id)
            .all()
        )

        if not holdings:
            return PortfolioPerformanceResponse(
                summary=PortfolioPerformanceSummary(
                    total_holdings=0,
                    total_investment=0,
                    total_current_value=0,
                    total_pnl=0,
                    total_pnl_percentage=0,
                ),
                metrics=PortfolioPerformanceMetrics(
                    winning_positions=0,
                    losing_positions=0,
                    win_rate=0,
                    best_stock=None,
                    worst_stock=None,
                    largest_holding=None,
                    largest_holding_weight=0,
                ),
                holdings=[],
            )

        prices = self.market_service.get_prices(holdings)

        portfolio_holdings = []

        for holding in holdings:

            market = prices.get(holding.symbol)

            if market is None:
                continue

            portfolio_holdings.append(
                self._calculate_holding(
                    holding,
                    market,
                )
            )

        summary = self._build_summary(portfolio_holdings)

        metrics = self._build_metrics(
            portfolio_holdings,
            summary.total_current_value,
        )

        return PortfolioPerformanceResponse(
            summary=summary,
            metrics=metrics,
            holdings=portfolio_holdings,
        )

    def _calculate_holding(
        self,
        holding: Holding,
        market: dict,
    ) -> PortfolioHoldingPerformance:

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

        return PortfolioHoldingPerformance(
            symbol=holding.symbol,
            exchange=holding.exchange,
            isin=holding.isin,
            quantity=holding.quantity,
            average_price=round2(holding.average_price),
            current_price=round2(current_price),
            invested_value=round2(invested_value),
            current_value=round2(current_value),
            pnl=round2(pnl),
            pnl_percentage=round2(pnl_percentage),
            day_change=round2(
                market.get("day_change", 0)
            ),
            day_change_percentage=round2(
                market.get("day_change_percent", 0)
            ),
            updated_at=holding.updated_at,
        )

    def _build_summary(
        self,
        holdings: list[PortfolioHoldingPerformance],
    ) -> PortfolioPerformanceSummary:

        total_investment = sum(
            h.invested_value
            for h in holdings
        )

        total_current_value = sum(
            h.current_value
            for h in holdings
        )

        total_pnl = (
            total_current_value
            - total_investment
        )

        total_pnl_percentage = (
            (total_pnl / total_investment) * 100
            if total_investment
            else 0
        )

        return PortfolioPerformanceSummary(
            total_holdings=len(holdings),
            total_investment=round2(total_investment),
            total_current_value=round2(total_current_value),
            total_pnl=round2(total_pnl),
            total_pnl_percentage=round2(
                total_pnl_percentage
            ),
        )

    def _build_metrics(
        self,
        holdings: list[PortfolioHoldingPerformance],
        total_current_value: float,
    ) -> PortfolioPerformanceMetrics:

        winning = [
            h
            for h in holdings
            if h.pnl > 0
        ]

        losing = [
            h
            for h in holdings
            if h.pnl < 0
        ]

        best_stock = (
            max(
                holdings,
                key=lambda x: x.pnl_percentage,
            )
            if holdings
            else None
        )

        worst_stock = (
            min(
                holdings,
                key=lambda x: x.pnl_percentage,
            )
            if holdings
            else None
        )

        largest = (
            max(
                holdings,
                key=lambda x: x.current_value,
            )
            if holdings
            else None
        )

        largest_weight = (
            (
                largest.current_value
                / total_current_value
            )
            * 100
            if largest and total_current_value
            else 0
        )

        return PortfolioPerformanceMetrics(
            winning_positions=len(winning),
            losing_positions=len(losing),
            win_rate=round2(
                (
                    len(winning)
                    / len(holdings)
                )
                * 100
                if holdings
                else 0
            ),
            best_stock=(
                best_stock.symbol
                if best_stock
                else None
            ),
            worst_stock=(
                worst_stock.symbol
                if worst_stock
                else None
            ),
            largest_holding=(
                largest.symbol
                if largest
                else None
            ),
            largest_holding_weight=round2(
                largest_weight
            ),
        )

    def get_history(
        self,
        db: Session,
        user_id: int,
        period: str = "1y",
    ) -> list[dict]:

        period_map = {
            "1m": "1mo",
            "3m": "3mo",
            "6m": "6mo",
            "1y": "1y",
            "all": "max",
        }

        yahoo_period = period_map.get(
            period.lower(),
            "1y",
        )

        holdings = (
            db.query(Holding)
            .filter(Holding.user_id == user_id)
            .all()
        )

        if not holdings:
            return []

        history_by_date = {}

        for holding in holdings:

            yahoo_symbol = SymbolMapper.to_yahoo(
                holding.symbol,
                holding.exchange,
            )

            try:
                history = self.market_service.provider.get_history(
                    yahoo_symbol,
                    period=yahoo_period,
                    interval="1d",
                )

                if history.empty:
                    continue

                for date, row in history.iterrows():

                    close = row.get("Close")

                    if close is None:
                        continue

                    try:
                        close = float(close)
                    except (TypeError, ValueError):
                        continue

                    if close <= 0:
                        continue

                    date_key = date.strftime("%Y-%m-%d")

                    value = (
                        close * holding.quantity
                    )

                    history_by_date[date_key] = (
                        history_by_date.get(date_key, 0)
                        + value
                    )

            except Exception:
                continue

        return [
            {
                "date": date,
                "value": round2(value),
            }
            for date, value in sorted(
                history_by_date.items()
            )
        ]
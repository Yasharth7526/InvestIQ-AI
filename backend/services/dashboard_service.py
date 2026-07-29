from datetime import datetime

from sqlalchemy.orm import Session

from backend.schemas.dashboard import (
    DashboardPerformer,
    DashboardResponse,
)
from backend.services.portfolio_performance_service import (
    PortfolioPerformanceService,
)
from backend.services.portfolio_service import (
    PortfolioService,
)
from backend.services.portfolio_analytics_service import (
    PortfolioAnalyticsService,
)
from backend.services.transaction_service import (
    TransactionService,
)
from backend.services.watchlist_service import (
    WatchlistService,
)


class DashboardService:

    def __init__(self):
        self.performance_service = PortfolioPerformanceService()
        self.portfolio_service = PortfolioService(
            self.performance_service,
        )
        self.analytics_service = PortfolioAnalyticsService(
            self.performance_service,
        )
        self.watchlist_service = WatchlistService()

    def get_dashboard(
        self,
        db: Session,
        user_id: int,
    ) -> DashboardResponse:

        # Only ONE live market fetch
        performance = self.performance_service.calculate(
            db=db,
            user_id=user_id,
        )

        portfolio = self.portfolio_service.build_response(
            performance,
        )

        analytics = self.analytics_service.build_response(
            db=db,
            performance=performance,
        )

        transactions = TransactionService.get_transactions(
            db=db,
            user_id=user_id,
        )

        watchlist = self.watchlist_service.get_watchlist(
            db=db,
            user_id=user_id,
        )

        top_gainer = None
        top_loser = None

        if performance.holdings:

            best = max(
                performance.holdings,
                key=lambda x: x.pnl_percentage,
            )

            worst = min(
                performance.holdings,
                key=lambda x: x.pnl_percentage,
            )

            top_gainer = DashboardPerformer(
                symbol=best.symbol,
                exchange=best.exchange,
                current_price=best.current_price,
                pnl=best.pnl,
                pnl_percentage=best.pnl_percentage,
            )

            top_loser = DashboardPerformer(
                symbol=worst.symbol,
                exchange=worst.exchange,
                current_price=worst.current_price,
                pnl=worst.pnl,
                pnl_percentage=worst.pnl_percentage,
            )

        return DashboardResponse(
            portfolio_summary=portfolio.summary,
            portfolio_health=analytics.health,
            total_holdings=len(performance.holdings),
            watchlist_count=len(watchlist.watchlist),
            transaction_count=transactions.total_transactions,
            top_gainer=top_gainer,
            top_loser=top_loser,
            recent_transactions=transactions.transactions[:5],
            watchlist=watchlist.watchlist[:5],
            last_updated=datetime.utcnow(),
        )
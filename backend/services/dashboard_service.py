from sqlalchemy.orm import Session

from backend.schemas.dashboard import (
    DashboardPortfolio,
    DashboardResponse,
)

from backend.services.portfolio_service import PortfolioService
from backend.providers.yahoo_provider import YahooProvider


class DashboardService:

    def __init__(self):
        self.portfolio_service = PortfolioService()
        self.yahoo = YahooProvider()

    def get_dashboard(self, db: Session, user_id: int):

        portfolio = self.portfolio_service.get_portfolio(
            db=db,
            user_id=user_id,
        )

        portfolio_summary = DashboardPortfolio(
            total_investment=round(
                portfolio.summary.total_investment, 2
            ),
            current_value=round(
                portfolio.summary.total_current_value, 2
            ),
            total_pnl=round(
             portfolio.summary.total_pnl, 2
            ),
            total_pnl_percentage=round(
                portfolio.summary.total_pnl_percentage, 2
            ),
        )

        indices = []

        for name, symbol in [
            ("NIFTY 50", "^NSEI"),
            ("SENSEX", "^BSESN"),
            ("BANK NIFTY", "^NSEBANK"),
        ]:

            data = self.yahoo.get_price(symbol)

            indices.append(
            {
                "name": name,
                "current_value": round(data["current_price"], 2),
             "day_change": round(data["day_change"], 2),
                "day_change_percentage": round(
                    data["day_change_percent"], 2
                ),
            }
        )

        return DashboardResponse(
            portfolio=portfolio_summary,
            indices=indices,
        )
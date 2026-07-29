from sqlalchemy.orm import Session

from backend.schemas.portfolio import (
    HoldingResponse,
    PortfolioResponse,
    PortfolioSummaryResponse,
)
from backend.schemas.portfolio_performance import (
    PortfolioPerformanceResponse,
)
from backend.services.portfolio_performance_service import (
    PortfolioPerformanceService,
)


class PortfolioService:

    def __init__(
        self,
        performance_service: PortfolioPerformanceService | None = None,
    ):
        self.performance_service = (
            performance_service or PortfolioPerformanceService()
        )

    def get_portfolio(
        self,
        db: Session,
        user_id: int,
    ) -> PortfolioResponse:

        performance = self.performance_service.calculate(
            db=db,
            user_id=user_id,
        )

        return self.build_response(performance)

    @staticmethod
    def build_response(
        performance: PortfolioPerformanceResponse,
    ) -> PortfolioResponse:

        return PortfolioResponse(
            summary=PortfolioSummaryResponse(
                **performance.summary.model_dump()
            ),
            holdings=[
                HoldingResponse(
                    **holding.model_dump()
                )
                for holding in performance.holdings
            ],
        )
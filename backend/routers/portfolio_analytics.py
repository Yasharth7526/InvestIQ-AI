from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.dependencies.auth import get_current_user
from backend.models.user import User
from backend.schemas.portfolio_analytics import (
    PortfolioAnalyticsResponse,
)
from backend.services.portfolio_analytics_service import (
    PortfolioAnalyticsService,
)

router = APIRouter(
    prefix="/portfolio/analytics",
    tags=["Portfolio Analytics"],
)

analytics_service = PortfolioAnalyticsService()


@router.get(
    "",
    response_model=PortfolioAnalyticsResponse,
)
def get_portfolio_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return analytics_service.get_portfolio_analytics(
        db=db,
        user_id=current_user.id,
    )
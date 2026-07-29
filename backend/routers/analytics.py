from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.dependencies.database import get_db
from backend.dependencies.auth import get_current_user
from backend.schemas.analytics import PerformanceResponse
from backend.models.user import User

from backend.schemas.analytics import (
    PortfolioOverview,
    AllocationResponse,
)

from backend.services.analytics_service import AnalyticsService

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)

analytics_service = AnalyticsService()


@router.get(
    "/overview",
    response_model=PortfolioOverview,
    summary="Get portfolio overview",
)
def get_portfolio_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return analytics_service.get_overview(
        db=db,
        user_id=current_user.id,
    )


@router.get(
    "/allocation",
    response_model=AllocationResponse,
    summary="Get asset allocation",
)
def get_asset_allocation(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return analytics_service.get_allocation(
        db=db,
        user_id=current_user.id,
    )

@router.get(
    "/top-gainers",
    response_model=PerformanceResponse,
    summary="Get top gainers",
)
def get_top_gainers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return analytics_service.get_top_gainers(
        db=db,
        user_id=current_user.id,
    )


@router.get(
    "/top-losers",
    response_model=PerformanceResponse,
    summary="Get top losers",
)
def get_top_losers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return analytics_service.get_top_losers(
        db=db,
        user_id=current_user.id,
    )
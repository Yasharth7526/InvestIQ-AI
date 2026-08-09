from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.dependencies.database import get_db
from backend.dependencies.auth import get_current_user

from backend.models.user import User
from backend.models.broker_account import BrokerAccount

from backend.schemas.portfolio import PortfolioResponse

from fastapi import APIRouter, Depends, HTTPException, Query

from backend.schemas.portfolio_performance import (
    PortfolioHistoryPoint,
)
from backend.services.holding_service import HoldingService
from backend.services.portfolio_performance_service import PortfolioPerformanceService
from backend.services.portfolio_service import PortfolioService

router = APIRouter(
    prefix="/portfolio",
    tags=["Portfolio"],
)


@router.post("/sync")
def sync_portfolio(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    broker_account = (
        db.query(BrokerAccount)
        .filter(
            BrokerAccount.user_id == current_user.id,
            BrokerAccount.broker_name == "groww",
            BrokerAccount.is_active == True,
        )
        .first()
    )

    if broker_account is None:
        raise HTTPException(
            status_code=404,
            detail="Groww account not connected",
        )

    synced = HoldingService.sync_holdings(
        db=db,
        user_id=current_user.id,
        broker_account_id=broker_account.id,
        access_token=broker_account.access_token,
    )

    return {
        "message": "Portfolio synced successfully",
        "holdings_synced": synced,
    }


@router.get(
    "/",
    response_model=PortfolioResponse,
)
def get_portfolio(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return PortfolioService().get_portfolio(
    db=db,
    user_id=current_user.id,
    )

@router.get(
    "/history",
    response_model=list[PortfolioHistoryPoint],
)
def get_portfolio_history(
    period: str = Query(
        default="1y",
        pattern="^(1m|3m|6m|1y|all)$",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return PortfolioPerformanceService().get_history(
        db=db,
        user_id=current_user.id,
        period=period,
    )
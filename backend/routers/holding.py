from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.dependencies.auth import get_current_user
from backend.dependencies.database import get_db

from backend.models.user import User
from backend.models.broker_account import BrokerAccount

from backend.schemas.holding import HoldingSyncResponse
from backend.services.holding_service import HoldingService

router = APIRouter(
    prefix="/holdings",
    tags=["Holdings"],
)


@router.post(
    "/sync",
    response_model=HoldingSyncResponse,
)
def sync_holdings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    broker = (
        db.query(BrokerAccount)
        .filter(
            BrokerAccount.user_id == current_user.id,
            BrokerAccount.is_active == True,
        )
        .first()
    )

    if broker is None:
        return {
            "message": "No active broker account found",
            "synced_holdings": 0,
        }

    count = HoldingService.sync_holdings(
        db=db,
        user_id=current_user.id,
        broker_account_id=broker.id,
        access_token=broker.access_token,
    )

    return {
        "message": "Holdings synchronized successfully",
        "synced_holdings": count,
    }
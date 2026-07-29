from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.dependencies.auth import get_current_user
from backend.dependencies.database import get_db
from backend.models.user import User
from backend.schemas.broker_account import (
    BrokerConnectResponse,
)
from backend.services.broker_service import (
    connect_groww,
)

router = APIRouter(
    prefix="/brokers",
    tags=["Broker"],
)


@router.post(
    "/groww/connect",
    response_model=BrokerConnectResponse,
)
def connect_groww_account(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return connect_groww(
        db,
        current_user,
    )
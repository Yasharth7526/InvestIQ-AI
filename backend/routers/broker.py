from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.dependencies.database import get_db
from backend.dependencies.auth import get_current_user

from backend.models.user import User
from backend.models.broker_account import BrokerAccount

from backend.brokers.groww.auth import get_access_token
from backend.brokers.groww.portfolio import GrowwPortfolio

router = APIRouter(
    prefix="/brokers",
    tags=["Broker"]
)


@router.post("/groww/connect")
def connect_groww(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Step 1: Get a fresh access token
    token_data = get_access_token()
    access_token = token_data["token"]

    # Step 2: Fetch Groww profile
    portfolio = GrowwPortfolio(access_token=access_token)
    profile = portfolio.get_user_profile()

    payload = profile["payload"]

    broker_user_id = payload["vendor_user_id"]

    # Step 3: Check if broker account already exists
    broker_account = (
        db.query(BrokerAccount)
        .filter(
            BrokerAccount.user_id == current_user.id,
            BrokerAccount.broker_name == "groww",
        )
        .first()
    )

    if broker_account:
        # Update existing account
        broker_account.access_token = access_token
        broker_account.broker_user_id = broker_user_id
        broker_account.is_active = True

    else:
        # Create new account
        broker_account = BrokerAccount(
            user_id=current_user.id,
            broker_name="groww",
            broker_user_id=broker_user_id,
            access_token=access_token,
            is_active=True,
        )

        db.add(broker_account)

    db.commit()

    return {
        "message": "Groww account connected successfully",
        "broker_user_id": broker_user_id,
    }
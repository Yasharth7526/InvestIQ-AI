from fastapi import HTTPException
from sqlalchemy.orm import Session

from backend.brokers.groww.auth import get_access_token
from backend.brokers.groww.portfolio import GrowwPortfolio
from backend.models.broker_account import BrokerAccount
from backend.models.user import User


def connect_groww(
    db: Session,
    current_user: User,
) -> dict:
    """
    Connects or reconnects a Groww account
    for the authenticated user.
    """

    try:
        # Fetch fresh Groww access token
        token_data = get_access_token()
        access_token = token_data["token"]

        # Fetch Groww profile
        portfolio = GrowwPortfolio(
            access_token=access_token
        )

        profile = portfolio.get_user_profile()

        payload = profile["payload"]

        broker_user_id = payload["vendor_user_id"]

        # Existing broker account
        broker_account = (
            db.query(BrokerAccount)
            .filter(
                BrokerAccount.user_id == current_user.id,
                BrokerAccount.broker_name == "groww",
            )
            .first()
        )

        if broker_account:

            broker_account.access_token = access_token
            broker_account.broker_user_id = broker_user_id
            broker_account.is_active = True

        else:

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

    except Exception as e:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to connect Groww account: {str(e)}",
        )
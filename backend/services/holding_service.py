import json

from sqlalchemy.orm import Session

from backend.brokers.groww.portfolio import GrowwPortfolio
from backend.brokers.groww.mapper import GrowwMapper
from backend.brokers.groww.auth import get_access_token
from backend.models.holding import Holding


class HoldingService:

    @staticmethod
    def sync_holdings(
        db: Session,
        user_id: int,
        broker_account_id: int,
        access_token: str,
    ):

        token_data = get_access_token()

        portfolio = GrowwPortfolio(token_data["token"])

        response = portfolio.get_holdings()

        import json

        print("\n========== GROWW RESPONSE ==========")
        print(json.dumps(response, indent=2))
        print("====================================\n")

        holdings = response["payload"]["holdings"]
        import json

        print(json.dumps(holdings, indent=2))

        mapped_holdings = GrowwMapper.map_holdings(
            holdings,
            user_id,
            broker_account_id,
        )

        # Remove previous holdings
        db.query(Holding).filter(
            Holding.broker_account_id == broker_account_id
        ).delete()

        db.add_all(mapped_holdings)

        db.commit()

        return len(mapped_holdings)
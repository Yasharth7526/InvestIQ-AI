from pydantic import BaseModel


class BrokerConnectResponse(BaseModel):
    message: str
    broker_user_id: str
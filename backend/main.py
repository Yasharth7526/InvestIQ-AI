from fastapi import FastAPI

from backend.database import Base, engine

from backend.models.user import User
from backend.models.broker_account import BrokerAccount
from backend.models.holding import Holding

from backend.routers.user import router as user_router
from backend.routers.auth import router as auth_router
from backend.routers.broker import router as broker_router
from backend.routers.portfolio import router as portfolio_router

from backend.routers import watchlist
from backend.models.watchlist import Watchlist
from backend.routers import dashboard


Base.metadata.create_all(bind=engine)

app = FastAPI(title="InvestIQ AI")


app.include_router(watchlist.router)
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(portfolio_router)
app.include_router(broker_router)
app.include_router(dashboard.router)


@app.get("/")
def home():
    return {"message": "InvestIQ AI Backend Running 🚀"}
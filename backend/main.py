from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database import Base, engine
from backend.groww_token_agent import start_groww_scheduler, _state
from backend.utils.logger import logger

# ============================
# Register Models
# ============================
from backend.models.user import User
from backend.models.company import Company
from backend.models.holding import Holding
from backend.models.watchlist import Watchlist
from backend.models.transaction import Transaction
from backend.models.broker_account import BrokerAccount

# ============================
# Routers
# ============================
from backend.routers.auth import router as auth_router
from backend.routers.user import router as user_router
from backend.routers.broker import router as broker_router
from backend.routers.company import router as company_router
from backend.routers.portfolio import router as portfolio_router
from backend.routers.portfolio_analytics import (
    router as portfolio_analytics_router,
)
from backend.routers.transaction import (
    router as transaction_router,
)
from backend.routers.watchlist import (
    router as watchlist_router,
)
from backend.routers.dashboard import (
    router as dashboard_router,
)
from backend.routers.analytics import (
    router as analytics_router,
)
from backend.exceptions.handlers import (
    register_exception_handlers,
)

# ============================
# Database Initialization
# ============================
Base.metadata.create_all(bind=engine)


# ============================
# Application Lifespan
# ============================
@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler = start_groww_scheduler()
    logger.info("InvestIQ-AI Backend Started")
    yield
    scheduler.shutdown()
    logger.info("InvestIQ-AI Backend Stopped")


# ============================
# FastAPI Application
# ============================
app = FastAPI(
    title="InvestIQ-AI API",
    description="AI-powered Investment Portfolio Management API",
    version="1.0.0",
    lifespan=lifespan,
)
register_exception_handlers(app)

# ============================
# CORS
# ============================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================
# Root Endpoint
# ============================
@app.get(
    "/",
    tags=["Root"],
)
def root():
    return {
        "application": "InvestIQ-AI",
        "version": "1.0.0",
        "status": "Running",
        "docs": "/docs",
        "redoc": "/redoc",
    }


# ============================
# Health Check
# ============================
@app.get(
    "/health",
    tags=["Health"],
)
def health():
    return {
        "status": "healthy",
        "application": "InvestIQ-AI",
        "version": "1.0.0",
    }


# ============================
# Groww Token Status
# ============================
@app.get("/groww/status", tags=["Groww"])
def groww_status():
    return {
        "has_token": _state["access_token"] is not None,
        "last_refreshed": _state["last_refreshed"],
    }

allow_origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://your-app.vercel.app",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://invest-iq-ai-gules.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================
# Register Routers
# ============================
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(broker_router)
app.include_router(company_router)
app.include_router(portfolio_router)
app.include_router(portfolio_analytics_router)
app.include_router(transaction_router)
app.include_router(watchlist_router)
app.include_router(dashboard_router)
app.include_router(analytics_router)
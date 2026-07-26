from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.dependencies.database import get_db
from backend.dependencies.auth import get_current_user
from backend.models.user import User
from backend.schemas.watchlist import (
    WatchlistCreate,
    WatchlistResponse,
)
from backend.services.watchlist_service import WatchlistService

router = APIRouter(
    prefix="/watchlist",
    tags=["Watchlist"],
)

watchlist_service = WatchlistService()

@router.post(
    "/",
    summary="Add stock to watchlist",
)
def add_stock(
    stock: WatchlistCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return watchlist_service.add_stock(
        db=db,
        user_id=current_user.id,
        stock=stock,
    )


@router.get(
    "/",
    response_model=WatchlistResponse,
    summary="Get user's watchlist",
)
def get_watchlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return watchlist_service.get_watchlist(
        db=db,
        user_id=current_user.id,
    )

@router.delete(
    "/{symbol}",
    summary="Remove stock from watchlist",
)
def remove_stock(
    symbol: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return watchlist_service.remove_stock(
        db=db,
        user_id=current_user.id,
        symbol=symbol,
    )
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.dependencies.auth import get_current_user
from backend.models.user import User
from backend.schemas.transaction import (
    TransactionCreate,
    TransactionListResponse,
    TransactionResponse,
)
from backend.services.transaction_service import TransactionService

router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"],
)


@router.get(
    "/",
    response_model=TransactionListResponse,
)
def get_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return TransactionService.get_transactions(
        db=db,
        user_id=current_user.id,
    )


@router.post(
    "/",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return TransactionService.add_transaction(
        db=db,
        user_id=current_user.id,
        transaction=transaction,
    )


@router.delete(
    "/{transaction_id}",
)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return TransactionService.delete_transaction(
        db=db,
        user_id=current_user.id,
        transaction_id=transaction_id,
    )


@router.post(
    "/sync/{broker_account_id}",
)
def sync_transactions(
    broker_account_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return TransactionService.sync_transactions(
        db=db,
        user_id=current_user.id,
        broker_account_id=broker_account_id,
    )
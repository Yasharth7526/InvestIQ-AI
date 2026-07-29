from sqlalchemy.orm import Session

from backend.models.transaction import Transaction
from backend.schemas.transaction import (
    TransactionCreate,
    TransactionListResponse,
    TransactionResponse,
)


class TransactionService:

    @staticmethod
    def get_transactions(
        db: Session,
        user_id: int,
    ) -> TransactionListResponse:

        transactions = (
            db.query(Transaction)
            .filter(Transaction.user_id == user_id)
            .order_by(Transaction.transaction_date.desc())
            .all()
        )

        return TransactionListResponse(
            total_transactions=len(transactions),
            transactions=[
                TransactionResponse.model_validate(transaction)
                for transaction in transactions
            ],
        )

    @staticmethod
    def add_transaction(
        db: Session,
        user_id: int,
        transaction: TransactionCreate,
    ) -> TransactionResponse:

        db_transaction = Transaction(
            user_id=user_id,
            broker_account_id=transaction.broker_account_id,
            symbol=transaction.symbol.upper(),
            exchange=transaction.exchange,
            transaction_type=transaction.transaction_type.upper(),
            quantity=transaction.quantity,
            price=transaction.price,
            charges=transaction.charges,
            taxes=transaction.taxes,
            total_amount=transaction.total_amount,
            transaction_date=transaction.transaction_date,
        )

        db.add(db_transaction)
        db.commit()
        db.refresh(db_transaction)

        return TransactionResponse.model_validate(db_transaction)

    @staticmethod
    def delete_transaction(
        db: Session,
        user_id: int,
        transaction_id: int,
    ):

        transaction = (
            db.query(Transaction)
            .filter(
                Transaction.id == transaction_id,
                Transaction.user_id == user_id,
            )
            .first()
        )

        if transaction is None:
            raise Exception("Transaction not found.")

        db.delete(transaction)
        db.commit()

        return {
            "message": "Transaction deleted successfully."
        }

    @staticmethod
    def sync_transactions(
        db: Session,
        user_id: int,
        broker_account_id: int,
    ):
        """
        Placeholder for broker transaction synchronization.
        This will be implemented when broker APIs expose
        transaction/trade history.
        """

        return {
            "message": "Transaction sync is not implemented yet."
        }
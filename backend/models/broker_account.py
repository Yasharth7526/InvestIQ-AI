from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship

from backend.database import Base


class BrokerAccount(Base):
    __tablename__ = "broker_accounts"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    broker_name = Column(
        String(30),
        nullable=False,
    )

    broker_user_id = Column(
        String(100),
        nullable=True,
    )

    access_token = Column(
        String,
        nullable=False,
    )

    refresh_token = Column(
        String,
        nullable=True,
    )

    token_expiry = Column(
        DateTime,
        nullable=True,
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False,
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )

    user = relationship(
        "User",
        back_populates="broker_accounts",
    )
from fastapi import HTTPException
from sqlalchemy.orm import Session

from backend.models.user import User
from backend.schemas.user import UserCreate
from backend.utils.jwt_handler import create_access_token
from backend.utils.security import hash_password, verify_password


def create_user(
    db: Session,
    user: UserCreate,
) -> dict:

    if db.query(User).filter(
        User.username == user.username
    ).first():
        raise HTTPException(
            status_code=400,
            detail="Username already exists",
        )

    if db.query(User).filter(
        User.email == user.email
    ).first():
        raise HTTPException(
            status_code=400,
            detail="Email already registered",
        )

    db_user = User(
        username=user.username,
        email=user.email,
        password=hash_password(user.password),
    )

    try:
        db.add(db_user)
        db.commit()
        db.refresh(db_user)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "User registered successfully",
        "id": db_user.id,
    }


def login_user(
    db: Session,
    username: str,
    password: str,
) -> dict:

    user = db.query(User).filter(
        User.username == username
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password",
        )

    if not verify_password(
        password,
        user.password,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password",
        )

    token = create_access_token(
        {
            "sub": user.username,
            "user_id": user.id,
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer",
    }
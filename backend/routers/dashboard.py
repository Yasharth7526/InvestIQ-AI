from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.dependencies.auth import get_current_user
from backend.dependencies.database import get_db

from backend.models.user import User

from backend.schemas.dashboard import DashboardResponse

from backend.services.dashboard_service import DashboardService

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/",
    response_model=DashboardResponse,
)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return DashboardService().get_dashboard(
        db=db,
        user_id=current_user.id,
    )
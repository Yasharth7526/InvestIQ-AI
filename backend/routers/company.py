from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.schemas.company import (
    CompanyDetailsResponse,
    CompanySearchResponse,
    FundamentalsResponse,
    LivePriceResponse,
)
from backend.services.company_service import CompanyService

router = APIRouter(
    prefix="/companies",
    tags=["Companies"],
)

company_service = CompanyService()


@router.get(
    "/search",
    response_model=list[CompanySearchResponse],
)
def search_companies(
    q: str = Query(..., min_length=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    companies = company_service.search_companies(
        db=db,
        query=q,
        limit=limit,
    )

    return companies


@router.get(
    "/{symbol}",
    response_model=CompanyDetailsResponse,
)
def get_company(
    symbol: str,
    db: Session = Depends(get_db),
):
    company = company_service.get_company(
        db=db,
        symbol=symbol,
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    return company


@router.get(
    "/{symbol}/price",
    response_model=LivePriceResponse,
)
def get_live_price(symbol: str):
    return company_service.get_live_price(symbol)


@router.get(
    "/{symbol}/fundamentals",
    response_model=FundamentalsResponse,
)
def get_fundamentals(symbol: str):
    return company_service.get_fundamentals(symbol)


@router.get(
    "/{symbol}/history",
)
def get_history(
    symbol: str,
    period: str = Query("1mo"),
    interval: str = Query("1d"),
):
    return company_service.get_history(
        symbol=symbol,
        period=period,
        interval=interval,
    )
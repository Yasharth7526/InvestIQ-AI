import logging

from sqlalchemy.orm import Session

from backend.models.company import Company
from backend.schemas.portfolio_analytics import (
    AllocationResponse,
    PortfolioAnalyticsResponse,
    PortfolioHealthResponse,
)
from backend.schemas.portfolio_performance import (
    PortfolioPerformanceResponse,
)
from backend.services.market_data_service import MarketDataService
from backend.services.portfolio_performance_service import (
    PortfolioPerformanceService,
)
from backend.utils.formatter import round2
from backend.utils.symbol_mapper import SymbolMapper

logger = logging.getLogger(__name__)


def classify_etf_metadata(symbol: str, name: str) -> tuple[str, str]:
    """Derive a clear category/sector label for ETFs where Yahoo omits sector."""
    combined = f"{symbol} {name}".upper()

    if "GOLD" in combined:
        return ("Commodity ETF (Gold)", "Gold ETF")
    if "SILVER" in combined:
        return ("Commodity ETF (Silver)", "Silver ETF")
    if any(k in combined for k in ("LIQUID", "GILT", "BOND", "SDL")):
        return ("Debt / Liquid ETF", "Fixed Income ETF")
    if any(k in combined for k in ("MOMENTUM", "ALPHA", "VALUE", "LOWVOL", "MOM")):
        return ("Factor / Smart-Beta ETF", "Smart Beta ETF")
    if any(k in combined for k in ("NIFTY", "SENSEX", "BANK", "NEXT50", "MIDCAP", "SMALLCAP")):
        return ("Index / Broad-Market ETF", "Index ETF")

    return ("Exchange Traded Fund", "ETF")


class PortfolioAnalyticsService:

    def __init__(
        self,
        performance_service: PortfolioPerformanceService | None = None,
        market_data_service: MarketDataService | None = None,
    ):
        self.performance_service = (
            performance_service or PortfolioPerformanceService()
        )
        self.market_data_service = (
            market_data_service or MarketDataService()
        )

    def get_portfolio_analytics(
        self,
        db: Session,
        user_id: int,
    ) -> PortfolioAnalyticsResponse:

        performance = self.performance_service.calculate(
            db=db,
            user_id=user_id,
        )

        return self.build_response(
            db=db,
            performance=performance,
        )

    def build_response(
        self,
        db: Session,
        performance: PortfolioPerformanceResponse,
    ) -> PortfolioAnalyticsResponse:

        if not performance.holdings:
            return PortfolioAnalyticsResponse(
                allocation=[],
                sector_allocation={},
                industry_allocation={},
                top_gainer=None,
                top_loser=None,
                best_return=None,
                worst_return=None,
                health=PortfolioHealthResponse(
                    score=0,
                    rating="No Portfolio",
                    diversification="N/A",
                    largest_holding_weight=0,
                    winning_positions=0,
                    losing_positions=0,
                ),
            )

        allocation = self._build_allocation(
            db,
            performance,
        )

        sector_allocation = self._build_sector_allocation(
            allocation,
        )

        industry_allocation = self._build_industry_allocation(
            allocation,
        )

        return PortfolioAnalyticsResponse(
            allocation=allocation,
            sector_allocation=sector_allocation,
            industry_allocation=industry_allocation,
            top_gainer=max(
                allocation,
                key=lambda x: x.pnl,
            ),
            top_loser=min(
                allocation,
                key=lambda x: x.pnl,
            ),
            best_return=max(
                allocation,
                key=lambda x: x.pnl_percentage,
            ),
            worst_return=min(
                allocation,
                key=lambda x: x.pnl_percentage,
            ),
            health=self._build_health(
                performance,
            ),
        )

    def _enrich_missing_companies(
        self,
        db: Session,
        holdings,
        company_map: dict[str, Company],
    ) -> None:
        """Populate missing Company sector/industry/asset_type metadata via Yahoo Finance."""
        dirty = False

        for holding in holdings:
            existing = company_map.get(holding.symbol)
            if existing is not None and existing.sector:
                continue

            yahoo_symbol = SymbolMapper.to_yahoo(
                holding.symbol,
                holding.exchange,
            )

            try:
                info = self.market_data_service.get_company_info(yahoo_symbol)
            except Exception:
                logger.debug(
                    "Unable to fetch Yahoo metadata for %s",
                    yahoo_symbol,
                )
                continue

            if not isinstance(info, dict):
                continue

            quote_type = (info.get("quoteType") or "").upper()
            long_name = (
                info.get("longName")
                or info.get("shortName")
                or (existing.company_name if existing else None)
                or holding.symbol
            )
            sector = info.get("sector")
            industry = info.get("industry")

            is_etf = (
                quote_type == "ETF"
                or "ETF" in long_name.upper()
                or "BEES" in holding.symbol.upper()
                or (holding.isin is not None and holding.isin.startswith("INF"))
            )

            if not sector and is_etf:
                sector, industry = classify_etf_metadata(
                    holding.symbol,
                    long_name,
                )
                asset_type = "ETF"
            elif sector:
                asset_type = "ETF" if is_etf else "Stock"
            else:
                continue

            if existing is not None:
                existing.sector = sector
                existing.industry = industry or existing.industry
                existing.asset_type = asset_type
                if not existing.company_name:
                    existing.company_name = long_name
            else:
                # Check ISIN uniqueness before inserting a new Company row
                isin_match = (
                    db.query(Company)
                    .filter(Company.isin == holding.isin)
                    .first()
                    if holding.isin
                    else None
                )
                if isin_match is not None:
                    isin_match.sector = sector
                    isin_match.industry = industry or isin_match.industry
                    isin_match.asset_type = asset_type
                    company_map[holding.symbol] = isin_match
                else:
                    new_company = Company(
                        symbol=holding.symbol.upper(),
                        company_name=long_name,
                        exchange=(holding.exchange or "NSE").upper(),
                        isin=holding.isin,
                        sector=sector,
                        industry=industry,
                        asset_type=asset_type,
                    )
                    db.add(new_company)
                    company_map[holding.symbol] = new_company

            dirty = True

        if dirty:
            try:
                db.commit()
            except Exception:
                logger.exception("Failed persisting enriched company metadata")
                db.rollback()

    def _build_allocation(
        self,
        db: Session,
        performance: PortfolioPerformanceResponse,
    ):

        allocation = []

        total = performance.summary.total_current_value

        # Fetch all companies in ONE query
        symbols = [holding.symbol for holding in performance.holdings]

        companies = (
            db.query(Company)
            .filter(Company.symbol.in_(symbols))
            .all()
        )

        company_map = {
            company.symbol: company
            for company in companies
        }

        self._enrich_missing_companies(
            db,
            performance.holdings,
            company_map,
        )

        for holding in performance.holdings:

            company = company_map.get(holding.symbol)

            weight = (
                (holding.current_value / total) * 100
                if total
                else 0
            )

            allocation.append(
                AllocationResponse(
                    symbol=holding.symbol,
                    company_name=(
                        company.company_name
                        if company
                        else holding.symbol
                    ),
                    sector=(
                        company.sector
                        if company
                        else None
                    ),
                    industry=(
                        company.industry
                        if company
                        else None
                    ),
                    quantity=holding.quantity,
                    average_price=holding.average_price,
                    current_price=holding.current_price,
                    invested_value=holding.invested_value,
                    current_value=holding.current_value,
                    weight=round2(weight),
                    pnl=holding.pnl,
                    pnl_percentage=holding.pnl_percentage,
                )
            )

        allocation.sort(
            key=lambda x: x.weight,
            reverse=True,
        )

        return allocation

    def _build_sector_allocation(
        self,
        allocation,
    ):

        sectors = {}

        for holding in allocation:

            sector = holding.sector or "Unknown"

            sectors[sector] = (
                sectors.get(sector, 0)
                + holding.weight
            )

        return {
            k: round2(v)
            for k, v in sectors.items()
        }

    def _build_industry_allocation(
        self,
        allocation,
    ):

        industries = {}

        for holding in allocation:

            industry = holding.industry or "Unknown"

            industries[industry] = (
                industries.get(industry, 0)
                + holding.weight
            )

        return {
            k: round2(v)
            for k, v in industries.items()
        }

    def _build_health(
        self,
        performance: PortfolioPerformanceResponse,
    ):

        score = 100

        largest = performance.metrics.largest_holding_weight

        if largest > 50:
            score -= 30
        elif largest > 35:
            score -= 20
        elif largest > 25:
            score -= 10

        score += (
            performance.metrics.win_rate - 50
        ) * 0.4

        score = max(
            0,
            min(
                100,
                round(score),
            ),
        )

        if score >= 90:
            rating = "Excellent"
        elif score >= 75:
            rating = "Good"
        elif score >= 60:
            rating = "Fair"
        else:
            rating = "Needs Improvement"

        diversification = (
            "Good"
            if largest < 30
            else "Moderate"
            if largest < 50
            else "Poor"
        )

        return PortfolioHealthResponse(
            score=score,
            rating=rating,
            diversification=diversification,
            largest_holding_weight=largest,
            winning_positions=performance.metrics.winning_positions,
            losing_positions=performance.metrics.losing_positions,
        )

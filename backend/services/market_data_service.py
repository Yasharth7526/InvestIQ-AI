import time
import logging
from typing import Any

from backend.providers.yahoo_provider import YahooProvider

logger = logging.getLogger(__name__)


class MarketDataService:
    """
    Business logic layer for market data.

    Responsibilities:
    - Calls YahooProvider
    - Handles caching
    - Standardizes responses
    - Handles provider exceptions
    """

    CACHE_TTL = 60  # seconds

    # Shared cache across all instances
    _cache = {}

    def __init__(self):
        self.provider = YahooProvider()

    def _get_cache(self, key: str):
        item = self._cache.get(key)

        if item is None:
            return None

        timestamp, value = item

        if time.time() - timestamp > self.CACHE_TTL:
            del self._cache[key]
            return None

        return value

    def _set_cache(self, key: str, value: Any):
        self._cache[key] = (time.time(), value)

    def get_live_price(self, symbol: str):

        cache_key = f"price:{symbol.upper()}"

        cached = self._get_cache(cache_key)

        if cached is not None:
            return cached

        data = self.provider.get_price(symbol)

        self._set_cache(cache_key, data)

        return data

    def get_live_prices(self, symbols: list[str]):

        symbols = [s.upper() for s in symbols]

        result = {}

        missing = []

        for symbol in symbols:

            cache_key = f"price:{symbol}"

            cached = self._get_cache(cache_key)

            if cached is not None:
                result[symbol] = cached
            else:
                missing.append(symbol)

        if missing:

            prices = self.provider.get_bulk_prices(missing)

            for symbol, value in prices.items():

                cache_key = f"price:{symbol}"

                self._set_cache(cache_key, value)

                result[symbol] = value

        return result

    def get_company_info(self, symbol: str):

        cache_key = f"info:{symbol.upper()}"

        cached = self._get_cache(cache_key)

        if cached is not None:
            return cached

        info = self.provider.get_company_info(symbol)

        self._set_cache(cache_key, info)

        return info

    def get_fundamentals(self, symbol: str):

        cache_key = f"fundamentals:{symbol.upper()}"

        cached = self._get_cache(cache_key)

        if cached is not None:
            return cached

        fundamentals = self.provider.get_fundamentals(symbol)

        self._set_cache(cache_key, fundamentals)

        return fundamentals

    def get_history(
        self,
        symbol: str,
        period: str = "1mo",
        interval: str = "1d",
    ):

        cache_key = f"history:{symbol.upper()}:{period}:{interval}"

        cached = self._get_cache(cache_key)

        if cached is not None:
            return cached

        history = self.provider.get_history(
            symbol=symbol,
            period=period,
            interval=interval,
        )

        self._set_cache(cache_key, history)

        return history

    def get_company_overview(self, symbol: str):
        """
        Combines multiple provider calls into one response.
        """

        try:

            price = self.get_live_price(symbol)

            info = self.get_company_info(symbol)

            fundamentals = self.get_fundamentals(symbol)

            return {
                "symbol": symbol.upper(),
                "company_name": info.get("longName"),
                "sector": info.get("sector"),
                "industry": info.get("industry"),
                "website": info.get("website"),
                "price": price,
                "fundamentals": fundamentals,
            }

        except Exception as e:

            logger.exception(
                "Failed company overview for %s",
                symbol,
            )

            raise Exception(str(e))
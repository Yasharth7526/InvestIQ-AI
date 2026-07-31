from backend.utils.formatter import round2
import logging
from typing import Any

import yfinance as yf

logger = logging.getLogger(__name__)


class YahooProvider:
    """
    Handles all communication with Yahoo Finance.

    This class should NOT contain any business logic.
    It simply fetches raw market data from Yahoo Finance.
    """

    def get_ticker(self, symbol: str) -> yf.Ticker:
        """
        Returns a Yahoo Finance ticker object.

        Converts:
            RELIANCE -> RELIANCE.NS

        Leaves symbols ending with .NS untouched.
        """

        symbol = symbol.upper()

        if not symbol.endswith(".NS"):
            symbol += ".NS"

        return yf.Ticker(symbol)

    def get_price(self, symbol: str) -> dict[str, Any]:
        """
        Returns the latest price information for a single stock.
        """

        try:
            ticker = self.get_ticker(symbol)
            info = ticker.fast_info

            current = info.get("lastPrice")
            previous = info.get("previousClose")

            day_change = None
            day_change_percent = None

            if current is not None and previous not in (None, 0):
                day_change = current - previous
                day_change_percent = (day_change / previous) * 100

            return {
                "symbol": symbol.upper(),
                "current_price": round2(current),
                "previous_close": round2(previous),
                "day_change": round2(day_change),
                "day_change_percent": round2(day_change_percent),
                "currency": info.get("currency"),
            }

        except Exception as e:
            logger.exception("Failed to fetch price for %s", symbol)
            raise Exception(f"Yahoo Finance error: {str(e)}")

    def get_bulk_prices(
        self,
        symbols: list[str],
    ) -> dict[str, dict[str, Any]]:
        """
        Returns price data for multiple stocks.

        Input:
            ["RELIANCE", "TCS"]

        Output:
            {
                "RELIANCE": {...},
                "TCS": {...}
            }
        """

        if not symbols:
            return {}

        symbol_map = {}
        yahoo_symbols = []

        for symbol in symbols:
            original = symbol.upper()

            yahoo_symbol = (
                original if original.endswith(".NS")
                else f"{original}.NS"
            )

            if yahoo_symbol not in symbol_map:
                symbol_map[yahoo_symbol] = original
                yahoo_symbols.append(yahoo_symbol)

        try:

            data = yf.download(
                tickers=" ".join(yahoo_symbols),
                period="2d",
                interval="1d",
                progress=False,
                auto_adjust=False,
                group_by="ticker",
            )

            prices = {}

            for yahoo_symbol in yahoo_symbols:

                try:

                    original_symbol = symbol_map[yahoo_symbol]
                    print(type(data.columns))
                    print(data.columns)
                    import pandas as pd

                    if isinstance(data.columns, pd.MultiIndex):
                        closes = data[(yahoo_symbol, "Close")].dropna()
                    else:
                        closes = data["Close"].dropna()

                    if len(closes) < 2:
                        continue

                    previous_close = float(closes.iloc[-2])
                    current_price = float(closes.iloc[-1])

                    day_change = current_price - previous_close

                    day_change_percent = (
                        (day_change / previous_close) * 100
                        if previous_close
                        else None
                    )

                    prices[original_symbol] = {
                        "current_price": round2(current_price),
                        "previous_close": round2(previous_close),
                        "day_change": round2(day_change),
                        "day_change_percent": round2(day_change_percent),
                    }

                except Exception:
                    logger.exception(
                        "Failed processing %s",
                        yahoo_symbol,
                    )
                    continue

            return prices

        except Exception as e:
            logger.exception("Bulk price fetch failed")
            raise Exception(f"Yahoo Finance error: {str(e)}")

    def get_company_info(self, symbol: str) -> dict[str, Any]:
        """
        Returns raw company information.
        """

        try:
            ticker = self.get_ticker(symbol)
            return ticker.info

        except Exception as e:
            logger.exception("Failed company info for %s", symbol)
            raise Exception(f"Yahoo Finance error: {str(e)}")

    def get_fundamentals(self, symbol: str) -> dict[str, Any]:
        """
        Returns commonly used fundamental metrics.
        """

        info = self.get_company_info(symbol)

        return {
            "market_cap": info.get("marketCap"),
            "enterprise_value": info.get("enterpriseValue"),
            "pe":  round2(info.get("trailingPE")),
            "forward_pe": round2(info.get("forwardPE")),
            "pb": round2(info.get("priceToBook")),
            "eps": round2(info.get("trailingEps")),
            "roe": round2(info.get("returnOnEquity")),
            "dividend_yield": round2(info.get("dividendYield")),
            "beta": round2(info.get("beta")),
            "fifty_two_week_high": round2(info.get("fiftyTwoWeekHigh")),
            "fifty_two_week_low": round2(info.get("fiftyTwoWeekLow")),
        }

    def get_history(
        self,
        symbol: str,
        period: str = "1mo",
        interval: str = "1d",
    ):
        """
        Returns historical OHLCV data.
        """

        try:
            ticker = self.get_ticker(symbol)

            return ticker.history(
                period=period,
                interval=interval,
                auto_adjust=False,
            )

        except Exception as e:
            logger.exception("History fetch failed for %s", symbol)
            raise Exception(f"Yahoo Finance error: {str(e)}")
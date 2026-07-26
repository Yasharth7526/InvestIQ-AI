import yfinance as yf


class YahooProvider:

    def get_price(self, symbol: str):

        ticker = yf.Ticker(symbol)

        info = ticker.fast_info

        current = info.get("lastPrice")
        previous = info.get("previousClose")

        day_change = None
        day_change_percent = None

        if current is not None and previous is not None:
            day_change = current - previous
            day_change_percent = (day_change / previous) * 100

        return {
            "symbol": symbol,
            "current_price": current,
            "previous_close": previous,
            "day_change": day_change,
            "day_change_percent": day_change_percent,
            "currency": info.get("currency"),
        }

    def get_prices(self, yahoo_symbols: list[str]):

        data = yf.download(
            tickers=" ".join(yahoo_symbols),
            period="2d",
            interval="1d",
            progress=False,
            auto_adjust=False,
        )

        prices = {}

        for symbol in yahoo_symbols:

            try:
                closes = data["Close"][symbol].dropna()

                if len(closes) < 2:
                    continue

                previous_close = float(closes.iloc[-2])
                current_price = float(closes.iloc[-1])

                day_change = current_price - previous_close
                day_change_percent = (
                    (day_change / previous_close) * 100
                    if previous_close
                    else 0
                )

                prices[symbol] = {
                    "current_price": current_price,
                    "previous_close": previous_close,
                    "day_change": day_change,
                    "day_change_percent": day_change_percent,
                }

            except Exception:
                continue

        return prices
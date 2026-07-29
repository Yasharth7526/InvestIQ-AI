from backend.providers.yahoo_provider import YahooProvider
from backend.utils.symbol_mapper import SymbolMapper


class MarketService:

    def __init__(self):
        self.provider = YahooProvider()

    def get_price(
        self,
        broker_symbol: str,
        exchange: str = "NSE",
    ):

        yahoo_symbol = SymbolMapper.to_yahoo(
            broker_symbol,
            exchange,
        )

        return self.provider.get_price(
            yahoo_symbol,
        )

    def get_prices(
        self,
        holdings,
    ):

        if not holdings:
            return {}

        yahoo_symbols = []
        symbol_map = {}

        for holding in holdings:

            yahoo_symbol = SymbolMapper.to_yahoo(
                holding.symbol,
                holding.exchange,
            )

            yahoo_symbols.append(yahoo_symbol)

            symbol_map[yahoo_symbol] = holding.symbol

        yahoo_prices = self.provider.get_bulk_prices(
            yahoo_symbols,
        )

        prices = {}

        for yahoo_symbol, data in yahoo_prices.items():

            broker_symbol = symbol_map.get(yahoo_symbol)

            if broker_symbol is None:
                continue

            prices[broker_symbol] = data

        return prices
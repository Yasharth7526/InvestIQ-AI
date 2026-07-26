from backend.providers.yahoo_provider import YahooProvider

provider = YahooProvider()

prices = provider.get_prices([
    "RELIANCE.NS",
    "INFY.NS",
    "TCS.NS",
])

from pprint import pprint

pprint(prices)
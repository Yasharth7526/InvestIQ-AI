from backend.providers.yahoo_provider import YahooProvider

provider = YahooProvider()

print(provider.get_price("RELIANCE.NS"))
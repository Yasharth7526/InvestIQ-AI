from backend.services.market_service import MarketService

service = MarketService()

print(service.get_price("RELIANCE.NS"))
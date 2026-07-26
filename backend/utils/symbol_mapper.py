class SymbolMapper:

    @staticmethod
    def to_yahoo(symbol: str, exchange: str = "NSE"):

        exchange = (exchange or "NSE").upper()

        if exchange == "NSE":
            return f"{symbol}.NS"

        if exchange == "BSE":
            return f"{symbol}.BO"

        return symbol
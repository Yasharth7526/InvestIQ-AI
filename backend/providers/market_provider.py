from abc import ABC, abstractmethod


class MarketProvider(ABC):

    @abstractmethod
    def get_quote(self, symbol: str):
        pass

    @abstractmethod
    def get_quotes(self, symbols: list[str]):
        pass
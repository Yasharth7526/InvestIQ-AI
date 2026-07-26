from .client import GrowwClient


class GrowwPortfolio:

    def __init__(self, access_token: str | None = None):
        self.client = GrowwClient(access_token)

    def get_user_profile(self):
        return self.client.get("/user/detail")

    def get_holdings(self):
        return self.client.get("/holdings/user")
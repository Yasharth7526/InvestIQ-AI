from .client import GrowwClient


class GrowwPortfolio:

    def __init__(self):
        self.client = GrowwClient()

    def get_user_profile(self):
        return self.client.get("/user/detail")
import httpx

from .auth import get_access_token
from .config import BASE_URL


class GrowwClient:

    def __init__(self):

        token_data = get_access_token()

        self.client = httpx.Client(
            base_url=BASE_URL,
            headers={
                "Authorization": f"Bearer {token_data['token']}",
                "Accept": "application/json",
                "X-API-VERSION": "1.0"
            },
            timeout=30
        )

    def get(self, endpoint: str):
        response = self.client.get(endpoint)
        response.raise_for_status()
        return response.json()
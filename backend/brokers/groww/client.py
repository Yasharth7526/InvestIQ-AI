import httpx

from .auth import get_access_token
from .config import BASE_URL


class GrowwClient:

    def __init__(self, access_token: str | None = None):

        if access_token is None:
            token_data = get_access_token()
            access_token = token_data["token"]

        self.client = httpx.Client(
            base_url=BASE_URL,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json",
                "X-API-VERSION": "1.0",
            },
            timeout=30,
        )

    def get(self, endpoint, params=None):

        print("=" * 60)
        print("Base URL :", self.client.base_url)
        print("Endpoint :", endpoint)
        print("Params   :", params)
        print("Headers  :", dict(self.client.headers))
        print("=" * 60)

        response = self.client.get(
            endpoint,
            params=params,
        )

        print("Status :", response.status_code)
        print("Body   :", response.text)

        response.raise_for_status()
        return response.json()
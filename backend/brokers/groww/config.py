from backend.core.config import settings

GROWW_API_KEY = settings.GROWW_API_KEY
GROWW_API_SECRET = settings.GROWW_API_SECRET

BASE_URL = (settings.GROWW_BASE_URL or "https://api.groww.in/v1").rstrip("/")
TOKEN_URL = f"{BASE_URL}/token/api/access"

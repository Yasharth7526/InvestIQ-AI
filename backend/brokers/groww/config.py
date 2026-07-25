import os
from dotenv import load_dotenv

load_dotenv()

GROWW_API_KEY = os.getenv("GROWW_API_KEY")
GROWW_API_SECRET = os.getenv("GROWW_API_SECRET")

BASE_URL = "https://api.groww.in/v1"
TOKEN_URL = f"{BASE_URL}/token/api/access"
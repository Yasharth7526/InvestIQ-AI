import os
from pathlib import Path

from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_PATH)

print("ENV PATH:", ENV_PATH)
print("DATABASE_URL:", os.getenv("DATABASE_URL"))

class Settings:

    APP_NAME = "InvestIQ-AI"

    APP_VERSION = "1.0.0"

    DEBUG = (
        os.getenv("DEBUG", "False").lower() == "true"
    )

    DATABASE_URL = os.getenv("DATABASE_URL")

    SECRET_KEY = os.getenv("SECRET_KEY")

    ALGORITHM = os.getenv("ALGORITHM")

    ACCESS_TOKEN_EXPIRE_MINUTES = int(
        os.getenv(
            "ACCESS_TOKEN_EXPIRE_MINUTES",
            30,
        )
    )

    GROWW_API_KEY = os.getenv("GROWW_API_KEY")

    GROWW_API_SECRET = os.getenv(
        "GROWW_API_SECRET"
    )

    GROWW_BASE_URL = os.getenv(
        "GROWW_BASE_URL"
    )


settings = Settings()
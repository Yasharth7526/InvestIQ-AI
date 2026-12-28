import os
import logging
from datetime import datetime
from zoneinfo import ZoneInfo

import pyotp
from dotenv import load_dotenv
from growwapi import GrowwAPI
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")


logger = logging.getLogger("groww_token_agent")
logging.basicConfig(level=logging.INFO)

IST = ZoneInfo("Asia/Kolkata")

# In-memory state (swap with PostgreSQL/Redis later if running multiple workers)
_state = {
    "access_token": None,
    "client": None,
    "last_refreshed": None,
}


def refresh_groww_token() -> str:
    """Generates a 6-digit TOTP code and fetches a fresh daily Groww access token."""
    api_key = os.getenv("GROWW_API_KEY")
    totp_secret = os.getenv("GROWW_TOTP_SECRET")

    if not api_key or not totp_secret:
        raise ValueError("Missing GROWW_API_KEY or GROWW_TOTP_SECRET in environment.")

    totp_code = pyotp.TOTP(totp_secret).now()
    access_token = GrowwAPI.get_access_token(api_key=api_key, totp=totp_code)

    _state["access_token"] = access_token
    _state["client"] = GrowwAPI(access_token)
    _state["last_refreshed"] = datetime.now(IST).isoformat()

    logger.info(f"Groww access token refreshed successfully at {_state['last_refreshed']}")
    return access_token


def get_groww_client() -> GrowwAPI:
    """Call this anywhere in your app to get an authenticated GrowwAPI client."""
    if _state["client"] is None:
        refresh_groww_token()
    return _state["client"]


def start_groww_scheduler() -> AsyncIOScheduler:
    """Starts the daily 6:05 AM IST background refresh job."""
    # 1. Fetch immediately when server boots
    try:
        refresh_groww_token()
    except Exception as exc:
        logger.error(f"Initial Groww token fetch failed: {exc}")

    # 2. Schedule daily refresh at 6:05 AM IST (5 mins after the 6:00 AM reset)
    scheduler = AsyncIOScheduler(timezone=IST)
    scheduler.add_job(
        refresh_groww_token,
        CronTrigger(hour=6, minute=5, timezone=IST),
        id="groww_daily_token_refresh",
        replace_existing=True,
        coalesce=True,
        max_instances=1,
    )
    scheduler.start()
    return scheduler
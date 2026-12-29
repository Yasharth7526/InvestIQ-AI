import hashlib
import os
import time
import httpx

from .config import (
    GROWW_API_KEY,
    GROWW_API_SECRET,
    TOKEN_URL,
)


def get_timestamp():
    return str(int(time.time()))


def generate_checksum(secret: str, timestamp: str) -> str:
    input_str = secret + timestamp

    sha256 = hashlib.sha256()
    sha256.update(input_str.encode("utf-8"))

    return sha256.hexdigest()


def get_access_token():
    if not GROWW_API_KEY:
        raise ValueError(
            "Missing GROWW_API_KEY in environment variables."
        )

    if GROWW_API_SECRET:
        timestamp = get_timestamp()

        checksum = generate_checksum(
            GROWW_API_SECRET,
            timestamp,
        )

        headers = {
            "Authorization": f"Bearer {GROWW_API_KEY}",
            "Content-Type": "application/json",
        }

        body = {
            "key_type": "approval",
            "checksum": checksum,
            "timestamp": timestamp,
        }

        response = httpx.post(
            TOKEN_URL,
            headers=headers,
            json=body,
            timeout=30,
        )

        response.raise_for_status()

        return response.json()

    # Fallback to TOTP-based token agent if GROWW_TOTP_SECRET is configured
    if os.getenv("GROWW_TOTP_SECRET"):
        from backend.groww_token_agent import _state, refresh_groww_token

        token = _state.get("access_token") or refresh_groww_token()
        return {"token": token}

    raise ValueError(
        "Missing Groww credentials: set GROWW_API_SECRET or GROWW_TOTP_SECRET in environment variables."
    )

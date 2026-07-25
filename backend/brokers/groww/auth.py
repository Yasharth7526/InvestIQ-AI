import hashlib
import time
import httpx

from .config import (
    GROWW_API_KEY,
    GROWW_API_SECRET,
    TOKEN_URL
)

def get_timestamp():
    return str(int(time.time()))

def generate_checksum(secret, timestamp):

    input_str = secret + timestamp

    sha256 = hashlib.sha256()
    sha256.update(input_str.encode("utf-8"))

    return sha256.hexdigest()

def get_access_token():

    timestamp = get_timestamp()

    checksum = generate_checksum(
        GROWW_API_SECRET,
        timestamp
    )

    headers = {
        "Authorization": f"Bearer {GROWW_API_KEY}",
        "Content-Type": "application/json"
    }

    body = {
        "key_type": "approval",
        "checksum": checksum,
        "timestamp": timestamp
    }

    response = httpx.post(
        TOKEN_URL,
        headers=headers,
        json=body,
        timeout=30
    )

    response.raise_for_status()

    return response.json()


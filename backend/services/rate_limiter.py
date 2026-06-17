"""
MongoDB-backed web search rate limiter.
Uses pymongo (sync) so it can be called from sync LangChain tools.
State survives backend restarts and is scoped per user email.
"""

import pymongo
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException
from config import settings

WEB_SEARCH_WEEKLY_LIMIT = 50

# Sync pymongo client (lightweight, reused across calls)
_mongo_client = None
_db = None


def _get_collection():
    global _mongo_client, _db
    if _mongo_client is None:
        _mongo_client = pymongo.MongoClient(settings.MONGODB_URI)
        _db = _mongo_client["researchmind"]
    return _db["search_usage"]


def _get_or_create_record(user_email: str) -> dict:
    col = _get_collection()
    record = col.find_one({"user_email": user_email})
    if not record:
        now = datetime.now(timezone.utc)
        reset_date = (now + timedelta(days=7)).strftime("%Y-%m-%d")
        record = {
            "user_email": user_email,
            "search_count": 0,
            "reset_date": reset_date,
            "last_searched": None,
        }
        col.insert_one(record)
    return record


def _should_reset(record: dict) -> bool:
    reset_date_str = record.get("reset_date")
    if not reset_date_str:
        return True
    reset_date = datetime.strptime(reset_date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    return datetime.now(timezone.utc) >= reset_date


def check_rate_limit(user_email: str) -> None:
    """Enforce monthly search quota. Raises HTTP 429 if exceeded."""
    col = _get_collection()
    record = _get_or_create_record(user_email)

    # Auto-reset if monthly period has elapsed
    if _should_reset(record):
        now = datetime.now(timezone.utc)
        reset_date = (now + timedelta(days=7)).strftime("%Y-%m-%d")
        col.update_one(
            {"user_email": user_email},
            {"$set": {"search_count": 0, "reset_date": reset_date}},
        )
        record["search_count"] = 0
        record["reset_date"] = reset_date

    count = record.get("search_count", 0)

    if count >= WEB_SEARCH_WEEKLY_LIMIT:
        reset_date = record.get("reset_date", "soon")
        raise HTTPException(
            status_code=429,
            detail=(
                f"Weekly web search limit reached ({WEB_SEARCH_WEEKLY_LIMIT} searches). "
                f"Resets on {reset_date}. "
                "You can still ask questions about your uploaded documents or use general knowledge."
            ),
        )

    # Increment count and record timestamp
    col.update_one(
        {"user_email": user_email},
        {
            "$inc": {"search_count": 1},
            "$set": {"last_searched": datetime.now(timezone.utc).strftime("%Y-%m-%d")},
        },
    )


def get_usage(user_email: str) -> dict:
    """Return the current search usage for a user (no side effects)."""
    col = _get_collection()
    record = _get_or_create_record(user_email)

    # Auto-reset if period elapsed
    if _should_reset(record):
        now = datetime.now(timezone.utc)
        reset_date = (now + timedelta(days=7)).strftime("%Y-%m-%d")
        col.update_one(
            {"user_email": user_email},
            {"$set": {"search_count": 0, "reset_date": reset_date}},
        )
        record["search_count"] = 0
        record["reset_date"] = reset_date

    count = record.get("search_count", 0)
    return {
        "search_count": count,
        "limit": WEB_SEARCH_WEEKLY_LIMIT,
        "remaining": max(0, WEB_SEARCH_WEEKLY_LIMIT - count),
        "reset_date": record.get("reset_date"),
        "last_searched": record.get("last_searched"),
    }

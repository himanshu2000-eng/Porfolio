"""Atomic per-client and global admission; no visitor address is retained."""

import hashlib
import hmac
import threading
import time
from collections import deque
from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy import Engine, text

from app.core.config import Settings


class UsageGuard:
    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.recent: dict[str, deque[float]] = {}
        self.active: set[str] = set()

    def reserve_duplicate(self, client: str, question: str) -> str:
        fingerprint = hashlib.sha256(f"{client}\0{question}".encode()).hexdigest()
        with self.lock:
            if fingerprint in self.active:
                raise HTTPException(409, "This question is already being processed.")
            self.active.add(fingerprint)
        return fingerprint

    def release_duplicate(self, fingerprint: str) -> None:
        with self.lock:
            self.active.discard(fingerprint)

    def admit(self, engine: Engine, settings: Settings, client: str) -> str:
        # Hash with a server secret to avoid storing raw IP addresses. A key rotation
        # resets per-client daily counters, while the global counter remains intact.
        key = (settings.openrouter_api_key or settings.ai_api_key or "unconfigured").encode()
        identity = hmac.new(key, client.encode(), hashlib.sha256).hexdigest()
        now = time.monotonic()
        with self.lock:
            for old_key, calls in list(self.recent.items()):
                while calls and calls[0] < now - 60:
                    calls.popleft()
                if not calls:
                    del self.recent[old_key]
            recent = self.recent.setdefault(identity, deque())
            if len(recent) >= settings.ai_rate_limit_per_minute:
                raise HTTPException(
                    429, "The assistant is temporarily busy. Please try again later."
                )
            recent.append(now)
        today = datetime.now(UTC).date()
        with engine.begin() as connection:
            # Serialize admission across workers on one PostgreSQL instance.
            connection.execute(text("SELECT pg_advisory_xact_lock(7194301)"))
            rows = (
                connection.execute(
                    text(
                        "SELECT client_hash, requests, tokens FROM ai_daily_usage "
                        "WHERE usage_date = :day"
                    ),
                    {"day": today},
                )
                .mappings()
                .all()
            )
            global_requests = sum(int(row["requests"]) for row in rows)
            global_tokens = sum(int(row["tokens"]) for row in rows)
            own = next((row for row in rows if row["client_hash"] == identity), None)
            if (
                global_requests >= settings.ai_global_daily_limit
                or global_tokens + settings.ai_max_output_tokens > settings.ai_daily_token_budget
                or (own and int(own["requests"]) >= settings.ai_daily_limit_per_client)
            ):
                raise HTTPException(429, "The assistant's daily usage limit has been reached.")
            connection.execute(
                text("""
                INSERT INTO ai_daily_usage (usage_date, client_hash, requests, tokens)
                VALUES (:day, :identity, 1, :reserve)
                ON CONFLICT (usage_date, client_hash)
                DO UPDATE SET requests = ai_daily_usage.requests + 1,
                              tokens = ai_daily_usage.tokens + EXCLUDED.tokens
            """),
                {"day": today, "identity": identity, "reserve": settings.ai_max_output_tokens},
            )
        return identity

    def record_tokens(self, engine: Engine, identity: str, tokens: int) -> None:
        with engine.begin() as connection:
            connection.execute(
                text("""
                UPDATE ai_daily_usage SET tokens = GREATEST(0, tokens + :tokens)
                WHERE usage_date = :day AND client_hash = :identity
            """),
                {
                    "tokens": tokens,
                    "day": datetime.now(UTC).date(),
                    "identity": identity,
                },
            )


guard = UsageGuard()

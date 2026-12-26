"""Admission rules independent of an external provider."""

import hashlib
import hmac

from fastapi import HTTPException

from app.core.config import Settings
from app.rag.usage import UsageGuard


class Result:
    def __init__(self, rows):
        self.rows = rows

    def mappings(self):
        return self

    def all(self):
        return self.rows


class Connection:
    def __init__(self, rows):
        self.rows = rows

    def execute(self, statement, _params=None):
        if "SELECT client_hash" in str(statement):
            return Result(self.rows)
        return Result([])


class Transaction:
    def __init__(self, rows):
        self.connection = Connection(rows)

    def __enter__(self):
        return self.connection

    def __exit__(self, *_args):
        return False


class Engine:
    def __init__(self, rows):
        self.rows = rows

    def begin(self):
        return Transaction(self.rows)


def test_daily_budget_and_duplicate_admission() -> None:
    settings = Settings(
        ai_global_daily_limit=2, ai_daily_token_budget=1000, ai_max_output_tokens=500
    )
    guard = UsageGuard()
    token = guard.reserve_duplicate("visitor", "What skills?")
    try:
        guard.reserve_duplicate("visitor", "What skills?")
    except HTTPException as error:
        assert error.status_code == 409
    else:
        raise AssertionError("Duplicate question was admitted")
    guard.release_duplicate(token)
    assert guard.reserve_duplicate("visitor", "What skills?") == token
    guard.release_duplicate(token)
    for rows in (
        [{"client_hash": "other", "requests": 2, "tokens": 0}],
        [{"client_hash": "other", "requests": 0, "tokens": 600}],
    ):
        try:
            guard.admit(Engine(rows), settings, "visitor")  # type: ignore[arg-type]
        except HTTPException as error:
            assert error.status_code == 429
        else:
            raise AssertionError("Daily budget was not enforced")


def test_per_client_minute_limit_prevents_upstream_admission() -> None:
    settings = Settings(ai_rate_limit_per_minute=1)
    guard = UsageGuard()
    guard.admit(Engine([]), settings, "visitor")  # type: ignore[arg-type]
    try:
        guard.admit(Engine([]), settings, "visitor")  # type: ignore[arg-type]
    except HTTPException as error:
        assert error.status_code == 429
    else:
        raise AssertionError("Minute rate limit was not enforced")


def test_per_client_daily_limit() -> None:
    settings = Settings(ai_daily_limit_per_client=1, openrouter_api_key="unit-test-key")
    identity = hmac.new(b"unit-test-key", b"visitor", hashlib.sha256).hexdigest()
    rows = [{"client_hash": identity, "requests": 1, "tokens": 0}]
    try:
        UsageGuard().admit(Engine(rows), settings, "visitor")  # type: ignore[arg-type]
    except HTTPException as error:
        assert error.status_code == 429
    else:
        raise AssertionError("Per-client daily limit was not enforced")

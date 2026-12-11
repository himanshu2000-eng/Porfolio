"""GitHub public-only normalization, caching and failure behavior."""

import json

from fastapi.testclient import TestClient

from app.api import integrations
from app.main import app
from app.services.github_public import PublicGitHubCache, normalize_repositories


def repo(name: str, *, private: bool = False, owner: str = "himanshu2000-eng") -> dict:
    return {
        "name": name,
        "html_url": f"https://github.com/{owner}/{name}",
        "private": private,
        "owner": {"login": owner},
        "description": f"Description of {name}",
        "language": "Python",
        "updated_at": "2026-12-11T05:00:00Z",
    }


def test_normalization_filters_private_foreign_and_unsafe_links() -> None:
    raw = [repo("public"), repo("secret", private=True), repo("foreign", owner="other")]
    unsafe = repo("redirect")
    unsafe["html_url"] = "https://example.com/redirect"
    raw.append(unsafe)
    values = normalize_repositories(json.dumps(raw).encode())
    assert [item["name"] for item in values] == ["public"]
    assert values[0]["featured"] is True
    assert values[0]["updated_at"] == "2026-12-11T05:00:00Z"


def test_cache_fresh_etag_stale_rate_limit_and_unavailable() -> None:
    now = [1000.0]
    calls: list[str | None] = []

    def fetch(etag):
        calls.append(etag)
        if len(calls) == 1:
            return 200, {"ETag": '"abc"'}, json.dumps([repo("public")]).encode()
        if len(calls) == 2:
            return 304, {}, b""
        return 429, {"X-RateLimit-Remaining": "0", "X-RateLimit-Reset": "5000"}, b""

    cache = PublicGitHubCache(fetcher=fetch, clock=lambda: now[0])
    assert cache.snapshot()["state"] == "fresh"
    assert cache.snapshot()["state"] == "fresh" and len(calls) == 1
    now[0] += 901
    assert cache.snapshot()["state"] == "fresh" and calls[-1] == '"abc"'
    now[0] += 901
    assert cache.snapshot()["state"] == "stale"
    assert cache.snapshot()["state"] == "stale" and len(calls) == 3
    now[0] += 90000
    assert cache.snapshot()["state"] == "unavailable"


def test_public_endpoint_uses_cached_sanitized_result(monkeypatch) -> None:
    fake = PublicGitHubCache(
        fetcher=lambda _: (
            200,
            {},
            json.dumps([repo("visible"), repo("private", private=True)]).encode(),
        ),
        clock=lambda: 1000,
    )
    monkeypatch.setattr(integrations, "github_cache", fake)
    response = TestClient(app).get("/api/v1/integrations/github")
    assert response.status_code == 200
    body = response.json()
    assert body["state"] == "fresh"
    assert [item["name"] for item in body["repositories"]] == ["visible"]
    assert "private" not in response.text

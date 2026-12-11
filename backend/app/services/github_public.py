"""Cached, fixed-target GitHub public repository reader."""

import json
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

GITHUB_USER = "himanshu2000-eng"
PROFILE_URL = f"https://github.com/{GITHUB_USER}"
API_URL = (
    f"https://api.github.com/users/{GITHUB_USER}/repos"
    "?type=owner&sort=updated&direction=desc&per_page=100"
)
FRESH_SECONDS = 900
STALE_SECONDS = 86400
MAX_RESPONSE_BYTES = 512_000


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, request, fp, code, msg, headers, newurl):  # type: ignore[override]
        return None


def fetch_public_repositories(etag: str | None) -> tuple[int, dict[str, str], bytes]:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "Himanshu-Portfolio-Public-Repositories",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if etag:
        headers["If-None-Match"] = etag
    request = Request(API_URL, headers=headers, method="GET")
    try:
        with build_opener(NoRedirect).open(request, timeout=4) as response:
            data = response.read(MAX_RESPONSE_BYTES + 1)
            if len(data) > MAX_RESPONSE_BYTES:
                raise ValueError("GitHub response exceeded the public cache limit")
            return response.status, dict(response.headers.items()), data
    except HTTPError as error:
        return error.code, dict(error.headers.items()), b""


def _date(value: object) -> str | None:
    if not isinstance(value, str):
        return None
    try:
        datetime.fromisoformat(value.replace("Z", "+00:00"))
        return value
    except ValueError:
        return None


def normalize_repositories(payload: bytes) -> list[dict[str, object]]:
    raw = json.loads(payload)
    if not isinstance(raw, list):
        raise ValueError("Expected a public repository list")
    repositories: list[dict[str, object]] = []
    for item in raw[:100]:
        if not isinstance(item, dict) or item.get("private") is not False:
            continue
        owner = item.get("owner")
        if not isinstance(owner, dict) or owner.get("login") != GITHUB_USER:
            continue
        name, url = item.get("name"), item.get("html_url")
        if (
            not isinstance(name, str)
            or not name
            or len(name) > 100
            or not isinstance(url, str)
            or url != f"{PROFILE_URL}/{name}"
        ):
            continue
        description = item.get("description")
        language = item.get("language")
        repositories.append(
            {
                "name": name,
                "url": url,
                "description": description[:240] if isinstance(description, str) else None,
                "language": language[:40] if isinstance(language, str) else None,
                "updated_at": _date(item.get("updated_at")),
                "featured": False,
            }
        )
    repositories.sort(key=lambda item: str(item["updated_at"] or ""), reverse=True)
    for item in repositories[:3]:
        item["featured"] = True
    return repositories


@dataclass
class CacheEntry:
    repositories: list[dict[str, object]]
    fetched_at: float
    etag: str | None


class PublicGitHubCache:
    def __init__(
        self,
        fetcher: Callable[
            [str | None], tuple[int, dict[str, str], bytes]
        ] = fetch_public_repositories,
        clock: Callable[[], float] = time.time,
    ) -> None:
        self.fetcher = fetcher
        self.clock = clock
        self.lock = threading.Lock()
        self.entry: CacheEntry | None = None
        self.retry_at = 0.0

    def snapshot(self) -> dict[str, object]:
        with self.lock:
            now = self.clock()
            if self.entry and now - self.entry.fetched_at < FRESH_SECONDS:
                return self._result("fresh", self.entry, now)
            if now >= self.retry_at:
                try:
                    status, headers, body = self.fetcher(self.entry.etag if self.entry else None)
                    normalized_headers = {key.lower(): value for key, value in headers.items()}
                    if status == 304 and self.entry:
                        self.entry.fetched_at = now
                        return self._result("fresh", self.entry, now)
                    elif status == 200:
                        repositories = normalize_repositories(body)
                        etag = normalized_headers.get("etag")
                        self.entry = CacheEntry(repositories, now, etag[:200] if etag else None)
                        return self._result("fresh", self.entry, now)
                    elif (
                        status in (403, 429)
                        or normalized_headers.get("x-ratelimit-remaining") == "0"
                    ):
                        reset = normalized_headers.get("x-ratelimit-reset", "")
                        self.retry_at = (
                            min(now + 3600, max(now + 60, float(reset)))
                            if reset.isdigit()
                            else now + 300
                        )
                    else:
                        self.retry_at = now + 60
                except (URLError, TimeoutError, OSError, ValueError, json.JSONDecodeError):
                    self.retry_at = now + 60
            if self.entry and now - self.entry.fetched_at < STALE_SECONDS:
                return self._result("stale", self.entry, now)
            return {
                "state": "unavailable",
                "profile_url": PROFILE_URL,
                "repositories": [],
                "featured_selection": "Three most recently updated public repositories",
                "fetched_at": None,
                "retry_after_seconds": max(0, round(self.retry_at - now)),
            }

    @staticmethod
    def _result(state: str, entry: CacheEntry, now: float) -> dict[str, object]:
        return {
            "state": state,
            "profile_url": PROFILE_URL,
            "repositories": entry.repositories,
            "featured_selection": "Three most recently updated public repositories",
            "fetched_at": datetime.fromtimestamp(entry.fetched_at).isoformat(),
            "age_seconds": max(0, round(now - entry.fetched_at)),
        }


github_cache = PublicGitHubCache()

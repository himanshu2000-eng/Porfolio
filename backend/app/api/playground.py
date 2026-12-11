"""Small, synthetic endpoints for the allowlisted API playground."""

import threading
import time
from collections import deque
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pydantic import BaseModel, ConfigDict, Field, StrictBool, StringConstraints

Category = Literal["accounting", "realtime", "api"]
Code = Annotated[str, StringConstraints(pattern=r"^DEMO-[A-Z]{2}-[0-9]{3}$", max_length=11)]

ITEMS: tuple[dict[str, str | int], ...] = tuple(
    {"id": index, "category": category, "label": f"Synthetic {category} sample {index:02d}"}
    for index, category in enumerate(("api", "accounting", "realtime") * 6, start=1)
)


class PlaygroundRateLimiter:
    def __init__(self) -> None:
        self.calls: dict[str, deque[float]] = {}
        self.global_calls: deque[float] = deque()
        self.lock = threading.Lock()

    def check(self, source: str) -> None:
        now = time.monotonic()
        with self.lock:
            for key, calls in list(self.calls.items()):
                if not calls or calls[-1] <= now - 60:
                    del self.calls[key]
            while self.global_calls and self.global_calls[0] <= now - 60:
                self.global_calls.popleft()
            calls = self.calls.setdefault(source, deque())
            while calls and calls[0] <= now - 60:
                calls.popleft()
            if len(calls) >= 60 or len(self.global_calls) >= 300:
                raise HTTPException(429, "Playground request limit reached; wait a minute")
            calls.append(now)
            self.global_calls.append(now)


limiter = PlaygroundRateLimiter()


def rate_limit(request: Request) -> None:
    limiter.check(request.client.host if request.client else "unknown")


router = APIRouter(prefix="/playground", tags=["playground"], dependencies=[Depends(rate_limit)])


class ValidationInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    code: Code
    quantity: int = Field(ge=1, le=20)
    active: StrictBool


@router.get("/items", summary="Paginate and filter synthetic records")
def list_items(
    response: Response,
    page: Annotated[int, Query(ge=1, le=20)] = 1,
    page_size: Annotated[int, Query(ge=1, le=10)] = 5,
    category: Category | None = None,
) -> dict[str, object]:
    """Return a page from a fixed, invented dataset."""
    filtered = [item for item in ITEMS if category is None or item["category"] == category]
    start = (page - 1) * page_size
    response.headers["X-Demo-Source"] = "synthetic"
    response.headers["Cache-Control"] = "no-store"
    return {
        "items": filtered[start : start + page_size],
        "page": page,
        "page_size": page_size,
        "total": len(filtered),
        "pages": (len(filtered) + page_size - 1) // page_size,
        "category": category,
    }


@router.post("/validate", summary="Validate a synthetic request")
def validate_example(data: ValidationInput, response: Response) -> dict[str, object]:
    """Demonstrate bounded JSON validation without persisting input."""
    response.headers["X-Demo-Source"] = "synthetic"
    response.headers["Cache-Control"] = "no-store"
    return {"accepted": True, "record": data.model_dump(), "message": "Synthetic payload validated"}


@router.get("/error", summary="Inspect a standardized error envelope")
def example_error(kind: Literal["not_found", "conflict"] = "not_found") -> None:
    """Return a safe, deliberate error through the shared exception handler."""
    if kind == "conflict":
        raise HTTPException(409, "Synthetic conflict example")
    raise HTTPException(404, "Synthetic record not found")

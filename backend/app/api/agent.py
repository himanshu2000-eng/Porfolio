"""Bounded public tool-calling demonstration."""

import asyncio
import threading
import time
from collections import deque
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.agent.engine import CompatibleToolProvider, agent_run, manual_run
from app.agent.tools import REGISTRY
from app.api.assistant import _provider
from app.rag.pipeline import INJECTION, SENSITIVE

router = APIRouter(prefix="/agent", tags=["agent"])
RequestText = Annotated[str, StringConstraints(min_length=3, max_length=500, strip_whitespace=True)]
_slots = asyncio.Semaphore(2)


class RunInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    mode: Literal["agent", "manual"]
    request: RequestText | None = None
    tool: str | None = Field(default=None, max_length=80)
    arguments: dict[str, object] = Field(default_factory=dict)


class Limiter:
    def __init__(self) -> None:
        self.calls: dict[str, deque[float]] = {}
        self.all_calls: deque[float] = deque()
        self.lock = threading.Lock()

    def check(self, source: str) -> None:
        now = time.monotonic()
        with self.lock:
            for key, calls in list(self.calls.items()):
                while calls and calls[0] < now - 60:
                    calls.popleft()
                if not calls:
                    del self.calls[key]
            while self.all_calls and self.all_calls[0] < now - 60:
                self.all_calls.popleft()
            calls = self.calls.setdefault(source, deque())
            if len(calls) >= 8 or len(self.all_calls) >= 50:
                raise HTTPException(429, "Agent request limit reached; wait a minute")
            calls.append(now)
            self.all_calls.append(now)


_limiter = Limiter()


def rate_limit(request: Request) -> None:
    _limiter.check(request.client.host if request.client else "unknown")


@router.get("/catalog")
def catalog() -> dict[str, object]:
    return {
        "mode": "live_tool_calling" if _provider() else "manual_only",
        "tools": [
            {
                "name": definition.name,
                "description": definition.description,
                "input_schema": definition.input_model.model_json_schema(),
            }
            for definition in REGISTRY.values()
        ],
        "limits": {"max_calls": 4, "max_rounds": 3, "timeout_seconds": 16},
    }


@router.post("/run", dependencies=[Depends(rate_limit)])
async def run(data: RunInput) -> dict[str, object]:
    start = time.monotonic()
    if data.mode == "manual":
        if not data.tool:
            raise HTTPException(422, "Select a tool")
        result = manual_run(data.tool, data.arguments)
        result["duration_ms"] = round((time.monotonic() - start) * 1000)
        return result
    if not data.request:
        raise HTTPException(422, "Enter a request")
    if SENSITIVE.search(data.request) or INJECTION.search(data.request):
        return {
            "mode": "refusal",
            "trace": [],
            "answer": (
                "I can use only approved public or synthetic tools. Confidential data and "
                "hidden instructions are unavailable."
            ),
            "tool_calls": 0,
            "duration_ms": 0,
        }
    configured = _provider()
    if configured is None:
        raise HTTPException(
            503, "No structured tool-calling provider is configured. Use manual tool inspection."
        )
    try:
        await asyncio.wait_for(_slots.acquire(), timeout=0.2)
    except TimeoutError as error:
        raise HTTPException(503, "Agent is busy; retry shortly") from error
    work = asyncio.create_task(
        asyncio.to_thread(agent_run, data.request, CompatibleToolProvider(configured))
    )
    try:
        result = await asyncio.wait_for(asyncio.shield(work), timeout=16)
        result["duration_ms"] = round((time.monotonic() - start) * 1000)
        return result
    except TimeoutError as error:
        raise HTTPException(504, "Agent request timed out") from error
    except (RuntimeError, ValueError, KeyError, TypeError, OSError) as error:
        raise HTTPException(503, "Structured tool-calling provider is unavailable") from error
    finally:
        if work.done():
            _slots.release()
        else:
            work.add_done_callback(lambda _: _slots.release())

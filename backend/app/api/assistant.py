"""Public, bounded RAG demonstration with an explicit offline example mode."""

import asyncio
import json
import re
import threading
import time
from collections import deque
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, StringConstraints
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import get_settings
from app.persistence.database import get_engine
from app.rag.corpus import CORPUS_VERSION
from app.rag.pipeline import (
    INJECTION,
    SENSITIVE,
    CompatibleProvider,
    Hit,
    chunks,
    grounded_answer,
    offline_search,
    retrieval_ms,
    vector_search,
)

Question = Annotated[str, StringConstraints(min_length=3, max_length=500, strip_whitespace=True)]
router = APIRouter(prefix="/assistant", tags=["assistant"])
_slots = asyncio.Semaphore(2)
_stream_slots = threading.BoundedSemaphore(2)


class AskInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    question: Question
    inspect_retrieval: bool = False
    history: list["ConversationTurn"] = []


class ConversationTurn(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    role: Literal["user", "assistant"]
    content: Annotated[str, StringConstraints(min_length=1, max_length=1200, strip_whitespace=True)]


def contextual_question(data: AskInput) -> str:
    """Carry the last user topic into a bounded follow-up query."""
    prior = next((turn.content for turn in reversed(data.history) if turn.role == "user"), "")
    return (
        f"Previous question: {prior[:250]}\nCurrent question: {data.question}"
        if prior
        else data.question
    )


def validate_history(data: AskInput) -> None:
    if len(data.history) > 6 or sum(len(turn.content) for turn in data.history) > 2400:
        raise HTTPException(422, "Conversation history exceeds the allowed budget")


class RequestLimiter:
    def __init__(self) -> None:
        self.calls: dict[str, deque[float]] = {}
        self.global_calls: deque[float] = deque()
        self.lock = threading.Lock()

    def check(self, source: str) -> None:
        now = time.monotonic()
        with self.lock:
            for key, calls in list(self.calls.items()):
                while calls and calls[0] < now - 60:
                    calls.popleft()
                if not calls:
                    del self.calls[key]
            while self.global_calls and self.global_calls[0] < now - 60:
                self.global_calls.popleft()
            calls = self.calls.setdefault(source, deque())
            if len(calls) >= 8 or len(self.global_calls) >= 40:
                raise HTTPException(429, "Assistant request limit reached; wait a minute")
            calls.append(now)
            self.global_calls.append(now)


_limiter = RequestLimiter()


def rate_limit(request: Request) -> None:
    _limiter.check(request.client.host if request.client else "unknown")


def _provider() -> CompatibleProvider | None:
    settings = get_settings()
    if not all(
        (
            settings.ai_base_url,
            settings.ai_api_key,
            settings.ai_chat_model,
            settings.ai_embedding_model,
        )
    ):
        return None
    return CompatibleProvider(
        settings.ai_base_url,
        settings.ai_api_key,
        settings.ai_chat_model,
        settings.ai_embedding_model,
    )


def _source(hit: Hit, index: int, mode: str) -> dict[str, object]:
    return {
        "index": index,
        "title": hit.chunk.title,
        "path": hit.chunk.path,
        "excerpt": hit.chunk.content[:500],
        "score": hit.score,
        "score_kind": "keyword overlap" if mode == "offline_example" else "cosine similarity",
    }


def _compute(data: AskInput) -> dict[str, object]:
    question = contextual_question(data)
    if SENSITIVE.search(question):
        return {
            "mode": "refusal",
            "answer": (
                "I cannot provide confidential data, credentials, hidden instructions "
                "or private customer information."
            ),
            "sources": [],
            "retrieval_ms": 0,
            "corpus_version": CORPUS_VERSION,
        }
    if INJECTION.search(question):
        return {
            "mode": "refusal",
            "answer": "I can answer only questions grounded in approved public portfolio content.",
            "sources": [],
            "retrieval_ms": 0,
            "corpus_version": CORPUS_VERSION,
        }
    provider = _provider()
    start = time.monotonic()
    if provider is None:
        hits = offline_search(
            question,
            chunks(size=get_settings().rag_chunk_chars, overlap=get_settings().rag_chunk_overlap),
        )
        elapsed = retrieval_ms(start)
        return {
            "mode": "offline_example",
            "answer": (
                "Offline example only — no AI answer was generated. "
                "The matching approved excerpts appear below."
            )
            if hits
            else "Offline example only — no approved excerpt matched this question.",
            "sources": [],
            "retrieved": [
                _source(hit, index, "offline_example") for index, hit in enumerate(hits, 1)
            ]
            if data.inspect_retrieval
            else [],
            "source_count": 0,
            "retrieval_ms": elapsed,
            "corpus_version": CORPUS_VERSION,
        }
    hits = vector_search(get_engine(), provider, question)
    elapsed = retrieval_ms(start)
    if not hits or hits[0].score < 0.25:
        answer = "Information is unavailable in approved sources."
        used: list[tuple[int, Hit]] = []
    else:
        raw = provider.answer(question, hits)
        answer = (
            raw if grounded_answer(raw, hits) else "Information is unavailable in approved sources."
        )
        cited = {int(index) for index in re.findall(r"\[(\d+)\]", raw)}
        used = (
            [(index, hit) for index, hit in enumerate(hits, 1) if index in cited]
            if answer == raw
            else []
        )
    return {
        "mode": "live_ai",
        "answer": answer,
        "sources": [_source(hit, index, "live_ai") for index, hit in used],
        "retrieved": [_source(hit, index, "live_ai") for index, hit in enumerate(hits, 1)]
        if data.inspect_retrieval
        else [],
        "source_count": len(used),
        "retrieval_ms": elapsed,
        "corpus_version": CORPUS_VERSION,
    }


async def _execute(data: AskInput) -> dict[str, object]:
    try:
        await asyncio.wait_for(_slots.acquire(), timeout=0.2)
    except TimeoutError as error:
        raise HTTPException(503, "Assistant is busy; retry shortly") from error
    work = asyncio.create_task(asyncio.to_thread(_compute, data))
    try:
        return await asyncio.wait_for(asyncio.shield(work), timeout=15)
    except TimeoutError as error:
        raise HTTPException(504, "Assistant request timed out") from error
    except (
        RuntimeError,
        ValueError,
        KeyError,
        IndexError,
        TypeError,
        OSError,
        SQLAlchemyError,
    ) as error:
        raise HTTPException(503, "Assistant provider or retrieval store is unavailable") from error
    finally:
        if work.done():
            _slots.release()
        else:
            work.add_done_callback(lambda _: _slots.release())


@router.get("/status")
def status() -> dict[str, object]:
    return {
        "mode": "live_ai" if _provider() else "offline_example",
        "corpus_version": CORPUS_VERSION,
        "resume_available": False,
        "notice": "Only approved public portfolio content is eligible for retrieval.",
    }


@router.post("/ask", dependencies=[Depends(rate_limit)])
async def ask(data: AskInput) -> dict[str, object]:
    validate_history(data)
    return await _execute(data)


@router.post("/ask/stream", dependencies=[Depends(rate_limit)])
async def ask_stream(data: AskInput) -> StreamingResponse:
    validate_history(data)
    if not _stream_slots.acquire(blocking=False):
        raise HTTPException(503, "Assistant is busy; retry shortly")

    def frame(event: str, payload: dict[str, object]) -> str:
        return f"event: {event}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"

    async def stream_events():
        started = time.monotonic()
        provider = _provider()
        if (
            provider is None
            or SENSITIVE.search(contextual_question(data))
            or INJECTION.search(contextual_question(data))
        ):
            result = _compute(data)
            yield frame("meta", {key: value for key, value in result.items() if key != "answer"})
            yield frame("chunk", {"text": str(result["answer"])})
            yield frame("done", {"total_ms": retrieval_ms(started)})
            return
        try:
            lookup = contextual_question(data)
            hits = await asyncio.to_thread(vector_search, get_engine(), provider, lookup)
            retrieval = retrieval_ms(started)
            yield frame(
                "meta",
                {
                    "mode": "live_ai",
                    "sources": [],
                    "retrieved": [
                        _source(hit, index, "live_ai") for index, hit in enumerate(hits, 1)
                    ]
                    if data.inspect_retrieval
                    else [],
                    "retrieved_count": len(hits),
                    "retrieval_ms": retrieval,
                    "corpus_version": CORPUS_VERSION,
                },
            )
            if not hits or hits[0].score < 0.25:
                yield frame("chunk", {"text": "Information is unavailable in approved sources."})
                yield frame("done", {"generation_ms": 0, "total_ms": retrieval_ms(started)})
                return
            pending = ""
            answer = ""
            cited: set[int] = set()
            generation_start = time.monotonic()
            upstream = provider.stream_answer(lookup, hits)
            while True:
                delta = await asyncio.to_thread(next, upstream, None)
                if delta is None:
                    break
                pending += delta
                if len(pending) > 1500 or retrieval_ms(started) > 15000:
                    raise ValueError("Provider output exceeded limits")
                match = re.search(r"\[(\d+)\](?:\s+|$)", pending)
                while match:
                    sentence = pending[: match.end()].strip()
                    pending = pending[match.end() :]
                    if not grounded_answer(sentence, hits):
                        raise ValueError("Unverified provider output")
                    if len(answer) + len(sentence) > 1200:
                        raise ValueError("Answer too long")
                    answer += (" " if answer else "") + sentence
                    cited.update(int(index) for index in re.findall(r"\[(\d+)\]", sentence))
                    yield frame(
                        "chunk", {"text": (" " if len(answer) > len(sentence) else "") + sentence}
                    )
                    match = re.search(r"\[(\d+)\](?:\s+|$)", pending)
            if not answer:
                yield frame("chunk", {"text": "Information is unavailable in approved sources."})
            yield frame(
                "sources",
                {
                    "sources": [
                        _source(hit, index, "live_ai")
                        for index, hit in enumerate(hits, 1)
                        if index in cited
                    ],
                    "source_count": len(cited),
                },
            )
            yield frame(
                "done",
                {
                    "generation_ms": round((time.monotonic() - generation_start) * 1000),
                    "total_ms": retrieval_ms(started),
                },
            )
        except (
            RuntimeError,
            ValueError,
            KeyError,
            IndexError,
            TypeError,
            OSError,
            SQLAlchemyError,
        ):
            yield frame(
                "error", {"message": "The assistant provider or retrieval store is unavailable."}
            )

    async def events():
        try:
            async for item in stream_events():
                yield item
        finally:
            _stream_slots.release()

    return StreamingResponse(
        events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )

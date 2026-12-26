"""Live OpenRouter RAG over the approved, persistent pgvector index."""

import asyncio
import json
import time
from collections.abc import AsyncIterator
from typing import Annotated, Literal, Protocol

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, StringConstraints
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import Settings, get_settings
from app.persistence.database import get_engine
from app.rag.answer_contract import (
    KNOWLEDGE_GAP,
    deterministic_answer,
    lookup_query,
    validate_generated_answer,
)
from app.rag.cloud_embeddings import CloudEmbeddings
from app.rag.corpus import CORPUS_VERSION
from app.rag.openrouter import OpenRouterError, OpenRouterProvider
from app.rag.pipeline import INJECTION, SENSITIVE, Hit, rank_hybrid, vector_search_vector
from app.rag.usage import guard

router = APIRouter(prefix="/ai", tags=["assistant"])
slots = asyncio.Semaphore(get_settings().ai_max_concurrent_requests)
Question = Annotated[str, StringConstraints(min_length=3, max_length=2000, strip_whitespace=True)]


class LiveProvider(Protocol):
    """Provider boundary used by the public RAG service."""

    async def verify_model(self) -> dict: ...

    def stream_answer(
        self, question: str, hits: list[Hit], history: list[dict[str, str]]
    ) -> AsyncIterator[tuple[str, object]]: ...

    async def close(self) -> None: ...


def make_provider(settings: Settings) -> LiveProvider:
    if settings.llm_provider == "openrouter":
        return OpenRouterProvider(settings)
    raise OpenRouterError("unconfigured")


class Turn(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    role: Literal["user", "assistant"]
    content: Annotated[str, StringConstraints(min_length=1, max_length=1200, strip_whitespace=True)]


class ChatInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    question: Question
    history: list[Turn] = []
    inspect_retrieval: bool = False


def available() -> bool:
    settings = get_settings()
    return bool(
        settings.ai_enabled
        and settings.llm_provider == "openrouter"
        and settings.openrouter_api_key
        and settings.openrouter_model
        and settings.gemini_api_key
    )


def validate(data: ChatInput) -> str:
    settings = get_settings()
    if len(data.question) > settings.ai_max_input_characters:
        raise HTTPException(422, "Question exceeds the configured size limit")
    if len(data.history) > settings.ai_max_conversation_messages:
        raise HTTPException(422, "Conversation history exceeds the allowed budget")
    if sum(len(turn.content) for turn in data.history) > 4000:
        raise HTTPException(422, "Conversation history exceeds the allowed budget")
    if SENSITIVE.search(data.question) or INJECTION.search(data.question):
        raise HTTPException(422, "Ask about approved public portfolio information only")
    return lookup_query(data.question, [turn.model_dump() for turn in data.history])


def frame(event: str, payload: dict[str, object]) -> str:
    return f"event: {event}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"


def source(hit: Hit, index: int) -> dict[str, object]:
    return {
        "index": index,
        "source_id": hit.chunk.source_id,
        "title": hit.chunk.title,
        "path": hit.chunk.path,
        "excerpt": hit.chunk.content[:500],
        "score": hit.score,
        "score_kind": "cosine similarity",
    }


def public_error(error: Exception) -> str:
    if isinstance(error, OpenRouterError):
        return {
            "provider_quota": "The AI provider's usage limit has been reached.",
            "model_unavailable": "The configured AI model is unavailable.",
            "pricing_unverified_or_paid": "The selected model has no verified free pricing.",
            "authentication_failed": "The AI provider authentication failed.",
            "insufficient_credit": "The AI provider account has insufficient credit.",
        }.get(error.kind, "The AI assistant is temporarily unavailable.")
    if isinstance(error, TimeoutError):
        return "The assistant request timed out. Please try again."
    return "The AI assistant is temporarily unavailable."


async def run(data: ChatInput, request: Request) -> AsyncIterator[str]:
    settings = get_settings()
    if not available():
        raise HTTPException(503, "AI is unavailable until the server is configured")
    query = validate(data)
    try:
        fingerprint = guard.reserve_duplicate(
            request.client.host if request.client else "unknown", query
        )
    except HTTPException as error:
        yield frame("error", {"message": str(error.detail)})
        return
    try:
        await asyncio.wait_for(slots.acquire(), timeout=0.2)
    except TimeoutError as error:
        guard.release_duplicate(fingerprint)
        raise HTTPException(503, "The assistant is busy. Please try again later.") from error
    try:
        identity = await asyncio.to_thread(
            guard.admit,
            get_engine(),
            settings,
            request.client.host if request.client else "unknown",
        )
    except HTTPException as error:
        slots.release()
        guard.release_duplicate(fingerprint)
        yield frame("error", {"message": str(error.detail)})
        return
    except SQLAlchemyError:
        slots.release()
        guard.release_duplicate(fingerprint)
        yield frame("error", {"message": "The AI assistant is temporarily unavailable."})
        return
    try:
        provider = make_provider(settings)
    except (OpenRouterError, ValueError):
        slots.release()
        guard.release_duplicate(fingerprint)
        yield frame("error", {"message": "The AI assistant is temporarily unavailable."})
        return
    started = time.monotonic()
    try:
        async with asyncio.timeout(settings.ai_request_timeout_seconds):
            embedder = CloudEmbeddings(settings)
            vector = (await embedder.embed_async([query]))[0]
            embedding_model = embedder.model
            candidates = await asyncio.to_thread(
                vector_search_vector, get_engine(), vector, embedding_model,
                max(20, settings.rag_top_k * 3),
            )
            hits = rank_hybrid(query, candidates, settings.rag_top_k)
            retrieval_ms = round((time.monotonic() - started) * 1000)
            yield frame(
                "meta",
                {
                    "mode": "live_ai",
                    "model": settings.openrouter_model,
                    "provider": settings.llm_provider,
                    "embedding_model": embedding_model,
                    "corpus_version": CORPUS_VERSION,
                    "sources": [],
                    "retrieved": [source(hit, i) for i, hit in enumerate(hits, 1)]
                    if data.inspect_retrieval
                    else [],
                    "retrieved_count": len(hits),
                    "retrieval_ms": retrieval_ms,
                    "embedding_status": "complete",
                    "retrieval_status": "complete" if hits else "empty",
                    "answer_mode": "pending",
                },
            )
            if not hits or hits[0].score < 0.25:
                yield frame("chunk", {"text": KNOWLEDGE_GAP})
                yield frame("sources", {"sources": [], "source_count": 0})
                yield frame("done", {
                    "generation_ms": 0,
                    "total_ms": retrieval_ms,
                    "answer_mode": "knowledge_gap",
                    "answer_status": "retrieval_empty" if not hits else "retrieval_weak",
                })
                return
            direct = deterministic_answer(data.question, hits)
            if direct:
                yield frame("chunk", {"text": direct.text})
                yield frame("sources", {
                    "sources": [source(hits[index - 1], index) for index in direct.cited_indices],
                    "source_count": len(direct.cited_indices),
                })
                yield frame("done", {
                    "generation_ms": 0,
                    "total_ms": retrieval_ms,
                    "answer_mode": direct.mode,
                    "answer_status": direct.status,
                })
                return
            await provider.verify_model()
            generation_start = time.monotonic()
            first_token_ms: int | None = None
            raw_answer = ""
            token_input: int | None = None
            token_output: int | None = None
            stream = provider.stream_answer(
                data.question, hits, [turn.model_dump() for turn in data.history]
            )
            async for kind, value in stream:
                if await request.is_disconnected():
                    return
                if kind == "usage":
                    token_input = (
                        value.get("prompt_tokens")
                        if isinstance(value, dict)
                        else getattr(value, "prompt_token_count", None)
                    )
                    token_output = (
                        value.get("completion_tokens")
                        if isinstance(value, dict)
                        else getattr(value, "candidates_token_count", None)
                    )
                    continue
                if kind == "model":
                    yield frame("model", {"model": str(value)})
                    continue
                delta = str(value)
                if first_token_ms is None:
                    first_token_ms = round((time.monotonic() - started) * 1000)
                raw_answer += delta
                if len(raw_answer) > 6000:
                    raise OpenRouterError("output_limit")
            grounded = validate_generated_answer(raw_answer, hits)
            yield frame("chunk", {"text": grounded.text})
            yield frame(
                "sources",
                {
                    "sources": [source(hits[index - 1], index) for index in grounded.cited_indices],
                    "source_count": len(grounded.cited_indices),
                },
            )
            if token_input is not None or token_output is not None:
                await asyncio.to_thread(
                    guard.record_tokens,
                    get_engine(),
                    identity,
                    max(0, token_input or 0)
                    + max(0, token_output or 0)
                    - settings.ai_max_output_tokens,
                )
            yield frame(
                "done",
                {
                    "generation_ms": round((time.monotonic() - generation_start) * 1000),
                    "first_token_ms": first_token_ms,
                    "total_ms": round((time.monotonic() - started) * 1000),
                    "input_tokens": token_input,
                    "output_tokens": token_output,
                    "answer_mode": grounded.mode,
                    "answer_status": grounded.status,
                    "citation_format": grounded.citation_format,
                    "citation_punctuation": grounded.citation_punctuation,
                },
            )
    except (
        OpenRouterError,
        TimeoutError,
        SQLAlchemyError,
        OSError,
        RuntimeError,
        ValueError,
    ) as error:
        reason = error.kind if isinstance(error, OpenRouterError) else type(error).__name__.lower()
        yield frame("error", {"message": public_error(error), "reason": reason})
    finally:
        # The reserved output budget is retained when actual usage is unavailable.
        try:
            await provider.close()
        finally:
            slots.release()
            guard.release_duplicate(fingerprint)


@router.get("/status")
def status() -> dict[str, object]:
    return {
        "mode": "live_ai" if available() else "unavailable",
        "corpus_version": CORPUS_VERSION,
        "notice": "Only approved public portfolio content is eligible for retrieval.",
    }


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "configured" if available() else "unavailable"}


@router.post("/chat/stream")
async def chat_stream(data: ChatInput, request: Request) -> StreamingResponse:
    if not get_settings().ai_streaming_enabled:
        raise HTTPException(503, "AI streaming is disabled")
    # Validate and reject missing configuration before opening the event stream.
    validate(data)
    if not available():
        raise HTTPException(503, "AI is unavailable until the server is configured")
    return StreamingResponse(
        run(data, request),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@router.post("/chat")
@router.post("/rag/query")
async def chat(data: ChatInput, request: Request) -> dict[str, object]:
    answer = ""
    meta: dict[str, object] = {}
    async for event in run(data, request):
        lines = event.split("\n")
        kind = lines[0].removeprefix("event: ")
        payload = json.loads(lines[1].removeprefix("data: "))
        if kind == "error":
            raise HTTPException(503, payload["message"])
        if kind == "chunk":
            answer += str(payload["text"])
        else:
            meta.update(payload)
    return {"answer": answer, **meta}

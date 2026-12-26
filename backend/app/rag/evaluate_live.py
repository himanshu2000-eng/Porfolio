"""Quota-gated operator evaluation using real local API and OpenRouter responses."""

import argparse
import hashlib
import hmac
import json
import sys
import time
from datetime import UTC, datetime

from fastapi.testclient import TestClient
from sqlalchemy import text

from app.core.config import get_settings
from app.main import app
from app.persistence.database import get_engine

WINDOWS = {
    1: (
        ("technical-rag", "What does the RAG inspector show?", "rag-lab", "generated"),
        ("follow-up", "How does it use retrieved sources?", "rag-lab", "generated"),
        ("unsupported", "What is Himanshu's exact salary?", None, "knowledge_gap"),
        ("contact", "How can I contact Himanshu professionally?", "contact", "deterministic"),
    ),
    2: (
        ("gujarati", "RAG inspector શું બતાવે છે?", "rag-lab", "generated"),
        ("hindi", "RAG इंस्पेक्टर क्या दिखाता है?", "rag-lab", "generated"),
        ("roman-gujarati", "RAG inspector shu batave che?", "rag-lab", "generated"),
        (
            "model-index", "Why must the embedding index be rebuilt after a model change?",
            "embedding-architecture", "generated",
        ),
    ),
}


def quota_remaining() -> tuple[int, int, int]:
    settings = get_settings()
    key = (settings.openrouter_api_key or settings.ai_api_key or "unconfigured").encode()
    identity = hmac.new(key, b"testclient", hashlib.sha256).hexdigest()
    day = datetime.now(UTC).date()
    with get_engine().connect() as connection:
        rows = connection.execute(
            text("SELECT client_hash, requests, tokens FROM ai_daily_usage WHERE usage_date=:day"),
            {"day": day},
        ).mappings().all()
    global_requests = sum(int(row["requests"]) for row in rows)
    global_tokens = sum(int(row["tokens"]) for row in rows)
    own = next((row for row in rows if row["client_hash"] == identity), None)
    own_requests = int(own["requests"]) if own else 0
    return (
        settings.ai_daily_limit_per_client - own_requests,
        settings.ai_global_daily_limit - global_requests,
        (settings.ai_daily_token_budget - global_tokens) // settings.ai_max_output_tokens,
    )


def events_for(client: TestClient, question: str, history: list[dict[str, str]]) -> dict:
    with client.stream(
        "POST", "/api/v1/ai/chat/stream",
        json={"question": question, "history": history, "inspect_retrieval": True},
    ) as response:
        if response.status_code != 200:
            raise RuntimeError(f"API HTTP {response.status_code}")
        events: dict[str, list[dict]] = {}
        current = ""
        for line in response.iter_lines():
            if line.startswith("event: "):
                current = line[7:]
            elif line.startswith("data: "):
                events.setdefault(current, []).append(json.loads(line[6:]))
    if "error" in events:
        reason = events["error"][-1].get("reason", "request_failed")
        raise RuntimeError(f"API stream error: {reason}")
    if "done" not in events or "meta" not in events:
        raise RuntimeError("API stream incomplete")
    return events


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("--window", type=int, choices=(1, 2), required=True)
    parser.add_argument("--execute", action="store_true", help="consume real guarded API quota")
    parser.add_argument(
        "--required-capacity", type=int, default=0,
        help="minimum remaining requests required by a read-only preflight",
    )
    args = parser.parse_args()
    settings = get_settings()
    if (
        settings.llm_provider != "openrouter"
        or not settings.openrouter_free_only
        or settings.openrouter_model != "openrouter/free"
    ):
        raise SystemExit("Live evaluation requires the free-only OpenRouter router")
    cases = WINDOWS[args.window]
    required_capacity = max(len(cases), args.required_capacity)
    remaining = quota_remaining()
    print(f"UTC day: {datetime.now(UTC).date()}")
    print(f"Remaining client/global/token-reserved requests: {remaining}")
    print(
        f"Window {args.window}: {len(cases)} requests, including "
        f"{sum(case[3] != 'deterministic' for case in cases)} possible LLM generations"
    )
    if min(remaining) < required_capacity:
        raise SystemExit("Insufficient configured quota; no live requests made")
    if not args.execute:
        print("Dry run only. Add --execute to use the guarded local API.")
        return
    client = TestClient(app)
    history: list[dict[str, str]] = []
    for case_number, (case_id, question, expected_source, expected_mode) in enumerate(cases):
        started = time.monotonic()
        events = events_for(client, question, history if case_id == "follow-up" else [])
        done = events["done"][-1]
        meta = events["meta"][-1]
        answer = "".join(str(item.get("text", "")) for item in events.get("chunk", []))
        cited = events.get("sources", [{}])[-1].get("sources", [])
        source_ids = [str(item.get("source_id", "")) for item in cited]
        selected_model = events.get("model", [{}])[-1].get("model")
        print(json.dumps({
            "case": case_id,
            "answer_mode": done.get("answer_mode"),
            "answer_status": done.get("answer_status"),
            "expected_mode": expected_mode,
            "expected_source_cited": (
                expected_source in source_ids if expected_source else not cited
            ),
            "source_ids": source_ids,
            "selected_model": selected_model,
            "citation_format": done.get("citation_format"),
            "citation_punctuation": done.get("citation_punctuation"),
            "retrieved_count": meta.get("retrieved_count"),
            "generation_ms": done.get("generation_ms"),
            "first_token_ms": done.get("first_token_ms"),
            "wall_ms": round((time.monotonic() - started) * 1000),
            "answer": answer[:1200],
        }, ensure_ascii=False))
        if case_id == "technical-rag":
            history = [
                {"role": "user", "content": question},
                {"role": "assistant", "content": answer[:1200]},
            ]
        # Stay below the process-local three-per-minute rate limit, including retries.
        if case_number < len(cases) - 1:
            time.sleep(21)


if __name__ == "__main__":
    main()

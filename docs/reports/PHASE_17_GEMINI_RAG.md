# Phase 17 — Gemini live RAG implementation

Date: 2026-12-19 (Asia/Calcutta). Local implementation only. No commit, push or deployment.

## Existing implementation audit

The portfolio already had a shared Angular chat component and global launcher, SSE parsing, an approved seven-document manifest, incremental pgvector indexing, 256-dimensional embeddings, an OpenAI-compatible HTTPS adapter and an offline keyword example. The old public chat route used the older adapter, strict extractive sentences and process-local rate limits. Its inspector showed real retrieval timings only when the provider worked; local RAG storage had previously been documented empty. The production Nginx API proxy did not explicitly disable response buffering. The Phase 15 professional project drafts were internal and not approved for AI republication.

## Implemented

- Added the official `google-genai` 3.12.0 Python SDK and a separate Gemini adapter behind a provider protocol, with asynchronous generation and query embedding, typed errors, a bounded timeout and a model/embedding verification CLI. The version supports Python >=3.11; this backend requires >=3.13. Added `python-dotenv` 1.2.4 for the key-only model listing command; it supports Python >=3.10. [SDK package](https://pypi.org/project/google-genai/), [SDK async and embedding documentation](https://googleapis.github.io/python-genai/), [dotenv package](https://pypi.org/project/python-dotenv/).
- Added `/api/v1/ai/chat`, `/chat/stream`, `/rag/query`, `/health` and `/status` with typed requests. The existing Angular chat uses the new SSE path. Both chat and inspector share one live retrieval service and the existing pgvector index. SSE reports real model text deltas, public sources, scores, measured times and token usage when returned by Gemini.
- Added PostgreSQL migration 0003 for atomic daily request and token admission. Per-minute limits, two concurrent requests and duplicate in-flight question protection are process-local. Output tokens are reserved at admission, then adjusted when provider usage is returned. Input/history/output limits and an AI kill switch are configurable. Transient provider start failures have bounded retries with exponential backoff; quota responses are not retried.
- Added an approved public contact-path entry and bumped the corpus version. No named professional project detail, resume text or private repository was indexed. The existing manifest still hashes chunks, detects duplicate documents and incrementally reuses vectors.
- Added server-only environment examples, production API environment forwarding, Nginx unbuffered streaming, documentation and fake-provider route tests.

## Files changed

The backend test list includes `tests/test_ai_usage.py` alongside `tests/test_ai_live.py`.

Backend: `pyproject.toml`, `uv.lock`, `app/core/{config,body_limit}.py`, `app/main.py`, `app/api/ai_live.py`, `app/rag/{gemini,usage,verify_gemini,pipeline,ingest,knowledge.json}`, `migrations/versions/0003_ai_usage.py`, `tests/test_ai_live.py`, `backend/.env.example`. Frontend: `assistant-chat.service.ts`, `assistant-chat.component.{ts,scss,spec.ts}`, `e2e/assistant.spec.ts`, `playwright.config.ts`. Infrastructure: `compose.prod.yaml`, `nginx.conf`, root `.env.example`. Documentation: `ARCHITECTURE.md`, `SECURITY.md`, `CONTENT_SOURCE.md`, `IMPLEMENTATION_STATUS.md`, `AI_ASSISTANT_OPERATIONS.md`, `README.md`, this report.

## Validation and limits

Backend Ruff and compilation passed; 52 tests passed and 1 database integration test skipped. The approved manifest validated with 8 documents. Frontend TypeScript, 7 unit tests and the production build passed; 13 routes prerendered. The focused assistant Playwright suite passed 3 tests, including the mobile launcher, on a fresh local development server. Repository-wide Prettier flagged 71 files, mostly existing formatting, so the broad lint gate did not pass. Live Gemini calls were attempted after the key was saved, but all returned HTTP 403. Model access, a populated index, end-to-end SSE across production hosting, quota-store integration against a live database and public deployment remain unverified.

`tests/test_ai_usage.py` also exercises duplicate admission and daily request/token budget decisions with an isolated test store. Database transaction semantics remain unverified without a live PostgreSQL integration run.

Streaming releases provider text when a valid retrieved citation marker completes a segment. A model may still make an unsupported claim with a valid source number. Prompt instructions and public-corpus boundaries reduce that risk; they do not provide a formal factuality guarantee. Application request and token limits cover cooperating workers on one PostgreSQL database; per-minute, duplicate and concurrency limits are per process. No automatic paid infrastructure or billing activation was added. Detailed named professional project knowledge remains blocked by `CONTENT_SOURCE.md` approval gates.

## Owner activation

Live follow-up after the owner saved the key locally: the official `google-genai` SDK returned HTTP 403 for `models.list`, a minimal `generate_content` request to `gemini-3.1-flash-lite`, and a 256-dimensional `embed_content` request to `gemini-embedding-001`. A sanitized inspection of the provider error identified the Generative Language API as unused or disabled for the key's project. Because listing failed, the complete project-specific model inventory could not be retrieved. No 429 quota or billing-specific error was observed. The key was never printed and remains in the ignored backend `.env`. Backend Ruff and 52 tests passed after this follow-up (1 database test skipped).

Initial configuration check: `backend/.env` was absent, the root `.env` contained no Gemini key, and neither `GEMINI_API_KEY` nor `GOOGLE_API_KEY` was present in the process environment. An ignored backend `.env` was created with `gemini-3.1-flash-lite` for generation and `gemini-embedding-001` for embeddings; the owner subsequently saved the key locally. Startup validation was adjusted so a model-only configuration reports AI unavailable rather than stopping the portfolio.

The owner can run `uv run python -m app.rag.verify_gemini --list-models` after setting the key to choose an accessible Flash or Flash-Lite model ID without displaying the key.

Set `GEMINI_API_KEY` and a verified project-accessible `GEMINI_MODEL` in the backend environment, following `backend/.env.example`. Then run from `backend/`: `uv sync`, `uv run alembic upgrade head`, `uv run python -m app.rag.verify_gemini`, `uv run python -m app.rag.ingest --validate-only`, `uv run python -m app.rag.ingest`. Start the existing API and frontend and ask a varied question in `/lab/assistant`; inspect citations and measured data. Configure provider quotas and billing alerts in the Google account before public traffic. Review and approve any additional professional project text in the content ledger before adding it to `knowledge.json`.

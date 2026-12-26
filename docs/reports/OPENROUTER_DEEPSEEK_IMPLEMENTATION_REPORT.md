# OpenRouter and DeepSeek migration report

Date: 2026-12-20. The owner supplied the backend configuration for live checks.

## Audit and decisions

Changed for this migration: `backend/app/core/config.py`,
`backend/app/api/ai_live.py`, `backend/app/rag/openrouter.py`,
`backend/app/rag/local_embeddings.py`, `backend/app/rag/pipeline.py`,
`backend/app/rag/ingest.py`, `backend/app/rag/usage.py`, the two operator
verification scripts, migration `0004_local_embeddings.py`, backend tests,
`backend/pyproject.toml`, `backend/uv.lock`, both environment examples,
`backend/Dockerfile`, both Compose files, the Angular assistant service,
the live Playwright test, README, and architecture, security, status and
operations documents. Earlier uncommitted edits remain in the working tree.

The existing live route used `GeminiProvider` for both generation and 256-dimensional
embeddings. The approved JSON manifest, incremental pgvector ingestion, SSE API, shared
Angular chat state, inspector and persistent daily quota were already present. The migration
adds `OpenRouterProvider` for generation and `LocalEmbeddings` for MiniLM vectors. No new
chatbot, corpus or vector service was introduced. Existing uncommitted work was preserved.

Migration 0004 deletes incompatible Gemini vectors and changes the index column to
384 dimensions. Re-run ingestion after migration. The model is loaded once per process and
its model files are cached by the sentence-transformers/Hugging Face runtime. The index
cannot serve requests until migration and ingestion complete.

## Owner setup

In `backend/.env`, set:

```env
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=<your key>
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=<exact ID from discovery>
OPENROUTER_FREE_ONLY=true
EMBEDDING_PROVIDER=local
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
AI_ENABLED=true
AI_STREAMING_ENABLED=true
```

Run from `backend`:

```powershell
uv sync --locked
uv run alembic upgrade head
uv run python -m app.rag.verify_openrouter
uv run python -m app.rag.verify_openrouter --generate
uv run python -m app.rag.verify_openrouter --stream
uv run python -m app.rag.ingest --rebuild
uv run python -m app.rag.verify_live_rag
uv run uvicorn app.main:app --reload
```

The verifier lists exact DeepSeek IDs, context windows and input/output catalog prices.
The current catalog returned no free DeepSeek ID. The owner selected `openrouter/free`,
whose catalog entry has zero prompt and completion pricing. It may select a non-DeepSeek
model. The router is documented by OpenRouter as selecting only free models.
The verifier does not print the API key. Call `/api/v1/ai/chat/stream` to test full RAG.
Production uses the same variables in `infra/compose.prod.yaml`; persist PostgreSQL and
ensure enough memory and disk for PyTorch, the MiniLM model and its cache. This host sizing
has not been measured. Deploy only after those checks.

## Checks and limits

Backend suite: 55 passed, 1 skipped. Python compilation and Ruff passed.
Frontend typecheck, 7 unit tests and production build passed in a Node container.
Repository-wide Prettier check reports 67 existing files outside this migration.
Live authentication, minimal generation and streaming succeeded with `openrouter/free`.
MiniLM loaded and produced 384-dimensional vectors. Migration 0004 and ingestion
completed; 8 approved chunks were indexed. Semantic retrieval returned five chunks.
The real SSE API completed two turns with live inspector events; the contextual
follow-up cited two sources. The first turn fell back to the knowledge-gap answer
without citations. This variability is a limitation of the free router.
The live Chromium test passed through the global launcher, shared conversation
and AI Lab inspector. The local API and frontend proxy report `live_ai` and the
PostgreSQL readiness endpoint reports `ready`.

Free-only pricing validation rejects paid charges and missing charges except the
documented `openrouter/free` and `:free` variants with zero token prices.
OpenRouter request payloads set zero maximum token pricing; the free router may fall
back among free models only. Public answer citations are constrained to retrieved source indices, but factual
faithfulness still depends on model behavior and should be manually reviewed. The existing
daily guard counts each chat admission; retry attempts are currently absent. The in-process
minute and concurrency guards are not shared across multiple workers. This requires
production review. Model files and PyTorch significantly increase image size; memory and
CPU requirements are unverified here.

The Linux API image build pulled CUDA dependencies despite CPU-only use. It
exhausted the system drive during image export, so containerized API hosting is
unverified. The unused 20 GB Docker build cache was pruned, and the pgvector
database recovered. A cached VS Code installer was temporarily moved to
`.docker-recovery/` to free system-drive space; it remains intact. Choose a
CPU-only PyTorch wheel and revalidate the lock and container build before
production deployment. The local Python backend and frontend proxy are live.

OpenRouter's current documentation describes the `/models` catalog, the
`/chat/completions` SSE API, free-model limits and provider `max_price` routing:
[API FAQ](https://openrouter.ai/docs/faq),
[free models](https://openrouter.ai/collections/free-models),
[routing](https://openrouter.ai/blog/insights/model-routing/).

## Quota verification

The existing PostgreSQL guard enforces per-client minute and daily limits, a
shared global daily budget, duplicate-request protection and a token reserve.
Automated tests cover the minute, per-client and global limits. The configured
three-request concurrency ceiling is applied at API startup. The in-memory
minute and concurrency controls remain per-process; use one API worker or move
those controls to a shared store before scaling horizontally.

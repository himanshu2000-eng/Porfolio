# Phase 09 implementation report — RAG and AI portfolio assistant

Date: 2026-12-11 (Asia/Calcutta)

## Delivered

`/lab/assistant` offers a grounded portfolio question interface with example questions, source links, retrieval inspection, score interpretation, measured retrieval duration, and a server-sent event option. It labels offline keyword examples separately from live AI. The offline mode returns excerpts and explicitly states that no AI answer was generated. Backend errors, timeouts and refusals have visible states.

The backend corpus is a small hand-curated allowlist. It contains owner-supplied profile and skill facts, the evidence status of case study drafts, conceptual diagram status, and this portfolio's own lab descriptions. It excludes resume text, case study names for AI republication, unverified narratives, proprietary source, credentials and customer information. No repository crawl, upload route or public ingestion endpoint exists. The operator-only `python -m app.rag.ingest` command normalizes and chunks that corpus, requests 256-dimensional embeddings, and writes versioned records to the `portfolio_rag_chunks` pgvector table created by Alembic revision `0002_rag_chunks`.

Provider-independent embedding and answer protocols separate retrieval from the configured HTTPS JSON adapter. The adapter uses environment variables for base URL, key, chat model and embedding model; it requires a provider that supports an OpenAI-compatible embeddings/chat JSON interface and 256-dimensional embeddings. No provider is selected by default. Live retrieval uses pgvector cosine distance to select up to three same-version, same-model excerpts. Model output is accepted only when every answer sentence reproduces a complete cited public source sentence. Otherwise the service answers that information is unavailable. The SSE path sends validated metadata and answer chunks after this check, so it does not leak unvalidated generated tokens.

## Configuration and operation

1. Keep all four `AI_*` values unset for offline example mode. The browser can inspect keyword matches without a database or provider.
2. For live mode, configure `AI_BASE_URL`, `AI_API_KEY`, `AI_CHAT_MODEL` and `AI_EMBEDDING_MODEL` in the server environment. The URL must use HTTPS; the selected embedding model must accept `dimensions: 256` and return exactly 256 finite values.
3. Apply `alembic upgrade head` against a PostgreSQL server with the `vector` extension available. Run `python -m app.rag.ingest` as an operator. Re-ingest after reviewed corpus or model changes. Do not expose the ingestion command as a visitor action.

The existing Compose database image is `pgvector/pgvector:0.8.7-pg17-bookworm`; no package or lockfile dependency was added. The [pgvector project](https://github.com/pgvector/pgvector) documents PostgreSQL 15+ support and cosine search; the [pgvector Python project](https://github.com/pgvector/pgvector-python) documents SQLAlchemy/psycopg integration, although this implementation uses bounded parameterized SQL without adding that package. FastAPI's [streaming guidance](https://fastapi.tiangolo.com/advanced/stream-data/) informed the SSE response. Existing dependency versions were retained.

## Safety and accessibility

- The assistant accepts 3–500 character questions and at most 4 KiB POST bodies. It limits requests to 8 per source IP and 40 globally per minute per process, two concurrent computations, a 0.2-second queue wait, 15-second API wait, six-second provider HTTP timeouts, and a 300-token model answer budget. The provider receives at most three short public excerpts.
- Questions requesting confidential material or hidden instructions are declined. The fixed corpus has no visitor-writable content. Retrieved text is marked as data in the provider prompt; the final extractive citation check rejects unsupported and injected claims. The UI shows no system prompt, provider key or private reasoning.
- Labeled native controls, a mode notice, visible error text, source links, text score explanations and mobile stacking support keyboard and narrow-screen use. The score is labeled as keyword overlap or cosine similarity, never as a truth probability.

## Modified files

- Backend: `backend/app/core/config.py`, `body_limit.py`, `app/main.py`, `app/api/assistant.py`, `app/rag/{corpus,pipeline,ingest}.py`, `backend/migrations/versions/0002_rag_chunks.py`, and `backend/tests/test_assistant.py`.
- Frontend: `frontend/src/app/features/assistant/assistant.page.ts`, `.scss`, `frontend/src/app/app.routes.ts`, `frontend/src/app/features/lab/lab.page.ts`, and `frontend/e2e/assistant.spec.ts`.
- Configuration: `.env.example`, `infra/compose.prod.yaml`.
- Documentation: `docs/PORTFOLIO_BLUEPRINT.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `CONTENT_SOURCE.md`, `SECURITY.md`, `IMPLEMENTATION_STATUS.md`, this report, and `docs/reports/screenshots/phase-09-assistant-desktop.png`.

## Verification

| Check | Result |
| --- | --- |
| Backend Ruff lint, changed-file format and Python compile | Passed |
| Backend pytest | 32 passed; 1 existing database integration test skipped; 3 dependency/test-client deprecation warnings |
| Alembic offline SQL generation | Passed; emitted `CREATE EXTENSION vector`, `vector(256)` table and source index |
| Frontend typecheck, lint, production build | Passed |
| Frontend unit tests | 5 passed |
| Playwright Chromium | 29 passed, including three assistant tests for offline labeling, retrieval, SSE, refusal, backend failure and mobile width |
| Visual review | Desktop assistant capture inspected |
| `git diff --check` | Passed |

The live provider and pgvector database path could not be exercised here: no provider credentials were configured, the development database at port 5433 was unavailable, and this machine has no Docker runtime. Mocked provider tests cover supported citations, rejected unsupported claims and unavailable retrieval. The migration was rendered as offline SQL but not applied to a live pgvector database. No production answer quality or provider interoperability is claimed.

## Residual limitations

The corpus deliberately cannot answer detailed professional project or resume questions until approved material is supplied. Extractive validation trades answer flexibility for a stronger grounding boundary; supported paraphrases can be withheld. The SSE route buffers generation until grounding completes, then streams validated text chunks rather than forwarding raw provider tokens. Rate counters and concurrency controls are process-local; a multi-worker deployment needs shared limits and a provider egress policy. Live database migration, provider compatibility, TLS/proxy behavior, and sustained-load performance remain unverified. No commit, push, deployment or publication was performed.

# Himanshu AI knowledge and operations

## Pending project knowledge and live validation (2026-12-20)

Review `AI_RAG_PROJECT_KNOWLEDGE_APPROVAL.md` section by section. The six
professional project drafts and their separate proposed-question set are not
part of the approved manifest or active evaluation. Do not ingest them without
explicit owner approval of the exact public text and URL. The operator can run
`python -m app.rag.evaluate_live --window 1` to check the existing PostgreSQL
quota without a provider call. `--execute` runs four real requests through the
same guarded API test client only if all configured budgets permit the full
window; `--window 2` covers the remaining multilingual/technical checks on a
later quota day. Keep `OPENROUTER_MODEL=openrouter/free` and
`OPENROUTER_FREE_ONLY=true`. The script prints validated answers, cited source
IDs, selected model IDs when emitted, citation-format labels and measured timing.
It does not reset quotas or change client identity.

## Answer quality evaluation (2026-12-20)

The approved manifest now has 16 short documents. The six named professional
projects requested for future coverage remain outside the public AI corpus until
the owner clears their titles and sanitized facts. See
`docs/research/AI_RAG_OWNER_REVIEW_QUEUE.md`. After any approved manifest edit,
run `python -m app.rag.ingest --validate-only` and `python -m app.rag.ingest --rebuild`
from `backend/`; the latter updates only the approved RAG index. Run
`python -m app.rag.evaluate_offline` for the 35-question retrieval dataset without
using provider quota. The live verifier uses actual OpenRouter generation, so check
the PostgreSQL daily usage budget before running it. Do not reset or bypass limits.
The inspector distinguishes deterministic source answers, cited model answers,
retrieval gaps and unverified generation with sanitized status labels. The current
free-model answer quality remains a production review item.

## Active OpenRouter operation (2026-12-20)

The live `/api/v1/ai` route uses OpenRouter and local FastEmbed BGE-small ONNX embeddings. The Gemini
instructions below are historical and do not apply to the active route. Set the
backend-only `OPENROUTER_API_KEY`, `OPENROUTER_MODEL=openrouter/free`, and
`OPENROUTER_FREE_ONLY=true`; the free router can select a non-DeepSeek model.
Run `uv sync --locked`, `uv run alembic upgrade head`,
`uv run python -m app.rag.ingest --rebuild`,
`uv run python -m app.rag.verify_openrouter --generate --stream`, and
`uv run python -m app.rag.verify_live_rag` from `backend/`.
The operator scripts print only sanitized status, model IDs and public pricing.
The local database and model cache must remain available. The current catalog has
no free DeepSeek ID; every listed DeepSeek variant is paid.
Set `UV_CACHE_DIR` to a D-drive directory before syncing on Windows. The model cache
is `backend/model-cache` and is excluded from Git and the Docker build context.
The embedding identity includes the FastEmbed version, encoding method and hashes of
the downloaded ONNX weights and tokenizer assets. Rebuild with `--rebuild` whenever
the identity changes; a mismatched index yields no retrieval results. The production
Dockerfile fetches the model during the image build, then copies it into the runtime
image. Do not start that build until storage capacity and explicit approval are confirmed.

## Activate Gemini live RAG (2026-12-19)

If model listing, generation and embeddings all return HTTP 403 with an API-unused-or-disabled response, identify the Google Cloud project associated with the key and check whether **Generative Language API** (`generativelanguage.googleapis.com`) is enabled for that project. Google Cloud documents the API Library workflow for enabling a service. Enabling an API can affect billing when billing is already enabled, so review the project's billing settings before making that change. Repeat the model listing and verification commands after access is restored; a 403 does not establish model availability or a successful connection.

After setting only `GEMINI_API_KEY`, run `uv run python -m app.rag.verify_gemini --list-models` from `backend/` to list all models and their advertised actions for the key. Select an accessible Flash generation ID for `GEMINI_MODEL` and a model advertising embedding support for `GEMINI_EMBEDDING_MODEL` before the full verification and indexing commands below.

The new public UI uses `/api/v1/ai` and the official `google-genai` SDK. Keep `GEMINI_API_KEY` only in the backend environment. Set `LLM_PROVIDER=gemini`, `GEMINI_API_KEY=<your key>`, `GEMINI_MODEL=<a Flash or Flash-Lite model accessible to this API project>` and `GEMINI_EMBEDDING_MODEL=gemini-embedding-001`. The remaining limits are listed in the root and backend `.env.example`. Do not place the key in an Angular environment file. The model name is deliberately unset in the example because model access varies by project and changes over time.

From `backend/`, run `uv sync`, `uv run alembic upgrade head`, `uv run python -m app.rag.verify_gemini`, `uv run python -m app.rag.ingest --validate-only`, then `uv run python -m app.rag.ingest`. `--rebuild` regenerates stored vectors if the embedding model or chunk settings change. The verification command lists models available to the key, performs a minimal generation call and verifies a 256-dimensional embedding without printing the key. The later live checks returned HTTP 403 for model listing, generation and embeddings. On Windows PowerShell, use an ignored `.env` and fill in the values; `Settings` loads the root or backend file when run from `backend/`.

For a local smoke check, start the API and query `GET /api/v1/ai/status`, then submit a question to `/lab/assistant`. Inspect the retrieved public excerpts, measured timing and citations. `POST /api/v1/ai/chat` and `/api/v1/ai/rag/query` return JSON; `POST /api/v1/ai/chat/stream` emits `meta`, `chunk`, `sources`, `done` and `error` SSE events. They accept `question`, bounded `history` and `inspect_retrieval`. `GET /api/v1/ai/health` reports configuration only, not a provider connection. The database and index must be available for queries.

In production, supply the Gemini settings to the API service only, persist PostgreSQL volumes, apply migrations and index the approved manifest before enabling public AI traffic. Nginx response buffering is disabled for API streams. Configure Google Cloud billing alerts and provider quota caps in the account console separately from application limits; the application never enables billing or upgrades models automatically. Promotional credits may not cover every Gemini request. The root `.env` is Git-ignored. The old `/api/v1/assistant` routes remain for older demos; this section describes the live public UI.

The assistant uses the existing FastAPI, PostgreSQL/pgvector and OpenAI-compatible HTTPS adapter. No provider is configured in the repository. Until one is configured and the approved corpus is indexed, the UI labels AI as unavailable and offers a source-explorer example only. No hardcoded response is presented as live AI.

## Update approved knowledge

1. Edit `backend/app/rag/knowledge.json`. Each document needs a unique lowercase-hyphen `id`, a public `title`, a local portfolio `path`, `content`, and `approved: true`. Add only content cleared in `docs/CONTENT_SOURCE.md`; do not paste source repositories, private resume text, financial data, screenshots or customer material. Remove an obsolete entry from the list to retire it.
2. Change the manifest `version` when approved content changes. Run `cd backend && .venv/bin/python -m app.rag.ingest --validate-only`. The loader rejects duplicate IDs/content, unsafe metadata, unapproved entries and excessive document sizes.
3. Configure the four `AI_*` settings in a server-side environment and apply Alembic migrations. Run `python -m app.rag.ingest` from the backend environment. It embeds only changed chunks with the configured model, updates unchanged chunks to the new version and removes retired chunks. Use `--rebuild` to regenerate every embedding after provider/model changes.
4. Check `/api/v1/assistant/status` and ask a varied question from the approved corpus. Review citations and the RAG inspector. The status endpoint only reports provider configuration; it does not prove that the database was indexed or that the provider works. Verify those separately before public release.

Only an operator can run ingestion. There is no public upload or ingestion route. The CLI never imports raw repositories. Source links must remain within the portfolio. The public question/answer flow does not persist visitor chat; it sends the bounded question and retrieved public excerpts to the configured provider. Review provider privacy terms before enabling it.

## Failure and privacy limits

Per-client and process-wide request limits, a concurrent stream cap, an 18-second browser abort, server-side provider timeouts, 300 output tokens, 500-character questions, six history turns and a 2,400-character history budget constrain use. Limits are process-local and need a shared store for multiple workers. The provider adapter requires HTTPS and rejects redirects. Streaming holds each cited sentence until it passes the strict source-sentence check; unverified text is withheld. This yields a narrower answer style than a general chatbot. A disconnected client stops delivery, though an upstream provider request may still finish and incur cost. Exact provider billing limits must be configured with the provider account.
# API-only operations update (2026-12-26)

The active `/api/v1/ai` path uses OpenRouter generation and Gemini API embeddings. Set `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `GEMINI_API_KEY`, and `GEMINI_EMBEDDING_MODEL` on the backend. Run `python -m app.rag.ingest --validate-only` before an operator-controlled `python -m app.rag.ingest` to migrate old vectors. The latter sends approved excerpts to Gemini and uses API quota. Previous FastEmbed instructions below are historical.

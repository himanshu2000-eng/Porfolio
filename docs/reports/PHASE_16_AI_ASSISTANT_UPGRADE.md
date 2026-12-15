# Phase 16 implementation report — Himanshu AI assistant upgrade

Date: 2026-12-15 (Asia/Calcutta). This report records the requested AI assistant upgrade. **Production readiness is not claimed.** No commit, push, publication or deployment was performed.

## Existing implementation audit

The repository already had a curated seven-document corpus, chunking, 256-dimensional embeddings, PostgreSQL/pgvector storage, cosine retrieval, an OpenAI-compatible HTTPS adapter, strict cited-sentence validation and bounded API routes. Its optional SSE endpoint generated a complete answer first and then replayed it in chunks. The UI showed one question/result rather than a conversation, and its offline mode showed keyword source matches without AI generation. The local audit documents an empty RAG table. No `AI_BASE_URL`, `AI_API_KEY`, `AI_CHAT_MODEL` or `AI_EMBEDDING_MODEL` was configured in the inspected local environment; values were not read or printed.

## Implemented changes

- Added one shared Angular conversation service used by the global bottom-right **Himanshu AI** launcher and `/lab/assistant`. It supports bounded multi-turn history, follow-up context, starter questions, SSE updates, stop, regenerate, clear, copy, responsive layout, Escape close, focus handling, visible errors and an optional RAG inspector.
- Added safe limited Markdown rendering: raw HTML is escaped, only local-path links are linked, and Angular sanitizes the HTML binding. The inspector shows retrieved public excerpts, source links, scores, chunk count, pipeline stages, and measured retrieval/generation/total times when provided.
- The FastAPI stream route now reads actual provider SSE deltas. It releases only complete source sentences that pass the existing strict citation/content check. It does not send unverified raw model tokens. Up to six history turns and 2,400 history characters support contextual follow-ups; the most recent user question is included in retrieval and generation. A two-slot streaming cap complements existing rate, body and timeout controls.
- Moved the same seven previously approved public knowledge documents to `backend/app/rag/knowledge.json` with validated metadata and an explicit approval flag. The operator CLI supports `--validate-only` and `--rebuild`; normal ingestion reuses unchanged embeddings across corpus versions, updates version metadata, and removes retired chunks. No new professional project or resume narrative was approved or indexed.
- Updated the environment example, architecture, security, content ledger, status and [operations guide](../AI_ASSISTANT_OPERATIONS.md). No dependency version was added or changed; compatibility selection was not needed.

## Files changed

Backend: `app/api/assistant.py`, `app/rag/{corpus,ingest,pipeline}.py`, new `app/rag/knowledge.json`, `tests/test_assistant.py`. Frontend: `app.{ts,html}`, new assistant chat service/component/styles and launcher component/styles, rewritten assistant page/styles, assistant browser test and Markdown unit test. Documentation: `.env.example`, `docs/{AI_ASSISTANT_OPERATIONS,ARCHITECTURE,SECURITY,CONTENT_SOURCE,IMPLEMENTATION_STATUS}.md`, this report. Earlier Phase 15 changes and the pre-existing functionality audit were preserved.

## Validation

| Check | Result |
| --- | --- |
| Knowledge manifest `--validate-only` | Passed: 7 approved documents |
| Backend Ruff and compilation | Passed |
| Backend tests | 48 passed, 1 skipped (database integration gate) |
| Frontend lint and TypeScript | Passed |
| Frontend unit tests | 6 passed, including Markdown escaping/local-link check |
| Production frontend build | Passed: 13 prerendered routes |
| Targeted browser checks | 13 passed across assistant, homepage and SEO, including mobile launcher and shared conversation |
| Live provider and pgvector end-to-end | **Not run:** no local AI provider configuration; the knowledge table has not been indexed for the new version |
| Production deployment, external provider spending and multi-worker limits | **Not verified** |

Backend TestClient requests hung in the default sandbox, including an unchanged health test; the suite passed outside the sandbox. Playwright likewise required a local server bind outside the sandbox. Browser regression tests were run with the API unavailable or mocked; the prior run logged proxy connection refusals from global status checks. A final edit changed the global launcher to check status only when opened. Historical screenshots rewritten by browser tests were restored. A full browser suite and device accessibility certification were not run.

## Remaining approvals and risks

The user-supplied profile and portfolio-owned demo descriptions are the only public knowledge. Professional project capabilities, exact contributions, resume text, business outcomes and private architecture remain excluded pending owner approval. Live retrieval/generation must be checked with an approved provider and populated pgvector table before calling the feature production-ready. Provider privacy/spending settings and multi-worker shared rate limits also need deployment review. Strict source-sentence validation intentionally produces narrower prose than a general assistant, but it prevents unsupported generated claims from being streamed.

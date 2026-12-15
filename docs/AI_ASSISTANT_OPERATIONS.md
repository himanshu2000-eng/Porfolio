# Himanshu AI knowledge and operations

The assistant uses the existing FastAPI, PostgreSQL/pgvector and OpenAI-compatible HTTPS adapter. No provider is configured in the repository. Until one is configured and the approved corpus is indexed, the UI labels AI as unavailable and offers a source-explorer example only. No hardcoded response is presented as live AI.

## Update approved knowledge

1. Edit `backend/app/rag/knowledge.json`. Each document needs a unique lowercase-hyphen `id`, a public `title`, a local portfolio `path`, `content`, and `approved: true`. Add only content cleared in `docs/CONTENT_SOURCE.md`; do not paste source repositories, private resume text, financial data, screenshots or customer material. Remove an obsolete entry from the list to retire it.
2. Change the manifest `version` when approved content changes. Run `cd backend && .venv/bin/python -m app.rag.ingest --validate-only`. The loader rejects duplicate IDs/content, unsafe metadata, unapproved entries and excessive document sizes.
3. Configure the four `AI_*` settings in a server-side environment and apply Alembic migrations. Run `python -m app.rag.ingest` from the backend environment. It embeds only changed chunks with the configured model, updates unchanged chunks to the new version and removes retired chunks. Use `--rebuild` to regenerate every embedding after provider/model changes.
4. Check `/api/v1/assistant/status` and ask a varied question from the approved corpus. Review citations and the RAG inspector. The status endpoint only reports provider configuration; it does not prove that the database was indexed or that the provider works. Verify those separately before public release.

Only an operator can run ingestion. There is no public upload or ingestion route. The CLI never imports raw repositories. Source links must remain within the portfolio. The public question/answer flow does not persist visitor chat; it sends the bounded question and retrieved public excerpts to the configured provider. Review provider privacy terms before enabling it.

## Failure and privacy limits

Per-client and process-wide request limits, a concurrent stream cap, an 18-second browser abort, server-side provider timeouts, 300 output tokens, 500-character questions, six history turns and a 2,400-character history budget constrain use. Limits are process-local and need a shared store for multiple workers. The provider adapter requires HTTPS and rejects redirects. Streaming holds each cited sentence until it passes the strict source-sentence check; unverified text is withheld. This yields a narrower answer style than a general chatbot. A disconnected client stops delivery, though an upstream provider request may still finish and incur cost. Exact provider billing limits must be configured with the provider account.

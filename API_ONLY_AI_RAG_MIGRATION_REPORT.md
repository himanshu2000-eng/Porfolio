# API-only AI RAG migration — 2026-12-26

PASS: OpenRouter generation retained; active live and ingestion paths use Gemini cloud embeddings at 384 dimensions. The vector identity `gemini:<model>:dim-384` prevents retrieval of old FastEmbed rows. Both keys remain backend-only. Provider failures have no local fallback. FastEmbed adapter and its dependency were removed, and the Dockerfile no longer fetches model weights.

BLOCKED: The existing index needs an operator-controlled `python -m app.rag.ingest` against a reachable PostgreSQL/pgvector server. This sends only the approved manifest to Gemini and consumes quota. No live request or index mutation was made. Rollback requires restoring the prior adapter, lockfile and index from backup; do not mix model identities.

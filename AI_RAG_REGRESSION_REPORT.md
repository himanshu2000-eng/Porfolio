# AI RAG regression — 2026-12-26

PASS: backend Ruff and compilation; pytest 65 passed, one skipped. Frontend typecheck, seven unit tests and production build passed. Native start launched both services, status reported backend health `ok` and AI `unavailable` without complete configuration, and stop ended both managed processes. Database/RAG readiness remained unavailable because no native PostgreSQL service was configured. Live API calls were not made.

NOT TESTED: live OpenRouter or Gemini generation/embedding, RAG reindex and retrieval, streaming against provider, Playwright and deployed security controls. Existing deterministic and mocked tests do not establish live answer quality. The old index identity cannot satisfy new cloud vector queries until ingestion runs.

FAIL: repository-wide frontend Prettier check reports 66 existing formatting failures. No frontend source was changed in this infrastructure phase; formatting them would expand scope.


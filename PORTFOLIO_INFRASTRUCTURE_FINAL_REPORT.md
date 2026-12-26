# Portfolio infrastructure final report — 2026-12-26

## Summary and architecture

PASS: Active AI generation remains OpenRouter; document and query embeddings now use the Gemini API exclusively. PostgreSQL/pgvector remains the lightweight numerical store. The API-only identity prevents mixing cloud vectors with old FastEmbed vectors. Angular, FastAPI and all existing portfolio features remain in the repository. FastEmbed, ONNX Runtime, NumPy and their transitive model packages were removed from the project environment and lockfile. The Dockerfile no longer downloads model weights; Docker Compose remains optional.

## Files and storage

Created `cloud_embeddings.py`, `setup.ps1`, `start.ps1`, `stop.ps1`, `status.ps1`, this report and six focused reports/guides. Updated config, RAG ingestion/live/evaluation paths, tests, lockfile, Dockerfile, environment examples, README, AGENTS and architecture/security/status/operations docs. Deleted `local_embeddings.py`. Existing unrelated working-tree edits were preserved.

| Check | Before | After | Result |
| --- | ---: | ---: | --- |
| C: free | 17,495,572,480 B | 17,402,494,976 B | Shared fluctuations; no claimed savings |
| D: free | 183,481,262,080 B | 183,490,138,112 B | Shared fluctuations; no claimed savings |
| Backend environment on D: | 258,626,127 B | 116,127,359 B | PASS: 142,498,768 B reduction |
| Local model cache on D: | 67,181,330 B | 67,181,330 B | BLOCKED: cleanup rejected |
| C: Docker data | 29,016,170,932 B | Not remeasured | Shared, untouched |

Drive capacities at initial measurement: C: 214,958,075,904 B; D: 294,763,098,112 B. The backend environment reduction is the only directly attributable file saving. The model cache is potential additional D: saving; shared C: caches were not removed. See [storage report](STORAGE_OPTIMIZATION_REPORT.md) and [cleanup recommendations](SAFE_CLEANUP_RECOMMENDATIONS.md).

## Validation and blockers

PASS: backend Ruff, compilation and 65 tests (one skipped); frontend typecheck, seven tests and production build. Native scripts started both processes, reported backend health `ok`, and stopped managed processes. AI reported unavailable and database/RAG readiness unavailable without a native PostgreSQL service and complete cloud configuration. Provider and RAG live validation: NOT TESTED. The existing 384-dimensional FastEmbed index remains incompatible until operator-controlled cloud ingestion; no API quota was consumed. The evaluation runner was reviewed and its obsolete Docker preflight removed, but it was not run. Deployment and Playwright: NOT TESTED. No commit or publication occurred.

FAIL: repository-wide frontend Prettier check reports 66 existing formatting failures. Security: PASS for backend-only key configuration, approved-manifest ingestion boundary, model identity separation, and no local fallback in the active route. Provider privacy, live grounding and production security remain NOT TESTED. The default setup uses project-local caches; OS-level runtime storage may still use C:.

## Startup and rollback

Configure `.env` and a reachable PostgreSQL/pgvector service, then run `.\setup.ps1`, migrations and approved knowledge ingestion as described in [native execution](NATIVE_EXECUTION_GUIDE.md). Run `.\start.ps1`, `.\status.ps1`, and `.\stop.ps1`. For rollback, restore the previous code/lockfile from version control and restore a compatible vector index backup. Never reuse cloud vectors with the former model identity.


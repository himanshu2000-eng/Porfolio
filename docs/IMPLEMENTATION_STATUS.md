# Implementation status

## API-only infrastructure optimization (2026-12-26)

OpenRouter generation is retained. The active RAG embedding path now calls the Gemini API at 384 dimensions; the local FastEmbed/ONNX adapter and locked dependencies were removed. Native PowerShell startup scripts were added. Backend tests: 65 passed, one skipped; Ruff and compilation passed. Frontend and live service checks are recorded in the [regression report](../AI_RAG_REGRESSION_REPORT.md). Existing pgvector rows use the old model identity and require an operator-controlled cloud reindex. No live embedding or production runtime claim is made. Earlier sections below are historical reports.

## Manual AI RAG check (2026-12-21)

The local backend passed 64 tests (one skipped), Ruff, approved-manifest validation, read-only index inspection and retrieval checks. Two guarded real OpenRouter API requests produced one grounded cited answer and one `generation_empty` fallback. The running API container is unhealthy because its older environment lacks required Python modules. Public/containerized AI service and consistent answer quality are not verified. See the [validation report](../AI_RAG_FINAL_VALIDATION_REPORT.md).

## RAG live evaluation rescheduling (2026-12-20)

The original hidden runner for 2026-12-21 00:05 UTC was stopped by exact
process identity; no matching runner remains. The script now targets 13:35 UTC
(19:05 IST), with duplicate protection, dependency checks, and read-only quota
checks before each window. A persistent Windows scheduled task is **not yet
registered**; the owner requested approval before its creation. No live request
was made during rescheduling. See the [final validation report](../AI_RAG_FINAL_VALIDATION_REPORT.md).

## Scheduled RAG live validation (2026-12-20)

The 14:07 UTC read-only quota preflight still found zero requests for the
existing test client. A local one-shot runner is waiting for 2026-12-21
00:05 UTC to recheck quota and, if allowed, run both guarded free-router
evaluation windows. Results are pending in `backend/live_eval_2026-12-21.log`;
no new live correctness claim is made. See the
[final validation report](../AI_RAG_FINAL_VALIDATION_REPORT.md).

## AI RAG project approval and final validation (2026-12-20)

Six individually reviewable professional project knowledge drafts and 37
separate proposed evaluation questions are prepared but unapproved and not
indexed. The approved manifest remains at 16 documents. The persistent quota
preflight found zero remaining requests for the configured test client on
2026-12-20 UTC (global remaining 25/40, token-reserved capacity 81); no new
live OpenRouter call was made. A two-window, quota-gated live evaluation helper
is prepared for a later quota day. Strict generated-answer grounding remains
unchanged; faithful paraphrase and translation examples are still rejected.
Backend checks passed (64 tests, one skipped; Ruff and compilation passed).
Frontend typecheck, seven unit tests and build passed. Live answer quality,
project approvals and deployment verification remain blockers. See the
[final validation report](../AI_RAG_FINAL_VALIDATION_REPORT.md).

## AI RAG answer reliability and knowledge quality (2026-12-20)

The approved corpus has 16 documents and an operator review queue for named
professional projects. The live path now uses bounded semantic-plus-lexical
retrieval, source-backed deterministic answers for narrow factual questions and
a strict generated-answer citation contract. The 35-question offline dataset
contains 30 retrieval cases; expected-source recall@5 was 30/30 with the current
BGE-small model. Hybrid ranking improved top-1 expected-source hits from 26/30
to 29/30. Backend checks passed (63 tests, one skipped); frontend typecheck,
seven unit tests, build and four assistant browser checks passed. Live generation
comparison is pending: the configured test client had used all 10 daily requests,
and the limit was not reset. The assistant is not production-ready. See the
[intelligence improvement report](../AI_RAG_INTELLIGENCE_IMPROVEMENT_REPORT.md).

## Lightweight RAG optimization (2026-12-20)

The active OpenRouter RAG path now uses FastEmbed 0.10.0, CPU ONNX Runtime 1.32.0
and a 384-dimensional BGE-small model. All eight approved pgvector rows were
rebuilt with an identity containing the package version and model-asset fingerprint;
the old MiniLM identity returns zero rows. PyTorch, Sentence Transformers and NVIDIA
packages are absent from the new lock. The installed backend environment fell from
about 999 MB to 247 MB, with a 64 MB model cache on D. C-drive free space was
22.81 GB before and 22.45 GB at the last check. No Docker build was run.

Backend regression, lint and compile checks passed (55 tests, one skipped).
Frontend typecheck, seven unit tests and the production build passed. The live
Chromium launcher/inspector flow passed. Real OpenRouter SSE returned responses and
retrieval data. The final two-turn check produced one citation on the follow-up,
while the first turn had none; reliable cited-answer quality remains a blocker.
The next live retry hit the configured daily usage limit on its second turn.
See [the optimization report](../AI_RAG_LIGHTWEIGHT_OPTIMIZATION_REPORT.md).

## Live OpenRouter verification (2026-12-20)

Authentication, free-router generation and streaming succeeded using the owner's
backend environment. The 384-dimensional MiniLM model loaded, migration 0004 was
applied, and all 8 approved chunks were indexed. Semantic search returned 5 chunks.
The real SSE API completed two conversational turns and emitted inspector retrieval,
source and timing events; the follow-up cited two sources. The first turn returned
an uncited knowledge-gap fallback, so answer quality remains a review item.
Backend checks: 55 passed, 1 skipped; Ruff passed. Frontend: typecheck,
7 unit tests and production build passed. Repository-wide Prettier reports
67 existing files. The live Chromium check of the global launcher and AI Lab
inspector passed. The Linux API image build was interrupted after filling the
system drive; its unused 20 GB Docker build cache was removed. Containerized
API hosting remains unverified. Local backend, database and frontend proxy are live.

## Gemini live assistant extension — local implementation (2026-12-19)

The backend's ignored `.env` selects `gemini-3.1-flash-lite` for generation and
`gemini-embedding-001` for RAG. With the owner-saved key, live SDK model listing,
minimal generation and 256-dimensional embedding requests each returned HTTP 403.
The provider's error text indicated that the Generative Language API has not been
used in the associated project or is disabled. No successful live connection or
project-specific model inventory is verified. No quota (429) or billing-specific
error was observed. The main portfolio remains available while AI access is blocked.

The public chat UI now calls the `google-genai` backed `/api/v1/ai` SSE route. Query embeddings, approved pgvector retrieval, streaming generation, citations, measured inspector data and PostgreSQL daily quotas are implemented. The owner must restore API access for the key's project, run migration 0003, index the manifest and repeat live verification. **Live calls were attempted but all returned HTTP 403; no populated index was verified.** End-to-end production readiness remains pending. Named professional project details remain excluded by the content approval ledger. See [the report](reports/PHASE_17_GEMINI_RAG.md).

## Himanshu AI upgrade — 2026-12-15

The global launcher, shared multi-turn lab chat, real provider-delta SSE path, strict cited-sentence gate, RAG inspector and versioned approved-knowledge manifest are implemented locally. The provider settings are absent and live LLM generation/pgvector ingestion could not be verified; the interface remains honestly in offline source-explorer mode. This feature is **not production-ready**. See [the implementation report](reports/PHASE_16_AI_ASSISTANT_UPGRADE.md) and [operations guide](AI_ASSISTANT_OPERATIONS.md).


Updated: 2026-12-15 (Asia/Calcutta)

## Current state

| Phase | State | Verified evidence |
| --- | --- | --- |
| 0 — Documentation | Complete | Repository inspected; master documents and Phase 0 report created; document checks recorded in report |
| 1 — Foundation | Implemented; local checks passed | Angular build/typecheck/unit tests and Playwright smoke test; FastAPI lint/compile/tests; live PostgreSQL migration and HTTP readiness. Docker execution remains unverified (see Phase 1 report). |
| 2 — Premium UI and design system | Implemented; local checks passed | Responsive home and lab layouts, reusable UI components, desktop/tablet/mobile Playwright checks and screenshots, color contrast review; see Phase 2 report. |
| 3 — Professional homepage and profile | Implemented; local checks passed | Confirmed profile facts, single-entry timeline, eight interactive skill categories, four hero actions and missing-resume feedback; Angular lint/typecheck/build, 5 unit tests and 8 Chromium tests passed; see Phase 3 report. |
| 4 — Professional engineering case studies | Presentation implemented; source-gated narrative incomplete | Three owner-named project routes, topic inventories, review sections, filtering; frontend lint/typecheck/build, 5 unit tests and 15 Chromium tests passed. Detailed contributions, approved screenshots and actual architecture remain unavailable. See Phase 4 report. |
| 5 — Interactive system architecture | Conceptual visualization implemented; actual topology and screenshots source-gated | Six labeled conceptual diagrams, selection/zoom/reset, text alternatives, legend and gallery shell; frontend lint/typecheck/build, 5 unit tests and 19 Chromium tests passed. See Phase 5 report. |
| 6 — Interactive accounting engine simulator | Implemented; local checks passed | Synthetic Decimal ledger and bounded isolated sessions; backend 14 tests passed (1 database test skipped), frontend lint/typecheck/build, 5 unit tests and 21 Chromium tests passed. See Phase 6 report. |
| 7 — Real-time WebSocket engineering lab | Implemented; local checks passed | Isolated two-client WebSocket room; backend 21 tests passed (1 database test skipped), frontend lint/typecheck/build, 5 unit tests and 23 Chromium tests passed. See Phase 7 report. |
| 8 — Interactive FastAPI playground | Implemented; local checks passed | Fixed-catalog live API client, synthetic pagination and validation, curated OpenAPI and isolated accounting examples; backend 26 tests passed (1 database test skipped), frontend lint/typecheck/build, 5 unit tests and 26 Chromium tests passed. See Phase 8 report. |
| 9 — RAG and AI portfolio assistant | Implemented; offline and mocked-provider checks passed, live provider/storage unverified | Curated corpus, normalization/chunking, pgvector migration and operator ingestion, provider interfaces, extractive grounding, offline retrieval and UI; backend 32 tests passed (1 database test skipped), frontend lint/typecheck/build, 5 unit tests and 29 Chromium tests passed. See Phase 9 report. |
| 10 — AI agent tool-calling playground | Implemented; manual and mocked-provider checks passed, live provider unverified | Eight validated tools, bounded structured selection, observable traces and grounded summaries; backend 39 tests passed (1 database test skipped), frontend lint/typecheck/build, 5 unit tests and 32 Chromium tests passed. See Phase 10 report. |
| 11 — Professional integrations | Implemented with source-gated resume and delivery | Owner-supplied GitHub and LinkedIn links, cached public repositories, recruiter path and validated contact delivery adapter. Resume PDF/version and contact recipient/provider settings are pending. See Phase 11 report. |
| 12 — Final production readiness and release audit | Local audit implemented; public release not approved or verified | Static prerendering of 13 routes, route metadata, gated canonical/sitemap generator, security and CI fixes, deployment runbook, dependency audits and local browser/Lighthouse checks. See final audit. |
| 13 — Professional project intelligence | Documentation complete; publication still gated | Read-only review of seven source repositories, sanitized evidence matrix and case-study recommendations. Personal contribution, runtime behavior and publication rights remain unverified. See Phase 13 report. |
| 14 — Evidence-based content finalization | Explicit available scope implemented locally; publication gated | Seven homepage capabilities and typed private case/diagram drafts prepared; existing third Flutter page retained. Build and privacy checks documented in Phase 14 report. The attachment continuation is missing. |
| 15 — Black, green and purple visual refinement | Implemented locally; final checks recorded in Phase 15 report | Green remains primary; purple is limited to small details and focus. Muted text and control borders exceed a 10% contrast-ratio increase. |
| 15 — Portfolio project expansion | Local review implemented; publication pending | Five project models and nine new conceptual diagrams in development; production excludes the two internal-review drafts. Frontend checks, both builds and 18 targeted/legacy browser tests passed. See Phase 15 expansion report. |

## Feature status

Phases 1–12 provide a statically prerendered Angular application with lazy interactive routes, responsive navigation, a reusable design system, centrally configured professional profile content, eight interactive skill categories, typed API access, a FastAPI health/readiness API, PostgreSQL engine and Alembic migrations, Docker/Nginx configuration, CI, and tests. The three professional project pages show owner-supplied topic scopes and six explicitly conceptual interactive diagrams while marking unsourced engineering narratives, actual topology and screenshots pending. The engineering lab includes synthetic accounting and real-time WebSocket simulators, a fixed-catalog API playground, an approved-content retrieval assistant and a bounded tool-calling playground. Direct GitHub and LinkedIn links, a cached public-repository page and a recruiter contact path are available. Resume and live delivery remain gated. The Phase 12 runbook, metadata and security controls are prepared locally; a public deployment, TLS chain and Docker runtime remain unverified.

## Open inputs and decisions

- Case study business problems, personal roles, actual architecture, engineering decisions, security/testing practices, lessons and publication permission.
- Approved screenshots and sanitized architecture details.
- Approved versioned resume PDF and label (owner said these will be supplied), and an approved contact recipient and SMTP configuration.
- An approved HTTPS public domain for canonical URLs and the sitemap; the owner confirmed the domain is undecided.
- Hosting and AI provider choices remain unconfigured; live AI/provider paths are unverified.
- Docker image build and Compose runtime checks require a Docker-capable environment. The Docker CLI exists locally, but access to the daemon was denied.
- Phase 13 owner review of source-derived findings, individual contribution and whether financial API work can be described publicly. The requested `cloakroom-api` directory was not found; `cloakroom-api-staging` was analyzed.
- Phase 14 attachment continuation is missing after an incomplete sentence; any additional requirements in that continuation need review.

## Next authorized action

Phase 15 visual refinement was explicitly requested and documented in `docs/reports/PHASE_15_NEON_THEME_IMPLEMENTATION_REPORT.md`. Phase 14 was explicitly requested and is documented in `docs/reports/PHASE_14_IMPLEMENTATION_REPORT.md`. The next content action is owner review of personal contribution, disclosure boundaries and the private candidate. Public release remains blocked by source/asset approvals, the undecided domain and incomplete container/TLS/live-provider verification. No deployment was performed.

Phase 15 final verification: lint/typecheck/build and 5 unit tests passed; all 41 browser tests passed, including 65 route/viewport combinations at the five requested widths. Emerald remains primary; violet is restrained atmosphere. See the final neon theme report.

## Functional audit — 2026-12-12

See [the functionality audit](reports/FUNCTIONALITY_AUDIT_2026-12-12.md). Current verification: 41 browser tests, 47 backend tests including live database readiness, 5 frontend unit tests, lint/typecheck/compile/build passed. Live GitHub feed returns four repositories. Database migration 0002 and pgvector 0.8.7 are present, but the RAG chunk table is empty. Resume, SMTP delivery, live AI generation/tool selection, approved case-study details/assets and public-origin sitemap/canonical output remain unavailable. Homepage AI skill copy incorrectly labels implemented offline/manual demos as planned. This audit changed documentation only.
# OpenRouter migration status (2026-12-20)

Implementation in progress: OpenRouter transport, fail-closed catalog pricing check, local
MiniLM embeddings, pgvector dimension migration and existing SSE assistant integration are
present. Focused backend tests pass. Live authentication, DeepSeek selection, local model
download/indexing, full frontend regression and production hosting are not yet verified.

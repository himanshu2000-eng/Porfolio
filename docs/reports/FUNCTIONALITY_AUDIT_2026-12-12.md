# Portfolio functionality audit

Date: 2026-12-12 (Asia/Calcutta). Audited revision: `a3ac731` with an initially clean working tree.

## Result

The implemented local feature journeys pass the checks below. Several advertised or intended capabilities remain unavailable because configuration, approved content, or ingestion is missing. One confirmed presentation defect is stale AI-demo status text. Passing tests do not mean live AI, email delivery or every production path works.

This was an audit and report task. Application logic, configuration, content and database contents were not changed. Tests used synthetic local data and mocked delivery responses; no real contact email was sent.

## Features unavailable or incomplete

| ID | Priority | Feature / symptom | Evidence and classification | Required action |
| --- | --- | --- | --- | --- |
| F01 | High for recruiter use | Resume cannot be viewed or downloaded | `frontend/src/app/content/portfolio-content.ts:97` sets `resumeUrl` and `resumeVersion` to null. Browser tests verify the unavailable notice. Missing approved asset, not a broken download implementation. | Obtain an approved versioned PDF, configure the URL/version, verify view and download. |
| F02 | High for recruiter use | Contact form cannot deliver messages | Live `GET /api/v1/contact/status` returns HTTP 200 with `available:false`; browser verifies disabled Send button. SMTP delivery is unconfigured. Successful delivery tests use mocks. | Configure the approved recipient and SMTP settings, then verify actual delivery with authorization. |
| F03 | High for full AI mode | Assistant does not perform live AI generation | Live `GET /api/v1/assistant/status` returns `mode:offline_example`. Offline keyword retrieval and streaming examples work. | Configure the complete provider settings, prepare vector data, then test live grounded answers and failures. |
| F04 | High for full RAG mode | Vector retrieval has no indexed corpus | Read-only database query finds `portfolio_rag_chunks` with **0 rows**. Migration `0002_rag_chunks` and pgvector `0.8.7` are present. Storage exists but ingestion is incomplete. | Run approved-corpus ingestion with the configured embedding provider; verify nonzero compatible embeddings and retrieval. No ingestion was performed in this audit. |
| F05 | High for autonomous AI mode | Agent cannot use live provider-selected tool calls | Live `GET /api/v1/agent/catalog` returns `mode:manual_only`, with 8 tools. Manual execution works; live provider tests are mocked. | Configure the provider and verify bounded multi-step tool selection live. |
| F06 | Medium | Detailed case-study narratives and actual architecture are incomplete | Case-study pages display “Verified detail pending”; existing diagrams are explicitly conceptual. `frontend/src/app/content/case-studies.ts` contains pending sections. Intentional approval gate. | Obtain owner-approved contributions, narratives and sanitized topology; preserve conceptual labels until approved. |
| F07 | Medium | Professional project screenshot galleries have no images | All three arrays in `frontend/src/app/content/approved-screenshots.ts` are empty. Visitors get the placeholder; real gallery/lightbox navigation cannot be exercised with current assets. | Supply approved, sanitized screenshots with captions and usage rights. |
| F08 | Medium before public launch | Sitemap and canonical URLs are not produced in the current build | Build logs: “SEO origin pending: canonical URLs and sitemap withheld”. `frontend/scripts/finish-static-build.mjs` gates them on `PUBLIC_SITE_URL`. | Select an approved HTTPS origin, configure the build, then verify generated URLs. Case studies should retain indexing restrictions. |
| F09 | Low, confirmed presentation defect | Homepage AI skill category incorrectly calls implemented demos “planned” | `frontend/src/app/features/home/skill-explorer.component.ts:30` and `frontend/src/app/content/portfolio-content.ts:155` display planned status. Offline assistant and manual tools already exist and pass tests. | Update approved UI status to describe the actual offline/manual capabilities and the still-pending live provider mode. Do not imply professional AI project experience. |

Priorities indicate impact on the intended complete portfolio, not proof of a security vulnerability. F01–F08 are missing inputs/configuration/content, rather than demonstrated regressions in the working local journeys.

## Feature coverage

| Area | Audit result and practical limit |
| --- | --- |
| Home/profile/skills | Layout, category selection and profile content tests pass; F09 stale status remains. |
| Header/mobile navigation | Routes, mobile disclosure, keyboard focus and dialog behavior covered. |
| Lab discovery | Search/filtering, empty results, module links and shared state previews covered. RAG explorer and assistant intentionally share `/lab/assistant`. |
| Case studies | Index filters, three routes, unknown-slug recovery and evidence notices covered. F06/F07 remain. |
| Architecture diagrams | Selection, zoom, mobile scrolling and text alternatives covered; production topology remains unapproved. |
| Accounting | Synthetic invoices/payments/journals/reset flow and backend accounting tests covered. Session data is demo data, not production accounting. |
| Real-time | Two live local clients, messages, receipts, typing/presence and mobile layout covered. |
| API playground | Real local requests, validation, accounting workflow, failure handling and clipboard covered. |
| Assistant/RAG | Offline sources, refusals, retrieval inspection and event streaming covered; F03/F04 limit live mode. |
| Agent tools | Eight schemas, manual execution, bounds and invalid input covered; F05 limits provider mode. |
| GitHub | Live integration returned HTTP 200, `state:fresh`, **4 public repositories**. Browser rendering and fallback tests also pass with fixtures. |
| Contact/resume | Unavailable states work correctly. Provider acceptance UI covered with mocked responses only; F01/F02 remain. |
| Accessibility/responsiveness | Existing keyboard/reduced-motion checks plus 13 routes at five widths; not a full accessibility certification. |
| SEO | Metadata and noindex checks covered; F08 prevents complete public-origin output. |
| Database/API readiness | Live health and readiness return HTTP 200; actual migration and vector extension read checks succeed. |

## Executed checks

- Frontend `npm run lint`, `npm run typecheck`, `npm test`: passed; **5 unit tests**.
- Frontend `npm run build`: passed; **13 prerendered routes**, no build budget warning.
- Backend `.venv/bin/ruff check .` and `.venv/bin/python -m compileall -q app migrations`: passed.
- Backend `INTEGRATION_DATABASE=1 timeout 120 .venv/bin/pytest -q -rs`: **47 passed**, no skipped tests. Three dependency/deprecation warnings were reported.
- The initial sandboxed backend test run stalled after four tests and was stopped; the unrestricted local run above completed in 4.43 seconds. The stalled run is not counted as a successful check.
- `npx playwright test --reporter=line`: **41 passed** in 1.4 minutes. Includes 13 routes at 375, 390, 768, 1280 and 1440px (65 route/viewport combinations); the matrix detected no horizontal overflow, uncaught page errors or hydration errors. It does not assert every console message.

## Live availability evidence

Read-only local probes against `http://127.0.0.1:8000`:

| Request/check | Observed result |
| --- | --- |
| `/api/v1/health` | 200, `status:ok` |
| `/api/v1/ready` | 200, `status:ready` |
| `/api/v1/assistant/status` | 200, `offline_example`, `resume_available:false` |
| `/api/v1/agent/catalog` | 200, `manual_only`, 8 tools |
| `/api/v1/contact/status` | 200, `available:false` |
| `/api/v1/integrations/github` | 200, `fresh`, 4 repositories |
| `alembic_version` | `0002_rag_chunks` |
| `pg_extension` vector | `0.8.7` |
| `SELECT count(*) FROM portfolio_rag_chunks` | `0` |

## Unverified scope and warnings

- No production deployment, Docker build/runtime, public TLS, reverse-proxy routing, load/concurrency soak, cross-browser Safari/Firefox or real-device checks were performed. Local Chromium success does not establish those paths.
- No live provider generation, provider-selected tools, SMTP delivery, or approved-asset lightbox flow could be verified with current configuration/content.
- The LinkedIn link's configured destination is checked by browser tests, but its external page/login behavior was not verified.
- Existing tests cover clipboard copy, but do not certify every browser permission scenario.
- WebSocket navigation/disconnection produces development proxy ECONNRESET messages. This is logged as a diagnostic limitation; passing exchange/reconnect checks do not imply a clean proxy log.
- Backend warnings concern telemetry, Starlette/httpx TestClient compatibility and deprecated raw-content upload syntax. They did not fail this run and should be tracked for dependency maintenance.
- No claim of exhaustive branch coverage, absence of all bugs, or full security/accessibility audit is made.

## Recommended order

1. Supply the resume and configure authorized contact delivery.
2. Correct the stale AI status copy.
3. Configure AI provider, ingest the approved corpus, then verify live retrieval and tool calling.
4. Complete owner review of case studies and screenshots.
5. Configure the public origin and perform a separate deployment/runtime audit before release.

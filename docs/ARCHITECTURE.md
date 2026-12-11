# Proposed architecture

The diagram is the target architecture. Phase 1 implements the Angular shell, FastAPI API, PostgreSQL connection and migration foundation, Nginx/Compose configuration, and CI. Phase 2 adds the UI system and lazy-loaded home and lab pages. Phase 3 adds the sourced homepage/profile presentation and typed, central content configuration. Phase 4 adds the case study index and detail presentation. WebSocket, AI, contact delivery, and feature persistence remain planned.

## Phase 4 case study boundary

- `frontend/src/app/content/case-studies.ts` is the typed source for the three owner-named project scopes, topic lists, review prompts, explicitly supplied technology names and related demo labels.
- `/work` is a lazy-loaded index with local category filtering. `/work/:slug` is a lazy-loaded detail route with a safe unknown-slug state. The existing homepage cards link to these routes.
- Detail pages display supplied topics separately from eight evidence-gated narrative sections. They do not infer an actual system topology from the topic list. The architecture section records what sanitized information is required before a diagram can be published.
- There are no professional project API calls, new backend endpoints, real project data, repository integrations or image assets in this phase. The related Engineering Lab link opens a separate planned synthetic demo layout.

## Phase 3 content boundary

- `frontend/src/app/content/portfolio-content.ts` holds user-supplied identity, summary, skill descriptions, pending project labels and the optional resume path. Presentation components read this object; they do not independently define profile facts.
- The home route includes a one-entry experience timeline for the confirmed current role. Employment dates and earlier roles remain visibly pending review. Database and ERP specifics are identified as review items; AI work is labeled as a planned portfolio demonstration.
- A null resume path renders a button that explains the unavailable download without generating a broken URL. The contact section has no external destination until the owner approves one.
- Skill category selection and resume availability feedback stay in browser memory. Phase 3 adds no backend endpoints or data collection.

## Phase 2 presentation layer

- `frontend/src/app/shared/layout/` owns the responsive site header and footer. `shared/ui/` holds reusable directives and components for cards, controls, dialog, tooltip, code, terminal, and UI states.
- `frontend/src/app/features/home/` owns the portfolio overview and interactive skill grouping. `features/lab/` owns the planned module layout and local-only search. Both routes load lazily.
- The lab search filters a static list in browser memory. No visitor input from the Phase 2 UI is sent to the backend. The code and terminal blocks display a labeled example of the Phase 1 health endpoint.
- Angular Router view transitions provide brief navigation motion where supported; reduced-motion CSS removes the animation. No additional runtime animation package was added.

## Phase 1 implementation

- `frontend/src/app/features/` holds lazy-loaded feature pages; the only route currently loads a foundation page. `frontend/src/app/core/http/` holds the typed API client and normalized error interceptor.
- `frontend/src/environments/` defines development and production API configuration. Both use same-origin `/api/v1`; the development proxy and production Nginx route this path to FastAPI.
- `backend/app/api/` contains route definitions, `backend/app/core/` contains settings, logging and error handling, and `backend/app/persistence/` owns the SQLAlchemy engine and metadata. Synchronous database operations run in FastAPI's thread pool; no database connection is required for application startup.
- `/api/v1/health` reports process liveness. `/api/v1/ready` executes `SELECT 1` and returns 503 when PostgreSQL is unavailable.
- `backend/migrations/` contains the Alembic baseline revision. No feature tables or vector extension are created yet.
- `infra/compose.yaml` provides a local development stack; `infra/compose.prod.yaml` and `infra/nginx.conf` provide a production build baseline. Docker execution has not yet been verified on this machine.

```mermaid
flowchart LR
  V[Visitor browser] --> N[Nginx]
  N --> A[Angular application]
  N --> F[FastAPI API]
  V <-->|WebSocket via Nginx| F
  F --> P[(PostgreSQL)]
  P --> G[pgvector extension]
  F --> I[AI provider adapter]
  I --> X[Configured AI provider]
  F --> C[Contact delivery adapter]
```

## Boundaries

- **Angular application:** rendering, navigation, accessible interactions, client-side state, and typed API calls. It must not contain secrets or authoritatively calculate accounting results.
- **FastAPI API:** request validation, demo business logic, WebSocket lifecycle, contact workflow, retrieval orchestration, tool allowlist, and AI provider abstraction.
- **PostgreSQL with pgvector:** approved public content metadata if needed, synthetic demo state if persistence is justified, and embeddings for an approved RAG corpus. Avoid storing visitor conversation content by default.
- **Nginx:** static asset delivery, API and WebSocket proxying, TLS termination in production, and request limits.
- **Provider adapter:** typed interface for generation and embeddings; configuration and credentials remain server-side. A deterministic unavailable state should be shown when no provider is configured.
- **CI/CD:** GitHub Actions runs static checks, tests, and builds. Deployment remains a separate, explicitly authorized action.

## Planned feature flows

| Feature | Data flow and trust boundary |
| --- | --- |
| Accounting simulator | Browser sends a bounded synthetic transaction set; API validates and returns balanced journal/ledger outputs; no real financial records |
| WebSocket demo | Browser joins a temporary demo channel; API validates connection and message size, broadcasts synthetic events, and expires idle sessions |
| API playground | Browser calls allowlisted portfolio demo endpoints only; sample requests and responses are synthetic |
| RAG | API retrieves from a curated, approved corpus using pgvector, then requests a grounded answer with source references; show uncertainty when evidence is absent |
| Portfolio assistant | API answers from approved portfolio content through the provider adapter; it should not infer unsupported professional claims |
| Agent playground | API accepts a visitor's synthetic task, runs only explicitly allowlisted read or simulated tools with bounded steps, and displays each call/result |
| Contact form | API validates and rate-limits submissions, applies spam controls, forwards to an approved destination, and minimizes retained personal data |

## Repository structure to establish in later phases

```text
frontend/     Angular application, components, styles, and browser tests
backend/      FastAPI application, domain logic, adapters, and API tests
infra/        Docker, Nginx, and deployment configuration
docs/         Decisions, content provenance, operations, status, reports
.github/      CI workflows
```

## Architecture decisions pending validation

| Decision | Gate |
| --- | --- |
| Exact package and runtime versions | Official compatibility and support review before installation |
| Rendering and SEO strategy | Measure Angular output and crawler needs in Phase 1–2 |
| Persistence for demos | Add only if sessions or retrieval require it; define retention first |
| AI provider and embedding model | Choose after cost, privacy, support, and provider portability review in Phase 5 |
| Contact delivery | Select only after an approved destination and abuse controls are defined |

## Phase 5 interactive case study diagrams

The case study page loads typed, static diagram definitions from `frontend/src/app/content/architecture-diagrams.ts`. Each project has a conceptual system view and a conceptual workflow. A controlled SVG layer draws proposed connections; native buttons represent selectable components and a text panel exposes responsibilities, technology status and engineering considerations. Zoom changes only local presentation. There are no network calls or project data.

These views are editorial concepts derived from the supplied topic lists and the Phase 5 requested component lists. They do not verify the topology of any professional system. The existing actual-architecture review section remains pending sanitized owner approval. Screenshot data lives in a separate approval ledger and is empty until sanitized files and rights are provided.

## Phase 6 accounting demonstration

`backend/app/services/accounting.py` is a pure, synthetic `Decimal` ledger. A document begins in draft; confirmation creates a balanced journal entry; a payment allocates exact two-decimal INR amounts to one or more confirmed documents and creates a balanced settlement entry. All allocations are validated before mutation. Server snapshots derive outstanding balances, payment status, receivables, payables, trial balance and simplified profit and loss from authoritative ledger state.

`backend/app/api/accounting.py` exposes bounded operations under `/api/v1/accounting`. Each visitor receives an opaque, HttpOnly, SameSite cookie. Only its hash is used as a store key. The in-memory ledger expires 30 minutes after creation, with a 200-session cap. The API has per-session and session-creation limits, a 4 KiB request-body limit, fixed synthetic counterparties and maximum document/payment counts. The Angular `/lab/accounting` route uses the same-origin API proxy and displays server results plus the last request/response. It never calculates authoritative balances. No database tables, professional system integration or external provider calls were added.

The in-memory store is process-local. A deployment with multiple API workers or replicas would need a shared, expiring session store before this demo could be relied upon across workers. Server restarts clear all demo sessions.

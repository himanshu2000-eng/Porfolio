# Proposed architecture

## Current API-only RAG path (2026-12-26)

Angular calls FastAPI. FastAPI uses the Gemini embedding API for 384-dimensional document and query vectors, PostgreSQL/pgvector for local numerical retrieval, and OpenRouter for streamed generation. Model identity includes provider, model and dimensions; old FastEmbed vectors cannot mix with new results. Native execution uses an existing PostgreSQL service and does not require Docker. Earlier architecture sections below describe historical phases.

## OpenRouter migration (2026-12-20)

`/api/v1/ai` now selects OpenRouter for generation when `LLM_PROVIDER=openrouter`.
`LocalEmbeddings` generates normalized 384-dimensional MiniLM vectors off the async event loop.
The existing PostgreSQL pgvector index remains the store; migration 0004 clears incompatible
256-dimensional vectors and changes the column to 384 dimensions. Run ingestion once after
migration. The approved JSON manifest remains the only indexed source. The existing Angular
launcher, conversation state, SSE route and inspector consume the same backend. OpenRouter
model catalog and free pricing are checked before generation; a missing charge field fails closed.
The earlier Gemini description below documents the previous implementation.

## Gemini live RAG extension (2026-12-19)

The local backend environment selects `gemini-3.1-flash-lite` for generation and
`gemini-embedding-001` for 256-dimensional RAG vectors. A generation model cannot be
used as the embedding adapter. Either missing setting leaves AI unavailable without
blocking the portfolio. The operator CLI lists all models and advertised actions for
the configured key before the live verification request.

The new `/api/v1/ai` routes use `google-genai` behind `GeminiProvider`. They reuse the approved JSON manifest, incremental pgvector indexing, 256-dimensional embeddings, Angular conversation service and global launcher. The live route embeds each query, retrieves up to `RAG_TOP_K` persisted chunks, sends only public excerpts to Gemini, and sends provider text deltas over SSE. A PostgreSQL daily counter enforces shared request and token admission across workers using the same database. The original `/api/v1/assistant` adapter remains for existing demos and compatibility; the public chat UI calls `/api/v1/ai`. Local CLI commands handle indexing and model verification.

The inspector displays backend-measured durations, retrieved public excerpts, similarity scores and provider usage when available. Status reports configuration only; connectivity and index readiness require operator checks.

## Himanshu AI assistant upgrade

A root-level floating launcher and `/lab/assistant` use one Angular signal service, so conversation state survives navigation between them. The service calls the existing FastAPI assistant route through same-origin SSE. The backend uses the versioned approved JSON knowledge manifest, pgvector similarity search and a configured HTTPS provider. The provider adapter yields real upstream deltas; the API buffers each cited sentence until strict source verification passes before sending it to the client. The RAG inspector exposes public retrieved excerpts, scores and measured retrieval/generation times. Missing provider configuration remains an explicit offline source-explorer state. No visitor chat is stored in PostgreSQL. See [assistant operations](AI_ASSISTANT_OPERATIONS.md).


## Phase 15 project expansion boundary

The typed catalog contains five studies across Fuel Station, Cloakroom and Financial Engineering. The two new source-informed drafts and nine conceptual diagrams live in separate internal modules. Angular production file replacements substitute empty modules, so production prerendering, homepage, listing, SEO and bundles retain only the earlier three owner-review studies. Development builds expose all five for local review. `/projects/:slug` is the new detail route pattern; earlier `/work/:slug` URLs remain. Category and ecosystem filters use the catalog. No professional source is imported into the frontend or AI corpus. Promotion requires owner approval and a deliberate production replacement change.


Phase 13 read-only research of professional source repositories is documented separately in `docs/research/`. Its source-level observations do not validate the portfolio's conceptual case-study diagrams as actual project topology. No professional repository was connected to the application or its AI corpus.

Phase 14 adds a public presentation model for the owner-supplied positioning and a separate typed internal owner-review model in Git-ignored `docs/private/phase14/`. The internal model and source-informed diagram drafts are never imported by Angular or the backend. The interactive architecture component can display a classification label; all existing public diagrams default to **Conceptual**. The **Source-informed draft** classification is used only in private draft data, and **Approved sanitized architecture** is reserved for future explicit approval.

The diagram is the target architecture. Phases 1–4 establish the Angular shell, FastAPI API, PostgreSQL foundation, UI system, sourced profile and case study presentation. Phases 5–10 add conceptual diagrams and separate synthetic accounting, WebSocket, API, retrieval and agent demonstrations. Phase 11 adds a public GitHub cache and a source-gated contact adapter. The Phase 12 release audit adds static prerendering and operational checks; production deployment remains unverified.

## Phase 4 case study boundary

- `frontend/src/app/content/case-studies.ts` is the typed source for the three owner-named project scopes, topic lists, review prompts, explicitly supplied technology names and related demo labels.
- `/work` is a lazy-loaded index with local category filtering. `/work/:slug` is a lazy-loaded detail route with a safe unknown-slug state. The existing homepage cards link to these routes.
- Detail pages display supplied topics separately from eight evidence-gated narrative sections. They do not infer an actual system topology from the topic list. The architecture section records what sanitized information is required before a diagram can be published.
- There are no professional project API calls, new backend endpoints, real project data, repository integrations or image assets in this phase. The related Engineering Lab links now open separate synthetic demos.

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

## Phase 7 real-time demonstration

`backend/app/api/realtime.py` owns a separate, process-local WebSocket room store under `/api/v1/realtime`. A same-origin POST creates or resumes an opaque cookie session. Two named virtual clients (`a` and `b`) connect through distinct WebSockets to that room. The cookie is scoped to the realtime API; its hash indexes the room. The room owns message IDs, last 50 messages, delivered/read state, peer presence and fixed expiry. Duplicate client nonces return the original message ID without rebroadcasting. Receiver acknowledgements update server state and broadcast receipts. A reconnecting client receives the bounded room snapshot and acknowledges pending delivery.

The Angular `/lab/realtime` page owns two WebSocket objects, each with independent connection controls and timing maps. It sends fixed synthetic message templates, typing events, delivered/read acknowledgements and periodic ping payloads. Browser `performance.now()` measures ping→pong and message→server echo elapsed time. The page does not invent transport events or calculate receipt state independently. Development and Nginx proxies forward the WebSocket upgrade under the same-origin `/api/v1/realtime/ws/` path.

The store is in memory and process-local. Server restarts clear rooms. Multi-worker or multi-replica use requires a shared room/event broker and shared limits; no production delivery guarantee is claimed.

## Phase 8 API playground

`frontend/src/app/features/api-playground/api-catalog.ts` is the fixed method and path catalog. `/lab/api` offers constrained query, header and body editors and presets. The browser sends same-origin `fetch` requests directly to those known routes and displays the actual status, elapsed browser time, response headers and body. An eight-second client timeout and an explicit unavailable state handle failed requests. It cannot choose a host or arbitrary path.

`backend/app/api/playground.py` supplies a fixed synthetic item list with pagination and filtering, strict JSON validation, and deliberate 404/409 examples. Existing accounting routes supply the session, invoice, confirmation, payment and journal examples with their existing isolated cookie ledger. The generated schema at `/api/v1/playground/openapi.json` contains only selected portfolio demo operations; default broad OpenAPI routes are disabled. The client renders operation information from this schema and links to the JSON document. No proxy, third-party API or new persistence layer was added.

## Phase 9 approved-content retrieval

`backend/app/rag/corpus.py` is an explicit allowlist of public portfolio facts and portfolio-owned lab descriptions. An operator-only CLI normalizes and chunks this corpus, requests 256-dimensional embeddings through a provider interface, and stores versioned chunks in PostgreSQL `vector(256)` rows. A pgvector cosine-distance query retrieves at most three chunks for a question. There is no public ingestion route, repository crawl, upload path or visitor-specific corpus. Resume text and unapproved professional narratives are absent.

`backend/app/api/assistant.py` limits public questions and concurrent work. With a configured HTTPS provider, the service sends bounded retrieved excerpts to a provider-independent answer interface. It accepts only complete cited source sentences; unsupported model output becomes an explicit unavailable answer. The optional server-sent event route emits the validated result after grounding, so no unvalidated token is exposed. With no provider, a separate keyword-overlap path returns labeled retrieval examples and no generated answer. `/lab/assistant` displays mode, sources, scores and retrieval duration. Provider configuration and credentials remain server-side.

## Phase 10 structured agent tools

`backend/app/agent/tools.py` is the only tool registry. Each of its eight names has a strict Pydantic input model, JSON schema and validated structured result. Profile, skill and project tools expose approved facts or evidence status; knowledge search reads the Phase 9 curated corpus; accounting tools calculate fresh synthetic `Decimal` results; the GitHub tool reads the Phase 11 sanitized public-repository cache. No tool accepts a host, filesystem path, SQL statement or write destination.

`backend/app/agent/engine.py` defines a provider-independent structured selection protocol. The configured HTTPS Chat Completions adapter returns function-call objects; the engine checks names and arguments against the registry, blocks repeated calls and caps rounds and calls. The final response is assembled on the server from validated outputs, so it does not surface provider freeform reasoning. `/api/v1/agent/run` also offers explicitly labeled manual tool inspection for deployments without a provider. `/lab/agent` renders only observable call names, sanitized arguments, statuses, results and timings. Public requests have body, rate, concurrency and timeout bounds.

## Phase 11 professional integrations

`backend/app/services/github_public.py` calls one fixed GitHub public-user repository endpoint, without credentials or redirects. It normalizes a bounded first page, rejects private and foreign records and mismatched links, selects the three most recently updated public repos, and caches results for 15 minutes. ETag revalidation, stale data for up to one day, a short network timeout and rate-limit cooldown keep the portfolio usable when the upstream is slow or unavailable. `/api/v1/integrations/github` exposes only sanitized public fields. The Phase 10 GitHub summary tool reads the same cache. `/github` renders the repositories and links to the exact owner-supplied profile.

`/connect` provides direct GitHub/LinkedIn links, gated resume controls and a contact form. A versioned resume URL stays null until an approved PDF arrives. `/api/v1/contact` validates contact input, checks same-site Origin, limits requests and rejects a honeypot or link-heavy spam before delivery. The `DeliveryProvider` interface has a TLS SMTP implementation driven by server-only environment settings. It sends to a configured, approved recipient and returns success only after SMTP accepts the message. Form content is not persisted by the portfolio. When no provider is configured, the UI disables sending and offers the verified LinkedIn link.

## Phase 12 release architecture

Angular's supported static output mode prerenders the 13 known routes during the production build. Static public copy and metadata are present in HTML before JavaScript runs; lazy feature chunks still hydrate interactive demos in the browser. `RouteSeoService` updates title, description, robots and Open Graph metadata on client navigation. The build postprocessor emits `robots.txt` always, and canonical links, Open Graph URLs and a sitemap only when an approved `PUBLIC_SITE_URL` HTTPS origin is configured. Unapproved case study drafts emit `noindex,follow` and are omitted from the sitemap.

The production frontend image serves the static output through Nginx. A separately configured HTTPS reverse proxy forwards only to the loopback-bound frontend port. Inner Nginx sends a trusted client IP to the internal single-worker FastAPI process, proxies WebSocket upgrades and serves static assets with caching and security headers. The API allows only configured production hosts. CI now starts a local API for live browser tests and builds both images. The [production runbook](PRODUCTION_RUNBOOK.md) covers migration, backup, monitoring and rollback; Docker runtime, TLS proxy and live provider behavior still need deployment checks.

## Phase 15 visual enhancement

The existing CSS token system supplies emerald/slate surfaces and restrained violet atmosphere. Shared card, button, navigation and diagram styles provide the upgrade without changing routes, content models, SSR, APIs or storage. No theme service, browser-side animation logic or dependencies were added. The application currently has one dark theme.
# Lightweight RAG embedding update (2026-12-20)

The active OpenRouter route embeds approved corpus chunks and visitor queries with
FastEmbed 0.10.0 using the CPU ONNX Runtime and the 384-dimensional
`BAAI/bge-small-en-v1.5` model. The existing PostgreSQL/pgvector table stores vectors;
its `embedding_model` column holds a versioned fingerprint of the encoder package,
method, ONNX weights and tokenizer assets. Queries filter by this exact identity and
corpus version. Operator ingestion computes new vectors before replacing the approved
RAG rows in one database transaction. The Dockerfile prepares the model in the builder
stage so runtime startup does not need a model download.

## AI answer reliability update (2026-12-20)

The live assistant normalizes short follow-ups and a bounded set of English,
Gujarati, Hindi and Roman Gujarati intent terms before embedding. It retrieves a
bounded pgvector candidate set, then reranks it with title/content term overlap.
The RAG inspector reports cosine scores and the answer path separately. Narrow
contact, profile, experience, education-status and skill questions can return an
exact approved source sentence with a citation without calling OpenRouter. Other
questions use a delimited source prompt with stable chunk IDs. Model text is held
until a complete cited claim is checked against the referenced approved chunk;
malformed or unsupported claims are replaced with an unverified response. A true
retrieval gap has its own status. No new database, model or external API was added.

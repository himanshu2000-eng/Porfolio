# Security and privacy plan

## Gemini live assistant extension (2026-12-19)

The Gemini key stays in FastAPI's environment. The public assistant has no tools, uploads, filesystem access or ingestion route. Query and history bounds, concurrency, a timeout, PostgreSQL daily quotas, a process-local minute limit and output caps constrain spending. Client addresses are HMAC-hashed before daily storage. Request logging records metadata, not chat content. Provider errors are mapped to public messages. Nginx disables API response buffering. Missing configuration leaves the main portfolio available.

Retrieved text and visitor messages are explicitly untrusted in the Gemini system instruction. Citations are limited to retrieved source indices. LLM wording cannot be deterministically proven faithful to source excerpts, so generated claims still need owner review before public release. Minute limiting, concurrent requests and duplicate question protection are process-local; daily limits coordinate through PostgreSQL. The model check is an operator command, not a live readiness probe.

## Himanshu AI assistant upgrade

The public chat retains the existing approved-corpus boundary and never indexes Phase 15 internal project drafts or raw repositories. The knowledge manifest validates an explicit approval flag, local source path, lengths and duplicates. Requests are bounded by 500-character questions, six history turns, a 2,400-character history budget, 4 KiB body limit, per-source and global rate caps, two concurrent streaming calls, provider timeouts and 300 output tokens. Credentials remain server-side. Provider deltas are buffered and source-validated before SSE release. Angular escapes raw HTML and renders only a small set of local-link Markdown; Angular also sanitizes the rendered HTML binding. The frontend aborts on stop or timeout. Process-local limits and possible upstream billing after client disconnect remain residual limitations. Live provider and database indexing have not been verified in this workspace.


## Phase 15 financial and mobile draft boundary

The new studies are internal-review data. Production Angular file replacements substitute empty modules before bundling, and production prerendering omits their routes. Local development exposes them for review with `noindex` metadata. No source archive, screenshot, API hostname, account, financial record, provider credential or customer data was copied into the portfolio. The reviewed professional applications and integrations were not run. Promotion requires the owner checklist, security review and a production bundle scan. Direct navigation to an unavailable `/projects/:slug` in production shows an unavailable state and `noindex` metadata.


Phase 13 research was limited to read-only inspection of local professional source. The repository research documents contain only sanitized capability descriptions and module/test categories; they exclude code, private routes, credentials, infrastructure, records and partner identities. Source-level findings are not a production security audit or permission to publish. Owner approval remains required before moving any professional detail into the UI or AI corpus.

Phase 14 stores owner-review narratives and source-informed diagram data under Git-ignored `docs/private/phase14/` and does not import them into the public application, APIs or AI retrieval corpus. This is a repository/build boundary, not an access-control mechanism for an already published file. Public case-study pages remain review-only and `noindex` does not protect them; only approved details should ever be moved there. A build artifact check is required to confirm the private financial draft is absent.

This document defines controls for the application. Phase 1 includes environment-based settings, production CORS validation, local secret exclusion, normalized public errors, request IDs, database readiness, and loopback-bound Compose ports. Later feature-specific and deployment controls remain pending.

Phase 2 UI interactions (skill filtering, lab search, dialog, tooltip and code copying) run locally in the browser. They do not request AI services, access professional project data, or submit visitor input to the backend. Project cards remain labeled placeholders until approved content exists.

Phase 3 profile and skill content is static, browser-rendered and drawn from a typed content file. The resume URL is null until an approved file exists; no unapproved contact destination, social URL, employment date or project asset is emitted. Resume availability feedback and skill selection remain local to the browser.

Phase 4 case study routes render only owner-supplied project names and topic inventories, with unsourced implementation details explicitly marked pending. No proprietary code, screenshots, real customer data, production topology or measurable outcome is included. Filtering is local to the browser. Project screenshots require owner-approved sanitized files and usage rights before addition; no generic image is presented as a real project capture.

## Assets and threats

Protected assets include provider credentials, contact submissions, approved content, server resources, and visitor trust. Main threats are automated endpoint abuse, prompt injection through retrieved content or visitor input, unauthorized external tool execution, contact spam, WebSocket resource exhaustion, leaked secrets, and accidental publication of proprietary material.

## Baseline controls

- Keep secrets in environment or managed secret storage; never commit them, embed them in Angular bundles, or return them in API responses. Provide example configuration with placeholder values only.
- Validate all API payloads server-side with explicit size and type limits. Return safe error messages and avoid leaking internal stack traces.
- Rate-limit contact, AI, API playground, and WebSocket endpoints. Bound concurrent sessions, message size, timeouts, AI tokens, and agent steps.
- Restrict CORS to configured origins. Use TLS in production and configure Nginx security headers appropriate to the deployed app.
- Escape or sanitize displayed content. Treat visitor input, retrieved documents, and model output as untrusted data.
- Keep agent tools on a strict allowlist. Prefer read-only or simulated tools; require separate design review before any external write capability.
- Keep RAG documents curated and approved. Separate retrieved text from instructions; require citations or an explicit insufficient-evidence response.
- Use synthetic demo data and resettable sessions. Avoid storing chats or visitor identifiers unless a defined requirement and retention policy justify it.
- Minimize contact data, state its purpose and retention, and protect delivery credentials. Do not publish a contact address until approved.
- Scan dependencies and secrets in CI once the project is scaffolded; pin and update dependencies within the verified compatibility range.

## Review gates by feature

| Feature | Specific verification |
| --- | --- |
| Accounting demo | No real records; bounded inputs; deterministic calculations; no unsafe persistence |
| WebSocket demo | Connection origin, message size, idle timeout, channel isolation, and disconnect cleanup |
| API playground | Endpoint allowlist, request size, rate limits, no arbitrary URL or code execution |
| RAG and assistant | Approved corpus, prompt injection tests, grounded responses, budget limits, provider failure state |
| Agent playground | Tool allowlist, argument validation, step cap, visible tool trace, no external write actions |
| Contact | Spam controls, rate limits, validation, delivery failure path, data retention |
| Deployment | Secret injection, TLS, headers, health checks, logs without sensitive payloads |

## Incident and operations notes

Before deployment, document secret rotation, contact delivery failure handling, log retention, backup needs, dependency update cadence, and a rollback path. Do not claim these are operational until implemented and tested.

## Phase 5 static visualization

Diagram interactions and gallery state are browser-local and make no project API requests. The static definitions contain no hostnames, credentials, private API paths, customer records or proprietary code. Image URLs must enter the approval ledger only after sanitization and rights review. Conceptual connections are marked as such to avoid disclosing or misrepresenting a real deployment. Native dialog focus return and keyboard-operable controls are used; full text descriptions accompany each diagram.

## Phase 6 accounting controls and residual limits

The demo stores only synthetic ledger records in process memory. A 256-bit random cookie token is HttpOnly and SameSite=Lax (Secure in production); the server stores its SHA-256 digest as the session key. Session IDs are absent from routes and JSON. Sessions expire after 30 minutes, with at most 200 active sessions per process. Mutating requests check the browser Origin; request bodies are capped at 4 KiB; fixed counterparties and Pydantic schema bounds prevent arbitrary personal/customer labels and oversized allocations. Each session permits up to 90 requests per minute. Session creation permits at most 10 per source IP and 60 total per minute per process. Each ledger permits at most 40 documents, 40 payments and 20 allocations per payment. Amounts are positive two-decimal INR strings capped at ₹1,000,000.00 per document or payment. No session token is shown in the frontend API trace.

Process-local limits and ledgers are cleared on restart and do not coordinate across workers. Phase 12 configures the loopback-only outer proxy chain to pass a trusted client IP through Nginx and Uvicorn; that chain still needs an actual HTTPS deployment test. Shared rate limiting and a shared expiring store are required for multiple API processes. This phase does not claim certified accounting or statutory compliance.

## Phase 7 WebSocket controls and residual limits

Realtime sessions use a random 256-bit HttpOnly, SameSite=Lax cookie (Secure in production) and a SHA-256 room key. The handshake requires the same browser Origin and a valid unexpired cookie. The room ID and token are never exposed in paths or event payloads. A room has at most two named client connections and 50 messages; there are at most 100 rooms and 200 connections per process. Session creation is limited to 10 per source IP and 50 globally per minute per process. Each socket accepts at most 30 frames per 10 seconds, including malformed frames. Text JSON payloads are capped at 1 KiB. The production Uvicorn command also caps transport frames at 2 KiB. Messages must match fixed synthetic templates, and a recipient may acknowledge or mark read only messages from the other client. Client-driven ping/pong checks health; idle connections close after 45 seconds. Disconnect removes presence and typing state. Rooms expire after 20 minutes; stale rooms are removed on later session creation.

The process-local store and limits do not coordinate across API workers or replicas. A production rollout with multiple workers needs a shared expiring room store, pub/sub delivery, and shared rate limits. Phase 12 adds a trusted client-IP proxy path, but TLS/proxy operation and sustained-load behavior remain unverified outside local tests.

## Phase 8 API playground controls and residual limits

The browser can call only method/path pairs in a static catalog, with fixed same-origin `/api/v1` routes. Query parameters are constrained to the selected operation, request headers have a three-name allowlist, JSON is validated before sending, and body input is limited to 4 KiB. No arbitrary URL, proxy, code execution or access to readiness, WebSocket or administrative endpoints is provided. The API also caps playground POST bodies at 4 KiB, validates types and bounds server-side, and limits playground requests to 60 per source IP and 300 globally per minute per process. The client aborts requests after eight seconds and shows network failures. The curated OpenAPI JSON omits readiness and realtime routes; default broad schema and docs routes are disabled.

Accounting examples use the existing opaque HttpOnly cookie session and server-side isolation rules. The cURL copy text uses a local cookie jar placeholder and does not reveal a session token. The playground's per-IP counters and global counter are process-local. The Phase 12 proxy chain forwards a trusted client IP, subject to live verification; a multi-worker deployment needs shared limits. Client timeout does not cancel completed server-side work, and a production proxy/TLS review remains pending.

## Phase 9 retrieval and provider controls

The ingestion CLI reads a hand-curated allowlist, not arbitrary files, uploads or public requests. An approved-corpus version and embedding model filter every vector query. The migration creates only a bounded `vector(256)` chunk table; no visitor question or answer is persisted. The configured provider URL must use HTTPS and credentials remain in server environment settings. There is no default paid provider. In offline mode the API returns keyword matches with an explicit no-generation notice.

Questions are 3–500 characters; POST bodies have a 4 KiB ceiling. The endpoint allows 8 requests per source IP and 40 globally per minute per process, two concurrent computations, a short queue wait, a 15-second overall wait and six-second provider HTTP timeouts. The provider receives at most three short public excerpts and a 300-token answer budget. Requests seeking credentials, confidential data or hidden instructions are declined. Retrieved text is treated as untrusted data; model text must reproduce complete cited source sentences or the server returns an unavailable answer. Event responses are emitted only after validation. The UI never reveals hidden instructions or model reasoning.

These controls are process-local. Provider requests already running in a thread may finish after a caller times out; concurrency is held until completion. A production rollout needs shared rate counters, provider egress policy, load testing, TLS/proxy checks and live database migration verification. A simplistic phrase filter cannot detect every malicious request, while extractive output validation is the stronger final boundary.

## Phase 10 agent tool controls

The registry is a fixed eight-name allowlist. All inputs reject extra fields and enforce bounded types, lengths and values. Tool outputs pass a strict structured envelope; only validated arguments and results enter public traces. No shell, filesystem, SQL, arbitrary HTTP, provider-host choice, external write or account mutation is available. The GitHub tool does not fetch a URL. Accounting uses `Decimal` and does not persist or touch visitor sessions. Professional project tools return evidence status rather than unapproved narratives.

The live engine accepts structured function calls only from a configured provider, caps four calls across three rounds, blocks repeated name/argument pairs and assembles the final summary from tool outputs. User requests seeking secrets or hidden instructions are declined before provider use. Manual execution is separately labeled and never represented as AI selection. The POST body ceiling is 4 KiB; the endpoint permits eight requests per source IP and 50 total per minute per process, two concurrent live runs, a 0.2-second queue wait and a 16-second API wait. Provider HTTP calls retain six-second timeouts and a 350-token per-selection budget. Limits are process-local; multi-worker deployment needs shared counters and egress policy review. An active provider thread may finish after the client timeout while retaining its concurrency slot until completion.

## Phase 11 public profile and contact controls

GitHub fetching uses a fixed `api.github.com` URL for the owner-supplied handle, no visitor URL or token, and rejects redirects. Only records with `private: false`, the exact owner login and an exact GitHub repository URL are returned. The response is limited to 100 entries and 512 KiB, has a four-second upstream timeout and a 15-minute process cache. ETag revalidation, stale fallback and 403/429 cooldown reduce upstream calls; public metadata can be up to one day old during failure. The frontend treats repository text as untrusted Angular text and uses only server-validated links. LinkedIn is a direct external link; it is never scraped.

Contact POSTs require same-site Origin, strict field limits and an overall 4 KiB body ceiling. A visually hidden honeypot, link-count check, three-request-per-IP and 30-request-global limits per ten minutes reduce spam. Two concurrent sends are permitted, with a short queue wait and a 12-second API wait. TLS SMTP credentials, sender and recipient stay server-side; no form content is logged or stored by this application. The frontend reports success only when SMTP confirms acceptance, which does not guarantee final mailbox delivery. When SMTP settings are absent, the form cannot send and offers LinkedIn. An approved recipient and provider must be configured before live delivery can be claimed. Process-local limits need a shared store for a multi-worker deployment. Resume controls remain disabled until an owner-approved PDF and version label are provided and privacy reviewed.

## Phase 12 release audit controls

Production FastAPI requests are restricted to configured hostnames plus local health probes. The production proxy template accepts `X-Real-IP` only from an operator-specified `TRUSTED_PROXY_IP`, then overwrites forwarded client IP data before the internal API. The exact trusted source must be measured in the deployment because Docker port forwarding may change it. The API remains on the internal Compose network with one worker; the frontend port binds to loopback. Nginx adds CSP, frame denial, no-sniff, referrer and permissions headers, an 8 KiB edge body limit, gzip and static cache rules. HSTS and certificate validation belong at the outer HTTPS proxy and require deployment verification. The AI provider transport now refuses redirects and enforces its response-size cap even without a length header; public callers cannot select its URL. SQL calls remain parameterized, Angular templates escape API text, and no visitor input reaches an unrestricted shell, URL proxy or agent tool.

The npm and uv lockfile audits reported no known vulnerabilities during the local audit. This is a snapshot, not a guarantee against new advisories. Draft case study routes emit `noindex`, but they remain accessible by URL; publication approval is still required before public release. Resume and contact delivery remain gated. The domain, TLS chain, Docker builds, live migration, real provider behavior and public security headers have not been verified in a deployment. See [the production runbook](PRODUCTION_RUNBOOK.md).
# OpenRouter migration note (2026-12-20)

OpenRouter credentials stay in backend environment variables. Requests use only the approved
public corpus, bounded visitor history, and a provider preference that denies data collection
and disables fallback routing. Free-only mode requires zero catalog pricing for prompt,
completion and request charges and sends zero maximum prompt/completion pricing. A live
provider/privacy review and production rate-limit verification remain pending. OpenRouter
and its downstream model provider may have separate retention practices; review the current
provider policy before production activation.
# Lightweight embedding integrity (2026-12-20)

The active local embedding adapter allows one approved BGE model and explicitly
selects ONNX Runtime's CPU execution provider. The index identity includes the
FastEmbed version and SHA-256 of all downloaded model assets, including the tokenizer.
Retrieval filters on that identity and corpus version, preventing use of incompatible
stored vectors. The model cache is ignored by Git and excluded from the Docker build
context; the production image fetches it during its builder stage. A public request
cannot choose a model, trigger ingestion, or modify the index. Production model
download availability and container resource limits remain to be verified.

## AI answer diagnostics and residual limits (2026-12-20)

The public RAG inspector exposes bounded status labels for retrieval, deterministic
answers, generated answers, unavailable evidence and citation validation. It does
not expose raw rejected model output, hidden instructions, credentials or reasoning.
Generated factual claims must match text from an explicitly cited approved chunk;
source references are normalized only after checking their identity. Deterministic
answers copy a sentence from an approved chunk. Public professional project
details remain excluded until owner approval. This strict contract can reject a
valid paraphrase or translation, and live free-model grounded-answer reliability
has not been reverified because the configured daily quota is exhausted. Process
limits and provider privacy review remain production work.

The later live-evaluation helper performs a read-only persistent quota preflight
for the same `testclient` identity used by the API test client. It refuses to run
unless free-only `openrouter/free` is configured and all four requests in the
selected window fit the remaining per-client, global and token reserve budgets.
The API guard still enforces the limits on every request. Citation-format metadata
contains only an enum and punctuation flag; it does not reveal rejected model text.
# API-only update (2026-12-26)

Generation and embedding keys remain server-side. The active RAG path has no local inference or automatic model download. Approved manifest excerpts alone are eligible for indexing; the operator controls ingestion and API budget. Provider failure returns an unavailable response, with no local fallback. The existing PostgreSQL database and historical Docker deployment configuration remain optional operational dependencies. Prior local-embedding descriptions below are historical.

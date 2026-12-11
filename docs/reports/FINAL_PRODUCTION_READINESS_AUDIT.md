# Final production readiness and release audit — Phase 12

Date: 2026-12-11 (Asia/Calcutta)  
Decision: **Not ready for a public production release.** The local application flows and build checks pass, but publication approvals, a domain, container/TLS runtime checks and live provider checks remain incomplete. No deployment, commit, push or publication was performed.

## Scope and method

Reviewed the blueprint, architecture, design system, content ledger, security and status documents; all Phase 0–11 reports; root and frontend README files; application, proxy, Compose, Docker and CI configuration; the working tree; production output; browser captures; dependency audit output. Prior uncommitted Phase 7–11 work was preserved. Phase 12 fixes are limited to confirmed release issues and SEO/operations requirements.

The full Chromium suite exercised live local FastAPI routes through the Angular development proxy. Production static HTML was separately built and inspected. Local Lighthouse ran against a Python static HTTP server, without the production TLS or Nginx chain. Security review combined code inspection, test cases, dependency audits, a production-host middleware probe and a browser check using the generated CSP header. These checks do not substitute for a deployed penetration test or assistive-technology review.

## Functional audit by phase

| Phase | Locally observed result | Boundary or missing evidence |
| --- | --- | --- |
| 1 Foundation | Angular build, FastAPI health, typed routes and automated checks pass; `/ready` handles unavailable DB | Current PostgreSQL/pgvector migration and production image runtime were not exercised |
| 2 Design system | Home/lab layouts, Bento grid, navigation, dialog, focus and reduced motion pass browser checks | Chromium only; no screen-reader session |
| 3 Profile | Owner-supplied identity, skills, current role and missing-resume feedback render | Employment dates and prior roles remain unsupplied |
| 4 Case studies | Three owner-named routes, filtering, review notices and recovery path pass | Detailed personal contributions, outcomes and publication permission remain unverified; routes are `noindex` |
| 5 Architecture | Six conceptual diagrams, selection, zoom/reset, legends and text alternatives pass; mobile scroll stays contained | Actual topology and approved screenshots remain unavailable; gallery lightbox has no approved images to exercise |
| 6 Accounting | Live local invoice, payment, journal and reset browser flow; Decimal/state/isolation backend tests pass | Educational synthetic data only; process-local sessions; not certified accounting |
| 7 WebSocket | Two real local connections exchange fixed synthetic messages, receipts, typing and presence; reconnect/isolation tests pass | Process-local rooms; no production delivery guarantee or TLS proxy test |
| 8 API playground | Actual allowlisted API requests, schema, validation, error states and synthetic accounting flow pass | Browser timeout does not terminate a completed server operation; no unrestricted proxy exists |
| 9 RAG assistant | Offline retrieval, citation/grounding, malicious input, SSE and unavailable states pass | Hosted provider, live pgvector ingestion/migration and streamed provider interoperability unverified |
| 10 Agent | Manual allowlisted tool trace and mocked structured tool selection pass; invalid/repeated/limited calls tested | Hosted provider selection unverified; manual execution is labeled as manual |
| 11 Integrations | Public GitHub filtering/cache and recruiter links pass; contact validation and mocked SMTP acceptance/rejection pass | Resume PDF/version, approved recipient and real SMTP acceptance absent; LinkedIn is linked, not scraped |

All demonstration data is synthetic or drawn from the approved public content ledger. The screenshots in this report depict the portfolio UI, not professional project evidence. No production Cloakroom or ERP endpoint, customer data, credential or proprietary source was found in the audited application sources.

## UI, accessibility and responsive review

Desktop home, tablet Engineering Lab and mobile case-study architecture captures were inspected. The Bento capability cards, typography hierarchy, spacing tokens and dark color system remain consistent. Mobile navigation, keyboard focus return, skip link, dialog, skill filtering and reduced-motion preference are covered by browser checks. Architecture views retain a horizontally scrollable viewport and full text alternative on narrow screens. The engineering demos have labeled controls and visible loading, unavailable and error states. One confirmed homepage issue joined two adjacent work links visually; spacing was added and the visual capture rerun.

Current review artifacts:

- [Home desktop](screenshots/phase-12-home-desktop.png)
- [Engineering Lab tablet](screenshots/phase-12-lab-tablet.png)
- [Conceptual architecture mobile](screenshots/phase-12-architecture-mobile.png)
- [GitHub repositories](screenshots/phase-11-github-desktop.png) and [contact unavailable state](screenshots/phase-11-connect-desktop.png)

Browser checks found no horizontal document overflow at their tested widths. This is a targeted UI/accessibility review; automated Lighthouse and keyboard checks do not prove full WCAG conformance or assistive-technology usability.

## Rendering, SEO and measured performance

Angular's [supported static rendering mode](https://angular.dev/guide/ssr) prerenders 13 known routes into HTML while retaining lazy-loaded feature chunks. The production build emitted a 335.22 kB raw / 90.69 kB estimated-transfer initial bundle after the final UI change; the home feature was a separate roughly 28 kB raw chunk. Public HTML contains route-specific title, description, Open Graph title/description and a Person JSON-LD record limited to owner-approved facts/links. Client navigation updates metadata. Draft case-study routes emit `noindex,follow`.

`robots.txt` is always generated. The canonical links, Open Graph URLs and `sitemap.xml` require an approved `PUBLIC_SITE_URL`; the owner confirmed the domain is undecided. A synthetic HTTPS-origin test verified canonical, sitemap and draft exclusion behavior. The final default build with no domain omits those origin-dependent files/tags. The only shipped image is an SVG favicon, so no raster-image optimization was applicable. No unapproved Open Graph portrait or project image was introduced.

Lighthouse 13.8.0 ran on local prerendered HTTP output, with Chrome in a clean browser context. [Machine-readable measurements](PHASE_12_LIGHTHOUSE_RESULTS.json):

| Local scenario | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile home, final build | 95 | 100 | 100 | 100 | 0.90 s | 262 ms | 0 |
| Desktop lab | 100 | 100 | 100 | 100 | 0.26 s | 0 ms | 0 |

These are lab scores, not public-user Core Web Vitals. Interaction to Next Paint was unavailable without field interaction data; Total Blocking Time is shown as a lab diagnostic. CDN behavior, HTTPS, cache headers and real visitor geography were not measured. SEO scores do not prove indexing, which also depends on the approved domain and content release.

## Security findings and fixes

| Severity | Finding and disposition |
| --- | --- |
| High, fixed in code | AI provider HTTP transport could follow a redirect and previously accepted an oversized response when `Content-Length` was absent. Redirects are now refused and the actual bytes are capped; a regression test passes. Provider URL remains server-configured only. |
| High, fixed in build configuration | A strict `script-src 'self'` blocked Angular's prerender bootstrap scripts. Build-time SHA-256 hashes now populate the Nginx CSP. A browser check injected the generated header, navigated the hydrated app and recorded zero CSP errors. Live Nginx enforcement remains unverified. |
| Medium, fixed in configuration | CI's browser job lacked the FastAPI process needed by live demo tests. It now starts a local API and waits for health. CI also checks backend formatting and builds both images. Workflow execution on GitHub is pending. |
| Medium, prepared with deployment gate | Production request host validation and an operator-specified trusted proxy source IP were added. Docker port forwarding can change the observed proxy IP, so the exact `TRUSTED_PROXY_IP` and real per-visitor rate limiting must be tested in deployment. |
| Release blocker | Owner approval is still missing for case-study publication, project screenshots, actual topology, resume PDF/version and contact destination. Draft pages remain URL-accessible even with `noindex`; `noindex` is not an authorization boundary. |
| Release blocker | Docker daemon access was denied locally. Production image build/runtime, Nginx syntax and headers, PostgreSQL 17 pgvector migration, HTTPS/WebSocket proxy chain, backup restore and rollback have not been exercised end to end. |

Static review found Angular text interpolation instead of unsafe HTML, parameterized database statements, fixed-target GitHub reads without redirects, no unrestricted API proxy, CSRF-origin checks for cookie-backed sessions, WebSocket origin checks and fixed synthetic message templates, bounded AI requests, citation checks and an eight-tool allowlist without shell/filesystem/arbitrary network/write tools. Secret-pattern scanning found no key-shaped values in audited source files. These checks are bounded and do not guarantee absence of all XSS, injection, abuse or data-leak paths. The browser-facing Nginx policy also includes frame denial, no-sniff, referrer and permissions headers; the outer TLS proxy must provide HSTS after certificate verification. Process-local limits remain suitable only for the documented single-worker deployment.

## Deployment preparation and verification results

The [production runbook](../PRODUCTION_RUNBOOK.md) documents private configuration, image build, Alembic migration order, loopback/TLS proxying, health checks, structured logs, monitoring, backups, restore and rollback. Compose syntax parsed with synthetic values, including the required trusted-proxy source. The Nginx template was rendered locally with `envsubst`, preserving Nginx variables. Container creation and `nginx -t` could not run because access to `/var/run/docker.sock` was denied. The CI workflow parsed as YAML; its remote execution is unverified.

| Check | Actual result |
| --- | --- |
| Backend Ruff lint/format and Python compile | Passed |
| Backend pytest | 46 passed, 1 PostgreSQL integration test skipped on the locked Python 3.13.13 environment; 3 dependency/test-client deprecation warnings |
| Frontend lint, strict TypeScript, production build | Passed; 13 static routes prerendered |
| Frontend unit tests | 5 passed |
| Full Chromium end-to-end suite | 40 passed against a local API, including responsive and SEO checks |
| Generated CSP browser probe | Navigation succeeded, 0 CSP errors with the generated header |
| npm audit | 0 reported vulnerabilities |
| uv audit --locked | No known vulnerabilities or adverse statuses in 38 audited packages; uv marks this command experimental |
| Compose config and YAML parse | Passed with synthetic required values |
| Production-host middleware probe | Approved host and local health host accepted; unrelated host rejected |
| Docker image build / Nginx runtime / public TLS / real SMTP or AI | Not run or not configured; see release blockers |

The first post-prerender browser run had one transient execution-context navigation failure in a screenshot test (36 passed, 1 failed). A clean full rerun passed all 40 tests, and the final visual capture passed again after the spacing fix. No failure was hidden or counted as a pass. Older Phase 4 screenshot files regenerated by Playwright were restored so this phase adds only its own visual artifacts.

## Dependency evidence and files changed

Angular SSR 22.3.1 was selected to match installed Angular 22.3.3 and build 22.3.1. The package's published peer range accepts Angular core/common/router/platform-server 22, and [Angular's static rendering documentation](https://angular.dev/guide/ssr) supports `outputMode: static`. Installed TypeScript remains 6.0.3. No Express runtime was retained. Lighthouse 13.8.0 was run temporarily with local Node 22.23.4; its published engine requirement is Node 22.19 or newer. Package locks were updated only for the supported Angular SSR/platform-server additions.

Main Phase 12 changes: `frontend/angular.json`, `package.json`, `package-lock.json`, static server bootstrap/config, `core/seo/route-seo.service.ts`, `src/index.html`, the two build scripts, `frontend/Dockerfile`, `infra/nginx.conf`, `infra/compose.prod.yaml`, `.github/workflows/ci.yml`, `backend/app/main.py`, `backend/app/rag/pipeline.py`, `backend/tests/{test_health,test_provider_transport}.py`, homepage spacing, Phase 12 browser tests and screenshots, `.env.example`, README files, the master architecture/design/content/security/status documents, the runbook and this report. Existing uncommitted Phase 7–11 files were not committed or deployed.

## Readiness decision and next evidence

**Do not release publicly yet.** Obtain an approved domain and publication decisions; add the promised resume only after privacy review; configure and verify contact delivery if it will be offered; then build and smoke-test the actual containers, PostgreSQL migration, TLS/CSP headers, distinct-client rate limiting, WebSocket upgrade, backup restore and rollback in the intended environment. If live AI will be presented, test the configured provider and pgvector ingestion there. A successful GitHub Actions run and field performance/INP observations should follow. Reassess readiness from that evidence before approving exposure.

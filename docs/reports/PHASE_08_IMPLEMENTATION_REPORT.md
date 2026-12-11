# Phase 08 implementation report — interactive FastAPI playground

Date: 2026-12-11 (Asia/Calcutta)

## Delivered

`/lab/api` is a developer-oriented client for nine fixed, portfolio-owned method/path pairs. It offers an endpoint explorer, GET/POST method selection, example presets, bounded JSON query/header/body editors, a live execute action, actual HTTP status and response headers/body, browser-measured elapsed time, copyable cURL, and information from a FastAPI-generated curated OpenAPI document. Requests use the same-origin API directly. There is no arbitrary URL input or HTTP proxy. An eight-second client timeout and a distinct network-failure state handle unavailable backend requests.

New FastAPI endpoints provide a fixed synthetic collection for pagination/filtering, strict validation examples, and deliberate 404/409 responses through the shared error envelope. The existing Phase 6 cookie-isolated accounting API supplies session creation, draft invoice, confirmation, payment and journal examples. The UI gives the call order and allows a bounded document ID. The OpenAPI JSON at `/api/v1/playground/openapi.json` includes the public examples and excludes readiness, realtime, and other nonplayground operations. Default broad OpenAPI and documentation routes are disabled; the UI links to and renders the curated JSON schema.

The lab index now links to the API playground and describes it as working. All records and accounting examples are synthetic and separate from professional projects.

## Security and accessibility

- The frontend catalog fixes the host, method and path. Query keys and request header names are allowlisted; JSON is parsed before sending. The body and server POST limit are 4 KiB. The client displays errors without inventing a response.
- New playground operations permit at most 60 requests per source IP and 300 globally per minute per process. Accounting operations retain their existing session, origin, rate, size and resource limits. No session token is displayed in the UI or copied cURL.
- Native labeled controls, status/error text, keyboard-operable selection and copy actions, visible focus styling and mobile stacking are used. Long response content scrolls within its panel.

## Modified files

- Backend: `backend/app/api/playground.py`, `backend/app/core/body_limit.py`, `backend/app/main.py`, `backend/tests/test_playground.py`.
- Frontend: `frontend/src/app/features/api-playground/api-catalog.ts`, `api-playground.page.ts`, `api-playground.page.scss`, `frontend/src/app/app.routes.ts`, `frontend/src/app/features/lab/lab.page.ts`, `frontend/e2e/api-playground.spec.ts`, `frontend/e2e/portfolio-ui.spec.ts`.
- Documentation: `docs/PORTFOLIO_BLUEPRINT.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `CONTENT_SOURCE.md`, `SECURITY.md`, `IMPLEMENTATION_STATUS.md`, this report, and `docs/reports/screenshots/phase-08-api-playground-desktop.png`.

No dependency or lockfile version was added or changed. The implementation uses the existing FastAPI, Pydantic, Angular and browser fetch stack. FastAPI's [custom OpenAPI guidance](https://fastapi.tiangolo.com/how-to/extending-openapi/) and Angular's [HTTP guidance](https://angular.dev/guide/http/making-requests) were reviewed; the live client uses browser `fetch` to retain raw response status, headers and error bodies.

## Verification

| Check | Result |
| --- | --- |
| Backend Ruff lint, changed-file formatting and Python compile | Passed |
| Backend pytest | 26 passed; 1 existing PostgreSQL integration test skipped without a configured database; 2 dependency deprecation warnings |
| Frontend typecheck, lint, production build | Passed |
| Frontend unit tests | 5 passed |
| Playwright Chromium | 26 passed, including three API playground tests for live endpoints, accounting workflow, clipboard cURL, failure states and mobile overflow |
| Visual review | Desktop capture inspected; request/response panels and schema information rendered |
| `git diff --check` | Passed |

The first full Playwright run found an older keyboard test's fixed Tab-count assumption after the lab page gained another working link. The test now checks that the tooltip is reachable and visible by keyboard; the full suite passed on rerun. Earlier Playwright screenshot artifacts were restored after the run, preserving their prior phase files.

## Residual limitations

Rate counters and accounting sessions are process-local and reset on restart. Multi-worker deployments need shared counters and a shared expiring session store. The backend does not currently enforce an application-level execution timeout on the small deterministic examples; the browser aborts waiting after eight seconds. Production proxy, TLS, Docker and sustained-load behavior remain unverified locally. No commit, push, deployment or publication was performed.

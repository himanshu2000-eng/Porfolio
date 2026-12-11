# Phase 07 implementation report — real-time WebSocket engineering lab

Date: 2026-12-11 (Asia/Calcutta)

## Delivered

A standalone real-time demonstration is available at `/lab/realtime`. The browser opens two independent WebSocket connections into one cookie-isolated room. Either virtual client can send one of four fixed synthetic messages. The server assigns message IDs, broadcasts to connected clients, suppresses duplicate client nonces, records delivery and read receipts, and forwards typing and presence events. Clients can force a local disconnect, reconnect and inspect a bounded event log with outgoing and incoming JSON payloads. Browser `performance.now()` measures ping→pong and message→server echo round trips; the page explains that those measurements include browser/server processing and are distinct from the deliberate disconnect action.

The backend stores a bounded room snapshot for reconnects and closes idle sockets. The Angular page and development proxy use the actual WebSocket endpoint; there is no UI-only message exchange. The Cloakroom case study links now point to the separate synthetic demo, with no claim that it represents their production topology or code.

## Safety and isolation

- A same-origin POST issues an opaque, 256-bit HttpOnly, SameSite=Lax cookie (Secure in production). The server stores only a SHA-256 key. WebSocket handshakes require the same Origin and valid cookie; room keys are absent from routes and payloads.
- At most 100 rooms and 200 connections exist per process, with two named peers and 50 messages per room. Rooms expire after 20 minutes; idle sockets close after 45 seconds. Disconnect removes peer presence; the client clears peer typing state when presence goes offline.
- Session creation allows at most 10 per source IP and 50 globally per minute per process. Each socket allows 30 frames per 10 seconds, including malformed frames. Application JSON text payloads are limited to 1 KiB; the production Uvicorn command caps transport frames at 2 KiB. Binary frames and malformed event types are rejected.
- Message text must match one of four invented phrases. Only a recipient can acknowledge or mark read a message. No production Cloakroom endpoint, source, account or user content is used.

## Modified files

- Backend: `backend/app/api/realtime.py`, `backend/app/main.py`, `backend/tests/test_realtime.py`, `backend/Dockerfile`.
- Frontend: `frontend/src/app/features/realtime/realtime.page.ts`, `.scss`, `frontend/src/app/app.routes.ts`, `frontend/src/app/features/lab/lab.page.ts`, `frontend/src/app/content/case-studies.ts`, `frontend/src/app/features/case-studies/case-study-detail.page.ts`, `frontend/proxy.conf.json`, `frontend/e2e/realtime.spec.ts`.
- Proxy: `infra/nginx.conf`.
- Documentation: `docs/PORTFOLIO_BLUEPRINT.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `CONTENT_SOURCE.md`, `SECURITY.md`, `IMPLEMENTATION_STATUS.md`, this report, and `docs/reports/screenshots/phase-07-realtime-desktop.png`.

No dependency or lockfile version was added or changed. The feature uses the existing FastAPI/Angular/browser WebSocket stack.

## Verification

| Check | Result |
| --- | --- |
| Backend Ruff lint, changed-file format and Python compile | Passed |
| Backend pytest | 21 passed; 1 existing PostgreSQL integration test skipped without a configured database; 2 dependency deprecation warnings |
| Backend repeat after disconnect cleanup fix | Two additional full suite runs passed before the malformed-frame test was added; the final 21-test suite passed |
| Frontend lint, typecheck and production build | Passed |
| Frontend unit tests | 5 passed |
| Playwright Chromium | 23 passed, including two live real-time tests for bidirectional sending, receipts, typing, reconnect, latency display and mobile overflow |
| Visual review | Desktop full-page capture inspected; both clients and event log rendered |
| `git diff --check` | Passed |

The first full Playwright run printed `EPIPE` during browser teardown; after tests explicitly closed both sockets, the targeted live suite passed without proxy socket errors. All live interaction assertions passed. Docker/Compose and the production Nginx upgrade path were not executed on this machine.

## Residual limitations

Rooms and limits are process-local and reset on restart. Multi-worker or multi-replica deployment needs a shared expiring room store, pub/sub delivery and shared rate counters. The fixed synthetic templates demonstrate protocol behavior but do not support arbitrary chat, attachments, offline notifications or production delivery guarantees. Production TLS/proxy behavior and sustained-load performance remain unverified. No commit, push, deployment or publication was performed.

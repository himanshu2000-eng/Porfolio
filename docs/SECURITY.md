# Security and privacy plan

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

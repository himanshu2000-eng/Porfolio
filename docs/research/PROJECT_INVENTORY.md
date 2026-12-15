# Phase 13 professional project inventory

Phase 15 rereviewed the extracted `nordic_bank_api`, `fuel-station-mobileapp`, `fuel-station-api-fastapi` and `fuel-station-erp-web` trees in the sibling workspace on 2026-12-15. The requested ZIP filenames were not found. See [Nordic](NORDIC_BANK_ENGINEERING_ANALYSIS.md) and [Fuel Station mobile](FUEL_STATION_MOBILE_ENGINEERING_ANALYSIS.md) notes for the bounded review. No source or runtime integration was added to the portfolio.


Source review: 2026-12-11. This is a sanitized, local research summary, not an approved public case study. Repository files were read only. Source presence establishes implemented code paths, not successful deployment, current production behavior, or individual authorship. No project code, private URL, data, or credential is reproduced here.

| Repository | Availability and purpose | Source architecture and stack | Verification boundary |
| --- | --- | --- | --- |
| Fuel Station API | Available under `fuel-station-api-fastapi`; station operations, invoicing and accounting | Python FastAPI; request schemas, model/route modules, PostgreSQL stored procedures and relational models; service helpers; scheduled jobs | Accounting and station integration tests exist; no full suite or deployed instance was run in this phase |
| Fuel Station web | Available under `fuel-station-erp-web`; ERP operator interface | Angular modules for station operations, customers, vendors, products, subscriptions, accounting and reporting; guards, interceptors and shared services | Frontend source and selected unit tests reviewed; browser behavior not run |
| Fuel Station mobile | Available under `fuel-station-mobileapp`; mobile station workflows | Flutter screens, controllers, models and API services for shifts, operations, customers, vendors and products | Source reviewed; mobile build/runtime not run |
| Cloakroom API | Available as `cloakroom-api-staging`; the exact requested directory `cloakroom-api` was **not found** | Python FastAPI, relational models and stored procedures, Socket.IO service, Redis-backed connection/presence state, file and notification services | Extensive API/socket tests exist; no full suite or live deployment was run |
| Cloakroom web | Available under `cloakroom-angular`; workspace communication interface | Angular components and services for workspaces, channels, messaging, presence and calls; unit tests | Source reviewed; browser behavior not run |
| Cloakroom mobile | Available under `cloakroom-mobile`; cross-platform communication client | Flutter screens/controllers/models/services for chat, workspaces, sockets, notifications, calls, local cache and offline queue | Unit/widget tests exist; device behavior and release artifacts not verified |
| Nordic Bank API | Available under `nordic_bank_api`; financial transaction and partner integration API | Python FastAPI; transaction models, procedures, service adapters, webhook handlers, scheduled jobs and tests | Candidate only; no runtime verification or publication approval |

Compiled `cloakroom-angular-build` was excluded from primary analysis. The inventory is of the checked-out source, not a claim of production topology. Exact dependency versions were not selected or installed for this documentation phase.

## Cross-project architecture observations

- The Python APIs separate request schemas, model/route handlers, service adapters and PostgreSQL procedures. Model modules also contain substantial orchestration logic, so the boundaries are mixed rather than a pure clean architecture.
- Relational models cover accounts, moves, lines, payments, station/shift entities; workspaces, members, channels, conversations, messages, receipts and calls; and financial transactions, partners, wallets and status records. These relationships are inferred from model and procedure organization and require owner review before any public diagram.
- Authentication, permissions and validation are present in source; their adequacy under production conditions was not audited here.
- The source contains explicit error responses, background/scheduled work, third-party adapters, and tests. Deployment configuration could not establish live service behavior; no project was launched.

## Technical dimensions by project group

| Dimension | Fuel Station API/web/mobile | Cloakroom API/web/mobile | Nordic Bank API |
| --- | --- | --- | --- |
| Business flow | Station sales, shifts, stock, invoices, bills and reports | Workspace communication, messaging and calls | Financial transactions and external partner flows |
| Backend modules | Accounting, station/shift, product/stock, subscription, reporting, auth and shared services | Workspace/member, conversation/message/receipt, channel, call, socket, file and notification | Transaction/wallet, partner, webhook, identity, provider and shared services |
| Frontend/mobile modules | Angular ERP pages; Flutter operational screens/controllers | Angular communication/call interface; Flutter workspace/chat/call screens and controllers | No corresponding frontend/mobile source was supplied for this candidate |
| Data relationships | Moves to move lines/payments/reconciliation; stations to shifts/nozzles/stock | Workspaces to members/channels/conversations; conversations to messages/receipts; calls to participants | Transactions to status, partner, wallet and account records; exact cardinality needs owner review |
| Auth and authorization | Auth helpers, user roles and scoped report/payment handlers | Session and workspace/channel/member checks in HTTP and socket paths | Partner/user auth and transaction access paths; full policy unverified |
| API and errors | FastAPI request schemas, handlers, explicit error responses and database procedures | FastAPI HTTP plus Socket.IO events; explicit validation/error handling | FastAPI transaction/partner handlers, validation and provider failure branches |
| Background and real-time | Scheduled invoice/transfer jobs; no central real-time capability established in this review | Socket connection, presence, fanout and call signaling; notification work | Scheduled jobs and webhooks; no browser real-time capability established |
| Accounting/financial | Journal, reconciliation, ledger, statements and stock valuation paths | No accounting workflow found in bounded review | Pay-in/payout, transfer status and validation paths; no general ledger claim made |
| Integrations | Email, PDF and external service helpers; exact production use unverified | Push/file/media related services; provider operation unverified | Payment, identity and partner service adapters; counterparties withheld |
| Tests and deployment | Backend integration/unit tests and selected Angular tests; local run/deployment not verified | Backend socket/API, Angular and Flutter tests; local run/deployment not verified | Transfer/ledger/validation tests; local run/deployment not verified |
| Engineering complexity | Operational-to-ledger consistency and corrections | Permission-aware persisted real-time state and client lifecycle | External-event transaction state and duplicate/retry handling |

This table is an inventory of visible code organization. It does not certify every access rule, data cardinality, provider integration or deployment configuration. Production topology, environments and operational controls remain unverified.

## Publication rule

Use this inventory only to draft owner-reviewed narratives. Do not copy implementation details into the UI or AI retrieval corpus until the owner confirms the claim, contribution, confidentiality boundary and right to publish.

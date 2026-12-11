# Phase 06 implementation report — accounting engine simulator

Date: 2026-12-11 (Asia/Calcutta)

## Delivered

A standalone, synthetic INR accounting demonstration is available at `/lab/accounting`. The backend defines a five-account chart of accounts and uses Python `Decimal` for all monetary calculations. Customer invoices and vendor bills start as drafts. Confirmation posts balanced receivable/revenue or expense/payable entries. Customer receipts and vendor payments can allocate to one or more confirmed documents; multiple payments can settle a partial balance. The server derives outstanding balances, payment status, receivables, payables, journal entries, trial balance and simplified profit and loss.

The frontend provides document creation and confirmation, multi-document payment allocation, partial-payment and reconciliation scenarios, reset, journal and report tables, accounting explanations, and a last-request/response trace. The Fuel Station ERP page links to this separately labeled synthetic demo. The UI and API state explicitly that it is educational and not certified accounting software.

## Invariants and safety

- Amount inputs are positive two-decimal INR strings and never converted through binary floating point. Per document or payment, the limit is ₹1,000,000.00.
- Only drafts can be confirmed. Payments require confirmed documents of the correct kind. Duplicate allocations, over-allocation and unbalanced journal lines are rejected before ledger mutation.
- Payments and documents are capped at 40 each per session, with at most 20 allocations per payment. Requests are capped at 4 KiB.
- Each visitor gets a random, opaque HttpOnly, SameSite=Lax cookie (Secure in production). Only its hash keys the process-local ledger. A session expires 30 minutes after creation. There are at most 200 active sessions per process, 90 requests per session per minute, 10 session creations per source IP per minute, and 60 session creations globally per process per minute. Mutations reject mismatched browser Origins.
- Counterparties are fixed invented labels. No professional system, customer data, production code, private API or external write action is used. The API trace excludes the session cookie.

## Modified files

- Backend: `backend/app/services/accounting.py`, `app/api/accounting.py`, `app/core/body_limit.py`, `app/main.py`, `tests/test_accounting.py`.
- Frontend: `frontend/src/app/features/accounting/accounting-api.service.ts`, `accounting.page.ts`, `accounting.page.scss`, `frontend/src/app/app.routes.ts`, `frontend/src/app/features/lab/lab.page.ts`, `frontend/src/app/content/case-studies.ts`, `frontend/src/app/features/case-studies/case-study-detail.page.ts`, `frontend/e2e/accounting.spec.ts`, `frontend/e2e/case-studies.spec.ts`.
- Documentation: `docs/PORTFOLIO_BLUEPRINT.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `CONTENT_SOURCE.md`, `SECURITY.md`, `IMPLEMENTATION_STATUS.md`, this report.

Earlier uncommitted Phase 5 files were preserved. Existing Phase 4 browser screenshots overwritten by the full browser suite were restored.

## Dependency evidence

No project dependency or lockfile was changed. The existing backend version ranges were installed in a temporary test virtual environment because `uv` was unavailable here: Python 3.14.4, FastAPI 0.163.2, Pydantic 2.14.4, Starlette 1.10.0, pytest 9.2.0, Ruff 0.17.7 and HTTPX 0.29.0. [FastAPI release notes](https://fastapi.tiangolo.com/release-notes/) document current Python support through 3.15 and a Pydantic 2.14.x locked version. [pytest's compatibility policy](https://docs.pytest.org/en/stable/backwards-compatibility.html) lists pytest 9 for maintained Python versions, and its [9.0 changelog](https://docs.pytest.org/en/9.0.x/changelog.html) explicitly adds Python 3.14 support. [Ruff's settings documentation](https://docs.astral.sh/ruff/settings/) includes Python 3.14 targets. The temporary environment successfully imported and exercised the installed packages. This does not replace a locked-environment production build.

## Verification

| Check | Result |
| --- | --- |
| Backend Ruff lint and changed-file format | Passed |
| Backend compilation | Passed |
| Backend pytest | 14 passed; 1 existing PostgreSQL integration test skipped without a configured database; 2 dependency deprecation warnings |
| Frontend lint and typecheck | Passed |
| Frontend production build | Passed |
| Frontend unit tests | 5 passed |
| Playwright Chromium | 21 passed, including live accounting API flow, mobile overflow and existing routes |
| `git diff --check` | Passed |

The repository-wide Ruff format check finds an **existing** formatting difference in `backend/tests/test_health.py`; changed backend files pass format checks. Docker/Compose execution and a production deployment were not run.

## Residual limitations

The session store and rate counters are process-local. A multi-worker or multi-replica deployment needs a shared expiring store and shared rate limiting. A restart clears sessions. The simplified demonstration omits tax, inventory valuation, reversals, dates, bank clearing and statutory reporting. Production proxy behavior, TLS and cookie delivery remain unverified until deployment testing. No commit, push, deployment or publication was performed.

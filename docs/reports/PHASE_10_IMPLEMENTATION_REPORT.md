# Phase 10 implementation report — AI agent tool-calling playground

Date: 2026-12-11 (Asia/Calcutta)

## Delivered

`/lab/agent` provides two clearly separated paths. **Manual tool inspection** lets any visitor run one allowlisted tool directly and view its validated schema, sanitized arguments, status, structured result, execution duration and server-assembled summary. **Live structured tool calling** becomes available only when the existing HTTPS provider settings are configured; the provider selects functions from the same fixed registry, and the server executes validated calls. Manual calls are never presented as AI-selected.

The eight tools are `get_professional_profile`, `search_projects`, `get_project_details`, `get_technical_skills`, `search_knowledge_base`, `calculate_invoice_totals`, `simulate_accounting_entries` and `get_public_github_summary`. Each has a strict Pydantic input schema and a validated structured result envelope. Profile and skills use owner-supplied facts. Project tools return generic draft labels and evidence status; detailed professional project content is withheld. Knowledge search reads the Phase 9 curated public corpus. Accounting calculations use fresh synthetic INR `Decimal` values, including a balanced double-entry example, and do not post to a ledger. The GitHub tool returns unavailable because no owner-approved URL exists; it makes no network request.

`ToolCallingProvider` is the provider-independent selection interface. The configured adapter uses the existing HTTPS Chat Completions JSON transport and function-call objects with IDs, names and JSON arguments. It requires a tool choice on the first selection round, then permits the provider to stop or select another tool. The engine checks each call against the registry, validates inputs and outputs, blocks repeated calls, caps four calls across three rounds, and builds the final summary only from completed validated tool outputs. It does not expose provider freeform text, hidden prompts or private reasoning. The UI displays only the observable execution trace.

## Safety and access limits

- The registry contains no shell, filesystem, SQL, arbitrary HTTP, external write, account mutation or unrestricted tool. The public endpoint cannot add tool definitions or choose a provider host. Unknown tools are rejected; extra or invalid arguments produce a safe trace status.
- User requests seeking confidential information or hidden instructions are declined before provider use. Provider-selected tool arguments are never trusted merely because they came from a model. Only validated fields appear in trace output.
- POST bodies are capped at 4 KiB. Requests are limited to eight per source IP and 50 globally per minute per process. Live runs allow two concurrent executions, a 0.2-second queue wait, a 16-second API wait, six-second provider HTTP timeouts and a 350-token selection budget per provider request. The 17-second browser timeout has a useful failure state.
- The final answer is an extractive server summary of validated results, so a provider cannot insert an unsupported achievement or private chain-of-thought into it. Tool outputs include source paths or an explicit unavailable status.

## Modified files

- Backend: `backend/app/agent/{__init__,tools,engine}.py`, `backend/app/api/agent.py`, `backend/app/main.py`, `backend/app/core/body_limit.py`, `backend/tests/test_agent.py`.
- Frontend: `frontend/src/app/features/agent/agent.page.ts`, `.scss`, `frontend/src/app/app.routes.ts`, `frontend/src/app/features/lab/lab.page.ts`, `frontend/e2e/agent.spec.ts`.
- Documentation: `docs/PORTFOLIO_BLUEPRINT.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `CONTENT_SOURCE.md`, `SECURITY.md`, `IMPLEMENTATION_STATUS.md`, this report and `docs/reports/screenshots/phase-10-agent-desktop.png`.

No dependency, lockfile or provider credential was added. The implementation uses the existing FastAPI, Pydantic, Angular and HTTPS JSON adapter. The official [function-calling guide](https://developers.openai.com/api/docs/guides/function-calling) describes the structured `tool_calls` ID, name, JSON arguments and tool-result loop used by the compatible adapter. The registry remains provider-independent; a different provider can implement the selection protocol.

## Verification

| Check | Result |
| --- | --- |
| Backend Ruff lint, changed-file format and Python compile | Passed |
| Backend pytest | 39 passed; 1 existing database integration test skipped; 3 dependency/test-client deprecation warnings |
| Frontend typecheck, lint, production build | Passed |
| Frontend unit tests | 5 passed |
| Playwright Chromium | 32 passed, including three agent tests for real manual tool execution, synthetic totals, invalid arguments, unavailable provider and mobile width |
| Visual review | Desktop agent capture inspected; trace and summary rendered in separate responsive panels |
| `git diff --check` | Passed |

The first full Playwright run lost its local backend process during execution and five backend-dependent tests failed with connection errors. After restarting the API, the full 32-test suite passed. Earlier Phase 4 screenshot artifacts generated by the suite were restored to their prior state.

## Residual limitations

No provider key or compatible model was configured in this workspace. Provider-selected calls were verified with deterministic structured-response tests, but actual hosted provider interoperability and live AI selection remain unverified. The manual path is fully usable without a provider and is explicitly labeled. Project details, resume information and a public GitHub summary remain approval-gated. Rate limits and concurrency are process-local; production use across workers needs shared limits, provider egress controls and load testing. The final response deliberately favors short deterministic summaries over freeform model prose. No commit, push, deployment or publication was performed.

# Phase 11 implementation report — professional integrations

Date: 2026-12-11 (Asia/Calcutta)

## Delivered

The owner supplied exact GitHub and LinkedIn profile URLs. The homepage, navigation, footer and `/connect` route link to them. `/github` presents current public repository names, descriptions, languages, update dates and links from the fixed GitHub public-user repository API. The first three by API update time are explicitly labeled an **automatic recent selection**, rather than an owner endorsement. The API rejects private, foreign-owner and unexpected repository links before returning data. The GitHub tool in the Phase 10 lab reads this same sanitized cache. LinkedIn uses a direct owner-supplied link; the site does not scrape it.

The server caches GitHub responses for 15 minutes, uses ETags for conditional refresh, can show cached data for up to 24 hours during an outage, observes rate-limit reset responses, allows only a fixed API target and rejects redirects. Requests have a four-second timeout and a 512 KiB response cap. The UI shows fresh, cached or unavailable states and always offers the verified profile link. No private repository, contribution statistic or inferred professional claim is shown.

`/connect` adds a recruiter path, the approved public profile links, privacy copy and a validated contact form. The backend provides a server-configured TLS SMTP adapter through a small delivery-provider interface. It accepts only bounded, validated fields, a same-site browser origin and a non-spam submission. Limits are three submissions per source IP and 30 total per ten minutes per process, a four-KiB body cap and two concurrent deliveries. SMTP credentials stay server-side. A positive result is returned only after the SMTP provider accepts the message. The frontend reports rejection, timeout and unavailable states and disables sending when delivery is unconfigured. Form content is not stored by the portfolio application.

Resume viewing and download controls are ready for a versioned approved PDF, but remain disabled in practice because the file and version label have not yet arrived. The owner said they will supply both. No resume file, personal email address or contact recipient was invented or published. No SMTP settings were supplied, so actual mail delivery is unavailable and the LinkedIn link remains the contact route.

## Modified files

- Backend: `backend/app/services/{github_public,contact_delivery}.py`, `backend/app/api/{integrations,contact}.py`, `backend/app/agent/{tools,engine}.py`, `backend/app/core/{config,body_limit}.py`, `backend/app/main.py`, `backend/tests/{test_integrations,test_contact,test_agent}.py`.
- Frontend: `frontend/src/app/features/{github,connect}/`, `frontend/src/app/content/{professional-links,portfolio-content}.ts`, `frontend/src/app/features/home/home.page.ts`, `frontend/src/app/shared/layout/{site-header.component.ts,site-header.component.scss,site-footer.component.ts}`, `frontend/src/app/app.routes.ts`, `frontend/e2e/{professional-integrations,agent}.spec.ts`.
- Configuration: `.env.example`, `infra/compose.prod.yaml`.
- Documentation: `docs/{PORTFOLIO_BLUEPRINT,CONTENT_SOURCE,ARCHITECTURE,DESIGN_SYSTEM,SECURITY,IMPLEMENTATION_STATUS}.md`, this report and two Phase 11 portfolio screenshots.

The working tree already contained uncommitted Phase 7–10 work when Phase 11 began. This report lists Phase 11 changes; those prior changes were preserved.

## Dependency and external API choices

No dependency or lockfile changed. The existing FastAPI/Pydantic, Angular and Python standard-library packages handle the implementation. GitHub's official [public user repository endpoint](https://docs.github.com/en/rest/repos/repos?apiVersion=2022-11-28#list-repositories-for-a-user) allows unauthenticated public reads with up to 100 items per page. Its [rate-limit documentation](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api?apiVersion=2022-11-28) documents the unauthenticated limit and response headers; the cache uses those headers and a cooldown. The exact owner-supplied GitHub profile was checked and the fixed public endpoint returned four public repositories during local verification. Live repository contents are not hard-coded.

## Verification

| Check | Result |
| --- | --- |
| Backend Ruff lint, changed-file format and Python compile | Passed; repository-wide format check still flags unchanged `backend/tests/test_health.py` |
| Backend pytest | 45 passed, 1 existing PostgreSQL integration test skipped; 3 existing dependency/test-client warnings |
| Frontend lint, typecheck, production build | Passed |
| Frontend unit tests | 5 passed |
| Targeted Chromium browser checks | 5 passed for GitHub, contact and mobile viewing |
| Full Chromium browser checks | 37 passed after a clean API-process restart |
| Visual review | Desktop GitHub and contact screenshots inspected; a GitHub button text contrast issue was corrected and recaptured |
| `git diff --check` | Passed |
| Actual SMTP acceptance and resume PDF | Unverified; provider credentials, recipient and approved PDF were not supplied |

The backend tests cover public-only filtering, ETag/fresh/stale/rate-limit handling, endpoint output, invalid contact input, spam, limits, provider rejection and provider acceptance using a mocked SMTP adapter. Browser checks cover repository and unavailable states, approved links, delivery acceptance and failure states, and mobile width. The first full browser run found a historical Phase 10 test still asserting the pre-approval GitHub response; its expectation now accepts either the public summary or a genuine upstream-unavailable state. A second run inherited the agent demo's process-local rate-limit state from the first run; restarting the local API made the full run independent and all 37 checks passed.

## Residual limitations

Resume controls cannot be activated until the owner-provided versioned PDF is reviewed and added. The contact form cannot send until an approved recipient and SMTP provider credentials are configured; a mocked acceptance is not a live delivery claim. GitHub metadata depends on a third-party API and may be stale or unavailable, which the UI labels. Cache and contact limits are process-local; a multiple-worker deployment needs shared limits/cache if the same aggregate budget is required. Docker runtime and production deployment remain unverified. No commit, push, deployment or publication was performed.

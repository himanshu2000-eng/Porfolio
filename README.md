# Himanshu Gondaliya — engineering portfolio

The optional live assistant uses backend-only OpenRouter generation and Gemini API embeddings with the approved pgvector knowledge index. See [native execution](NATIVE_EXECUTION_GUIDE.md). Without configuration, the portfolio remains available and the assistant reports an unavailable state.

Angular and FastAPI portfolio for Himanshu Gondaliya, a Python Backend & Product Engineer. The public pages are statically prerendered; interactive accounting, WebSocket, API and AI demonstrations run through isolated portfolio APIs. Professional case study narratives, actual project architecture and screenshots remain evidence-gated. Resume and contact delivery remain unavailable until approved inputs are supplied.

## Requirements

- Node.js 26 and npm 11 for the Angular 22 frontend.
- Python 3.13 and [uv](https://docs.astral.sh/uv/) for the FastAPI backend.
- A native or remotely hosted PostgreSQL server with pgvector. Docker is optional.

The original selected versions are recorded in [the Phase 1 report](docs/reports/PHASE_01_IMPLEMENTATION_REPORT.md); the [final audit](docs/reports/FINAL_PRODUCTION_READINESS_AUDIT.md) records current verification and remaining release gates. Dependencies are locked in `frontend/package-lock.json` and `backend/uv.lock`.

## Local development: separate processes

Run from the repository root. In PowerShell:

```powershell
.\setup.ps1
.\start.ps1
.\status.ps1
.\stop.ps1
```

Configure `.env` and a reachable PostgreSQL server before starting. Run `backend/.venv/Scripts/python.exe -m alembic upgrade head` from `backend/` against that server. After changing the embedding provider, an operator must run `python -m app.rag.ingest` once to replace the incompatible index, within API quota. The AI route remains unavailable without both cloud credentials. See [native execution](NATIVE_EXECUTION_GUIDE.md).

In a second terminal:

```powershell
Set-Location backend
uv sync --locked
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

In a third terminal:

```powershell
Set-Location frontend
npm ci
npm start
```

Open `http://localhost:4200`. The Angular development proxy sends `/api` requests to `http://localhost:8000`. The PostgreSQL container listens on local port `5433` to avoid the usual `5432` conflict. Check `http://localhost:8000/api/v1/health` for liveness and `http://localhost:8000/api/v1/ready` for database readiness. `/ready` returns 503 until the database is reachable.

To stop the database after development:

```powershell
docker compose --env-file .env -f infra/compose.yaml down
```

## Local development: full Compose stack

After copying `.env.example` to `.env`:

```powershell
docker compose --env-file .env -f infra/compose.yaml up --build
```

The frontend, API, and database use ports `4200`, `8000`, and `5433` respectively. Run the baseline migration in another terminal:

```powershell
docker compose --env-file .env -f infra/compose.yaml exec api alembic upgrade head
```

## Checks

```powershell
Set-Location frontend
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
```

For Playwright on Windows, start `npm start -- --host 127.0.0.1` in another terminal, then run `npm run e2e` in `frontend/`. On Linux CI, Playwright starts and stops the Angular server itself.

```powershell
Set-Location backend
uv sync --locked
uv run ruff check .
uv run python -m compileall -q app migrations
uv run pytest -q
```

The real database integration test runs when `INTEGRATION_DATABASE=1` and `DATABASE_URL` points to a running PostgreSQL database. CI runs the migration and this test with an isolated service database.

## Production configuration

`infra/compose.prod.yaml` is a production build configuration, not a verified deployment. Provide private database credentials, an HTTPS `CORS_ORIGINS` entry and an approved `PUBLIC_SITE_URL` before building for a public domain. The frontend Nginx container binds to `127.0.0.1:8080` by default for an external TLS reverse proxy. Follow the [production runbook](docs/PRODUCTION_RUNBOOK.md) for migration, backup, monitoring and rollback. The [final audit](docs/reports/FINAL_PRODUCTION_READINESS_AUDIT.md) lists release blockers and test evidence.

## Repository map

| Path | Purpose |
| --- | --- |
| `frontend/` | Angular standalone application, lazy route, typed API client, styles, tests |
| `backend/` | FastAPI application, configuration, API, persistence, migrations, tests |
| `infra/` | Development and production Compose files and Nginx config |
| `.github/workflows/` | CI checks |
| `docs/` | Blueprint, architecture, design, provenance, security, status, reports |

Read [AGENTS.md](AGENTS.md) before changing the repository. See [implementation status](docs/IMPLEMENTATION_STATUS.md) for verified progress and [content source](docs/CONTENT_SOURCE.md) for publication gates. Do not add unapproved professional claims, assets, or profile links.
# OpenRouter assistant activation

Set `LLM_PROVIDER=openrouter`, `OPENROUTER_API_KEY` and an exact verified
`OPENROUTER_MODEL` in the backend environment. See
[OpenRouter migration report](docs/reports/OPENROUTER_DEEPSEEK_IMPLEMENTATION_REPORT.md)
for the migration, limitations and verification commands.

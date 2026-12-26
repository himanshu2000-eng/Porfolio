# Native execution

Use PowerShell from the repository root. A PostgreSQL server with pgvector must already be reachable at `DATABASE_URL`; it can be native or remote. Copy `.env.example` to `.env`, set a real database URL, and set backend-only `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `GEMINI_API_KEY`, and `GEMINI_EMBEDDING_MODEL` for live AI. Do not commit `.env`.

```powershell
.\setup.ps1
Set-Location backend
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.rag.ingest --validate-only
# With approved cloud embedding quota, run once after the provider migration:
.\.venv\Scripts\python.exe -m app.rag.ingest
Set-Location ..
.\start.ps1
.\status.ps1
.\stop.ps1
```

The scripts store managed process IDs and logs in ignored `.cache/` on the project drive. Manual execution remains available with `backend/.venv/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000` from `backend/` and `npm.cmd start` from `frontend/`. Docker Compose remains an optional deployment path. Old FastEmbed vectors cannot serve cloud queries until operator-controlled reindexing completes.

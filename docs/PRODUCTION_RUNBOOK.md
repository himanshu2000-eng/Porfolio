# Production deployment and recovery runbook

This is a preparation guide. No public deployment has been performed or verified. Use one API worker and one frontend proxy until the process-local accounting, WebSocket, contact and AI limits are moved to shared storage.

## Release gates

1. Obtain an approved public HTTPS domain and set `PUBLIC_SITE_URL` to that origin. Rebuild the frontend; verify canonical URLs, `sitemap.xml`, `robots.txt` and route metadata in the served HTML.
2. Obtain explicit publication approval for professional case study names and any narrative/assets. Draft case study routes currently emit `noindex,follow` and are excluded from the sitemap. Do not remove that gate without evidence in `docs/CONTENT_SOURCE.md`.
3. Add an owner-approved resume PDF and version label only after checking personal information and usage rights. Until then, view/download stay unavailable.
4. Supply an approved contact recipient and TLS SMTP settings if contact delivery is desired. Otherwise the form remains unavailable and LinkedIn is the contact path. Verify real provider acceptance and rejection using a non-sensitive test message before enabling the form.
5. Decide whether AI remains in labeled offline/manual mode. If live AI is enabled, configure a provider-approved HTTPS endpoint and 256-dimensional embedding model, run ingestion, verify grounding and provider limits, and review the provider privacy terms.
6. Obtain a Docker-capable release environment, build both images, run migration and browser smoke checks through the actual TLS proxy. Local container builds and TLS behavior remain unverified in this workspace.

## Configuration and deployment

Copy `.env.example` to a private production environment file outside the repository. Supply unique `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, a matching `DATABASE_URL` using the `db` hostname, `CORS_ORIGINS=https://<approved-domain>` and `PUBLIC_SITE_URL=https://<approved-domain>`. Set `APP_ENV=production` through Compose. Do not commit the environment file. Set optional AI and contact settings only as complete groups; credentials stay on the server. Keep the Compose frontend port bound to `127.0.0.1`. Before starting the frontend, determine the source IP that the inner Nginx container sees for connections from the host TLS proxy, and set `TRUSTED_PROXY_IP` to that exact address. Docker port forwarding often presents the bridge gateway address rather than loopback; verify it in this deployment instead of guessing a network range.

On a host with Docker Compose and sufficient backup space:

```sh
docker compose --env-file /secure/path/portfolio.env -f infra/compose.prod.yaml config --quiet
docker compose --env-file /secure/path/portfolio.env -f infra/compose.prod.yaml build
docker compose --env-file /secure/path/portfolio.env -f infra/compose.prod.yaml up -d db
docker compose --env-file /secure/path/portfolio.env -f infra/compose.prod.yaml run --rm api alembic upgrade head
docker compose --env-file /secure/path/portfolio.env -f infra/compose.prod.yaml up -d api frontend
docker compose --env-file /secure/path/portfolio.env -f infra/compose.prod.yaml ps
```

Run the migration before accepting visitor traffic. The API readiness endpoint checks database connectivity, not migration level or AI provider health. Check the Alembic revision separately. Do not use `docker compose down -v` during ordinary operations; it deletes the database volume.

Terminate public HTTPS at a separately configured reverse proxy. Forward only to `127.0.0.1:${PORT:-8080}`. The outer proxy must pass the approved `Host`, `X-Real-IP` set from its actual client connection, `X-Forwarded-Proto https`, and WebSocket `Upgrade`/`Connection` headers. It must reject unknown hosts, redirect HTTP to HTTPS, serve a valid certificate and apply HSTS only after HTTPS is verified. The inner Nginx trusts `X-Real-IP` only from the configured `TRUSTED_PROXY_IP` and overwrites `X-Forwarded-For` before passing a request to the internal API. The official Nginx image expands this variable from its config template at startup. Do not expose the API container port or Docker network publicly. Verify that two distinct external clients produce distinct trusted source IPs in API rate-limit behavior, then test contact same-origin checks and WebSocket handshakes through the final proxy chain.

## Health, logging and monitoring

- `GET /api/v1/health`: process liveness. `GET /api/v1/ready`: PostgreSQL connectivity. Compose health checks use readiness for API startup ordering.
- FastAPI emits structured JSON request logs with method, path, status and request ID. It does not log contact message bodies or provider keys. Treat logs as potentially personal metadata and set a bounded retention period in the host log collector.
- Monitor proxy 4xx/5xx rates, readiness failures, API restart count, WebSocket disconnects, GitHub stale/unavailable state, contact 502/503/504 responses, AI provider failures, database connections and storage, TLS certificate expiry and backup freshness. Alert on sustained 5xx/readiness failures and failed backups.
- Measure p75 LCP, INP and CLS from real users after launch. Local lab Lighthouse is diagnostic and does not replace field data. Set a privacy-conscious telemetry retention policy before adding browser analytics.

## Backup, restore and rollback

Before migrations, take a verified PostgreSQL backup to an access-controlled location outside the Compose volume. Example, with an approved secure output path:

```sh
docker compose --env-file /secure/path/portfolio.env -f infra/compose.prod.yaml exec -T db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc > /secure/backups/portfolio-before-release.dump
```

The shell variables above must be loaded privately in the operator shell; never paste production passwords into command history. Encrypt backups at rest, restrict access, retain a documented schedule, and periodically restore a copy into an isolated database to prove recovery. For restore, stop the API, create a fresh database or volume, restore with `pg_restore` using matching credentials, run `alembic current`, then start the API and smoke test. Never restore over a live writable database.

For an application-only regression, retain the previous tested image digests, switch Compose image references back to those digests, restart API/frontend, and verify health plus the core demo flows. For a schema regression, prefer a forward fix; use an Alembic downgrade only if the specific migration has a tested reversible path. Otherwise restore the pre-migration database backup into an isolated volume and deploy the matching previous images. Record the incident timeline and data-loss window.

## Smoke checks after deployment

Check HTML for `/`, `/lab`, `/github` and `/connect` with JavaScript disabled; verify route titles, canonical origin, Open Graph tags and structured profile data. Check `/work` emits `noindex`. Confirm `sitemap.xml` excludes gated drafts. Run API health/readiness, one isolated accounting flow, two-client WebSocket delivery and reconnect, playground validation, offline AI states, GitHub unavailable fallback, contact provider acceptance/failure if configured, and resume view/download if approved. Verify desktop, tablet, mobile, keyboard and reduced-motion behavior. Check CSP/security headers and static cache behavior from the public HTTPS endpoint. Do not declare release readiness until these checks pass on the actual deployment.

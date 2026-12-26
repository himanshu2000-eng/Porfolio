"""FastAPI application assembly."""

import logging
from collections.abc import Awaitable, Callable
from urllib.parse import urlsplit
from uuid import uuid4

from fastapi import FastAPI, Request, routing
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.openapi.utils import get_openapi
from fastapi.routing import APIRoute
from starlette.responses import Response

from app.api.accounting import router as accounting_router
from app.api.agent import router as agent_router
from app.api.ai_live import router as ai_router
from app.api.assistant import router as assistant_router
from app.api.contact import router as contact_router
from app.api.health import router as health_router
from app.api.integrations import router as integrations_router
from app.api.playground import router as playground_router
from app.api.realtime import router as realtime_router
from app.core.body_limit import DemoBodyLimit
from app.core.config import get_settings
from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging

settings = get_settings()
configure_logging(settings.log_level)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Engineering Portfolio API",
    version="0.1.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.add_middleware(DemoBodyLimit)
if settings.app_env == "production":
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=[
            "127.0.0.1",
            "localhost",
            *(urlsplit(origin).hostname or "" for origin in settings.cors_origins),
        ],
        www_redirect=False,
    )
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Request-ID"],
)


@app.middleware("http")
async def request_logging(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    request.state.request_id = uuid4().hex
    response = await call_next(request)
    response.headers["X-Request-ID"] = request.state.request_id
    logger.info(
        "Request completed",
        extra={
            "request_id": request.state.request_id,
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
        },
    )
    return response


register_exception_handlers(app)
app.include_router(health_router, prefix="/api/v1")
app.include_router(accounting_router, prefix="/api/v1")
app.include_router(realtime_router, prefix="/api/v1")
app.include_router(playground_router, prefix="/api/v1")
app.include_router(assistant_router, prefix="/api/v1")
app.include_router(ai_router, prefix="/api/v1")
app.include_router(agent_router, prefix="/api/v1")
app.include_router(integrations_router, prefix="/api/v1")
app.include_router(contact_router, prefix="/api/v1")

PUBLIC_SCHEMA_PATHS = {
    "/api/v1/health",
    "/api/v1/playground/items",
    "/api/v1/playground/validate",
    "/api/v1/playground/error",
    "/api/v1/accounting/session",
    "/api/v1/accounting/state",
    "/api/v1/accounting/documents",
    "/api/v1/accounting/documents/{document_id}/confirm",
    "/api/v1/accounting/payments",
}


@app.get("/api/v1/playground/openapi.json", include_in_schema=False)
def playground_openapi(request: Request) -> dict[str, object]:
    from app.api.playground import rate_limit

    rate_limit(request)
    routes = [
        context
        for context in routing.iter_route_contexts(app.routes)
        if isinstance(context.route, APIRoute) and context.path in PUBLIC_SCHEMA_PATHS
    ]
    return get_openapi(
        title="Portfolio demonstration API",
        version="1.0.0",
        description="Public, synthetic, allowlisted portfolio endpoints only.",
        routes=routes,
    )

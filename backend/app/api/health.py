"""Liveness and database readiness endpoints."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import Engine
from sqlalchemy.exc import SQLAlchemyError

from app.persistence.database import check_database, get_engine
from app.schemas.status import StatusResponse

router = APIRouter(tags=["health"])
logger = logging.getLogger(__name__)


@router.get("/health", response_model=StatusResponse)
async def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/ready", response_model=StatusResponse)
def ready(engine: Annotated[Engine, Depends(get_engine)]) -> dict[str, str]:
    try:
        check_database(engine)
    except (SQLAlchemyError, OSError, TimeoutError) as exc:
        logger.warning("Database readiness probe failed: %s", type(exc).__name__)
        raise HTTPException(status_code=503, detail="Database unavailable") from exc
    return {"status": "ready"}

"""Bounded, cookie-isolated synthetic accounting API."""

import hashlib
import secrets
import threading
import time
from collections import deque
from collections.abc import Callable
from decimal import Decimal
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field, StringConstraints

from app.core.config import get_settings
from app.services.accounting import AccountingError, Allocation, Ledger, sample_ledger

router = APIRouter(prefix="/accounting", tags=["accounting"])
COOKIE = "portfolio_accounting_session"
TTL_SECONDS = 1800
MAX_SESSIONS = 200
MAX_REQUESTS_PER_MINUTE = 90
MAX_CREATIONS_PER_IP_MINUTE = 10
MAX_CREATIONS_GLOBAL_MINUTE = 60
AmountString = Annotated[
    str, StringConstraints(pattern=r"^(?:0|[1-9][0-9]{0,6})\.[0-9]{2}$", max_length=10)
]
Counterparty = Literal["Demo Customer A", "Demo Customer B", "Sample Vendor A", "Sample Vendor B"]
Kind = Literal["invoice", "bill"]


class DocumentInput(BaseModel):
    kind: Kind
    counterparty: Counterparty
    amount: AmountString


class AllocationInput(BaseModel):
    document_id: int = Field(ge=1, le=40)
    amount: AmountString


class PaymentInput(BaseModel):
    kind: Kind
    allocations: list[AllocationInput] = Field(min_length=1, max_length=20)


class Session:
    def __init__(self) -> None:
        self.ledger = Ledger()
        self.expires = time.monotonic() + TTL_SECONDS
        self.requests: deque[float] = deque()
        self.lock = threading.RLock()


class SessionStore:
    def __init__(self) -> None:
        self.sessions: dict[str, Session] = {}
        self.creations: dict[str, deque[float]] = {}
        self.global_creations: deque[float] = deque()
        self.lock = threading.RLock()

    @staticmethod
    def digest(token: str) -> str:
        return hashlib.sha256(token.encode()).hexdigest()

    def get(self, token: str | None) -> Session:
        if not token or len(token) > 128:
            raise HTTPException(401, "Start a demonstration session")
        now = time.monotonic()
        with self.lock:
            session = self.sessions.get(self.digest(token))
            if session is None or session.expires < now:
                raise HTTPException(401, "Session expired; start again")
            with session.lock:
                while session.requests and session.requests[0] <= now - 60:
                    session.requests.popleft()
                if len(session.requests) >= MAX_REQUESTS_PER_MINUTE:
                    raise HTTPException(429, "Session request limit reached; wait a minute")
                session.requests.append(now)
            return session

    def create(self, ip: str) -> tuple[str, Session]:
        now = time.monotonic()
        with self.lock:
            for key, session in list(self.sessions.items()):
                if session.expires < now:
                    del self.sessions[key]
            for key, attempts_for_ip in list(self.creations.items()):
                if not attempts_for_ip or attempts_for_ip[-1] <= now - 60:
                    del self.creations[key]
            while self.global_creations and self.global_creations[0] <= now - 60:
                self.global_creations.popleft()
            if len(self.global_creations) >= MAX_CREATIONS_GLOBAL_MINUTE:
                raise HTTPException(429, "Session creation is busy; wait a minute")
            attempts = self.creations.setdefault(ip, deque())
            while attempts and attempts[0] <= now - 60:
                attempts.popleft()
            if len(attempts) >= MAX_CREATIONS_PER_IP_MINUTE:
                raise HTTPException(429, "Session creation limit reached; wait a minute")
            if len(self.sessions) >= MAX_SESSIONS:
                raise HTTPException(503, "Demonstration is busy; try again later")
            attempts.append(now)
            self.global_creations.append(now)
            token = secrets.token_urlsafe(32)
            session = Session()
            self.sessions[self.digest(token)] = session
            return token, session


store = SessionStore()


def same_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin:
        scheme = "https" if get_settings().app_env == "production" else request.url.scheme
        expected = f"{scheme}://{request.headers.get('host', '')}"
        if origin != expected:
            raise HTTPException(403, "Cross-origin changes are not allowed")


def session_for(request: Request) -> Session:
    return store.get(request.cookies.get(COOKIE))


SessionDep = Annotated[Session, Depends(session_for)]


def apply(session: Session, operation: Callable[[Ledger], object]) -> dict[str, object]:
    with session.lock:
        try:
            operation(session.ledger)
            return session.ledger.snapshot()
        except AccountingError as exc:
            raise HTTPException(400, str(exc)) from exc


@router.post("/session")
def start_session(request: Request, response: Response) -> dict[str, object]:
    same_origin(request)
    if request.cookies.get(COOKIE):
        try:
            return store.get(request.cookies.get(COOKIE)).ledger.snapshot()
        except HTTPException as exc:
            if exc.status_code != 401:
                raise
    token, session = store.create(request.client.host if request.client else "unknown")
    response.set_cookie(
        COOKIE,
        token,
        httponly=True,
        secure=get_settings().app_env == "production",
        samesite="lax",
        max_age=TTL_SECONDS,
        path="/api/v1/accounting",
    )
    return session.ledger.snapshot()


@router.get("/state")
def state(session: SessionDep) -> dict[str, object]:
    with session.lock:
        return session.ledger.snapshot()


@router.post("/reset")
def reset(request: Request, session: SessionDep) -> dict[str, object]:
    same_origin(request)
    with session.lock:
        session.ledger = Ledger()
        return session.ledger.snapshot()


@router.post("/scenarios/{name}")
def load_scenario(
    request: Request,
    name: Literal["partial", "reconciliation"],
    session: SessionDep,
) -> dict[str, object]:
    same_origin(request)
    with session.lock:
        session.ledger = sample_ledger(name)
        return session.ledger.snapshot()


@router.post("/documents")
def create_document(
    request: Request, data: DocumentInput, session: SessionDep
) -> dict[str, object]:
    same_origin(request)
    return apply(
        session,
        lambda ledger: ledger.create_document(data.kind, data.counterparty, Decimal(data.amount)),
    )


@router.post("/documents/{document_id}/confirm")
def confirm_document(request: Request, document_id: int, session: SessionDep) -> dict[str, object]:
    same_origin(request)
    return apply(session, lambda ledger: ledger.confirm(document_id))


@router.post("/payments")
def register_payment(
    request: Request, data: PaymentInput, session: SessionDep
) -> dict[str, object]:
    same_origin(request)
    allocations = tuple(
        Allocation(item.document_id, Decimal(item.amount)) for item in data.allocations
    )
    return apply(session, lambda ledger: ledger.register_payment(data.kind, allocations))

"""Privacy-conscious public contact submission."""

import asyncio
import re
import smtplib
import threading
import time
from collections import deque

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, ValidationInfo, field_validator

from app.core.config import get_settings
from app.services.contact_delivery import SmtpDeliveryProvider

router = APIRouter(prefix="/contact", tags=["contact"])
_slots = asyncio.Semaphore(2)
EMAIL = re.compile(
    r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@"
    r"(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$"
)
URL = re.compile(r"https?://|www\.", re.I)


class ContactInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=254)
    subject: str = Field(min_length=4, max_length=100)
    message: str = Field(min_length=20, max_length=1200)
    website: str = Field(default="", max_length=100)

    @field_validator("name", "subject", "message")
    @classmethod
    def safe_text(cls, value: str, info: ValidationInfo) -> str:
        cleaned = value.strip()
        minimum = {"name": 2, "subject": 4, "message": 20}[info.field_name]
        if len(cleaned) < minimum or any(
            ord(character) < 32 and character not in "\n\t" for character in cleaned
        ):
            raise ValueError("Text contains invalid characters")
        return cleaned

    @field_validator("name", "subject")
    @classmethod
    def single_line(cls, value: str) -> str:
        if "\n" in value or "\r" in value:
            raise ValueError("Field must be one line")
        return value

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        if not EMAIL.fullmatch(value) or ".." in value:
            raise ValueError("Enter a valid email address")
        return value


class Limiter:
    def __init__(self) -> None:
        self.calls: dict[str, deque[float]] = {}
        self.total: deque[float] = deque()
        self.lock = threading.Lock()

    def check(self, source: str) -> None:
        now = time.monotonic()
        with self.lock:
            for key, values in list(self.calls.items()):
                while values and values[0] < now - 600:
                    values.popleft()
                if not values:
                    del self.calls[key]
            while self.total and self.total[0] < now - 600:
                self.total.popleft()
            values = self.calls.setdefault(source, deque())
            if len(values) >= 3 or len(self.total) >= 30:
                raise HTTPException(429, "Contact limit reached; try later")
            values.append(now)
            self.total.append(now)


limiter = Limiter()


def guard(request: Request) -> None:
    origin = request.headers.get("origin")
    expected = f"{request.url.scheme}://{request.headers.get('host', '')}"
    if not origin or origin not in {expected, *get_settings().cors_origins}:
        raise HTTPException(403, "Contact requires a same-site browser request")
    limiter.check(request.client.host if request.client else "unknown")


def provider() -> SmtpDeliveryProvider | None:
    settings = get_settings()
    if not all(
        (
            settings.contact_smtp_host,
            settings.contact_smtp_user,
            settings.contact_smtp_password,
            settings.contact_from_email,
            settings.contact_to_email,
        )
    ):
        return None
    return SmtpDeliveryProvider(settings)


@router.get("/status")
def status() -> dict[str, object]:
    return {
        "available": provider() is not None,
        "privacy": "Messages are sent to the configured recipient and are not stored by this site.",
    }


@router.post("/submit", dependencies=[Depends(guard)])
async def submit(data: ContactInput) -> dict[str, str]:
    if data.website or len(URL.findall(data.message)) > 1:
        raise HTTPException(400, "Message could not be accepted")
    configured = provider()
    if configured is None:
        raise HTTPException(503, "Contact delivery is not configured")
    try:
        await asyncio.wait_for(_slots.acquire(), timeout=0.2)
    except TimeoutError as error:
        raise HTTPException(503, "Contact delivery is busy") from error
    work = asyncio.create_task(
        asyncio.to_thread(configured.deliver, data.name, data.email, data.subject, data.message)
    )
    try:
        accepted = await asyncio.wait_for(asyncio.shield(work), timeout=12)
        if not accepted:
            raise HTTPException(502, "Delivery provider did not accept the message")
        return {
            "status": "accepted",
            "message": "Your message was accepted by the delivery provider.",
        }
    except TimeoutError as error:
        raise HTTPException(504, "Contact delivery timed out") from error
    except (smtplib.SMTPException, OSError, ValueError) as error:
        raise HTTPException(502, "Contact delivery failed") from error
    finally:
        if work.done():
            _slots.release()
        else:
            work.add_done_callback(lambda _: _slots.release())

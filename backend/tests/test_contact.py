"""Contact validation, spam control, delivery confirmation and failure states."""

from fastapi.testclient import TestClient

from app.api import contact
from app.core.config import Settings
from app.main import app
from app.services.contact_delivery import SmtpDeliveryProvider

VALID = {
    "name": "Recruiter Example",
    "email": "recruiter@example.com",
    "subject": "Backend role",
    "message": "I would like to discuss a backend engineering role.",
    "website": "",
}
ORIGIN = {"Origin": "http://testserver"}


def test_delivery_unconfigured_and_validation(monkeypatch) -> None:
    monkeypatch.setattr(contact, "limiter", contact.Limiter())
    monkeypatch.setattr(contact, "provider", lambda: None)
    client = TestClient(app)
    assert client.get("/api/v1/contact/status").json()["available"] is False
    assert client.post("/api/v1/contact/submit", json=VALID).status_code == 403
    assert client.post("/api/v1/contact/submit", json=VALID, headers=ORIGIN).status_code == 503
    bad = {**VALID, "email": "not-an-email"}
    assert client.post("/api/v1/contact/submit", json=bad, headers=ORIGIN).status_code == 422
    bad = {**VALID, "subject": "Injected\nBcc: secret@example.com"}
    assert client.post("/api/v1/contact/submit", json=bad, headers=ORIGIN).status_code == 422
    assert (
        client.post("/api/v1/contact/submit", content="x" * 5000, headers=ORIGIN).status_code == 413
    )


def test_acceptance_only_after_provider_confirmation_and_spam(monkeypatch) -> None:
    monkeypatch.setattr(contact, "limiter", contact.Limiter())

    class Provider:
        def __init__(self) -> None:
            self.accepted = False
            self.calls = 0

        def deliver(self, *values) -> bool:
            self.calls += 1
            return self.accepted

    provider = Provider()
    monkeypatch.setattr(contact, "provider", lambda: provider)
    client = TestClient(app)
    rejected = client.post("/api/v1/contact/submit", json=VALID, headers=ORIGIN)
    assert rejected.status_code == 502 and "accepted" not in rejected.text.lower()
    provider.accepted = True
    accepted = client.post("/api/v1/contact/submit", json=VALID, headers=ORIGIN)
    assert accepted.status_code == 200 and accepted.json()["status"] == "accepted"
    spam = client.post(
        "/api/v1/contact/submit", json={**VALID, "website": "https://spam.test"}, headers=ORIGIN
    )
    assert spam.status_code == 400 and provider.calls == 2
    limited = client.post("/api/v1/contact/submit", json=VALID, headers=ORIGIN)
    assert limited.status_code == 429


def test_smtp_adapter_requires_config_and_checks_provider_reply(monkeypatch) -> None:
    settings = Settings(
        contact_smtp_host="smtp.example.com",
        contact_smtp_user="sender",
        contact_smtp_password="placeholder",
        contact_from_email="sender@example.com",
        contact_to_email="owner@example.com",
    )
    seen = []

    class FakeSmtp:
        def __init__(self, *args, **kwargs) -> None:
            assert kwargs["timeout"] == 5

        def __enter__(self):
            return self

        def __exit__(self, *_):
            return None

        def login(self, user, password):
            assert user == "sender" and password == "placeholder"

        def send_message(self, message):
            seen.append(message)
            return {}

    monkeypatch.setattr("app.services.contact_delivery.smtplib.SMTP_SSL", FakeSmtp)
    adapter = SmtpDeliveryProvider(settings)
    assert adapter.deliver(**{key: VALID[key] for key in ("name", "email", "subject", "message")})
    assert seen[0]["To"] == "owner@example.com"
    assert seen[0]["Reply-To"] == "recruiter@example.com"
    assert "placeholder" not in seen[0].as_string()

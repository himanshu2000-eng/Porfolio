"""Baseline HTTP and configuration checks."""

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.core.config import Settings
from app.main import app
from app.persistence.database import get_engine


class FakeConnection:
    def execute(self, _statement: object) -> None:
        return None


class FakeConnectionContext:
    def __enter__(self) -> FakeConnection:
        return FakeConnection()

    def __exit__(self, *_args: object) -> None:
        return None


class FakeEngine:
    def connect(self) -> FakeConnectionContext:
        return FakeConnectionContext()


class FailingEngine:
    def connect(self) -> None:
        raise OperationalError("SELECT 1", {}, Exception("offline"))


def test_health() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert response.headers["X-Request-ID"]


def test_ready_with_database() -> None:
    app.dependency_overrides[get_engine] = lambda: FakeEngine()
    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/ready")
        assert response.status_code == 200
        assert response.json() == {"status": "ready"}
    finally:
        app.dependency_overrides.clear()


def test_ready_reports_unavailable_database() -> None:
    app.dependency_overrides[get_engine] = lambda: FailingEngine()
    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/ready")
        assert response.status_code == 503
        assert response.json()["error"]["message"] == "Database unavailable"
        assert response.json()["error"]["request_id"]
    finally:
        app.dependency_overrides.clear()


def test_comma_separated_cors_origins_from_environment(monkeypatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:4200,http://127.0.0.1:4200")
    assert Settings().cors_origins == ["http://localhost:4200", "http://127.0.0.1:4200"]


def test_production_rejects_insecure_origins() -> None:
    try:
        Settings(
            app_env="production",
            database_url="postgresql+psycopg://user:secret@db/app",
            cors_origins=["http://example.com"],
        )
    except ValueError as exc:
        assert "HTTPS" in str(exc)
    else:
        raise AssertionError("Insecure production CORS origin was accepted")


def test_production_rejects_localhost_origins() -> None:
    try:
        Settings(
            app_env="production",
            database_url="postgresql+psycopg://user:secret@db/app",
            cors_origins=["https://localhost:4200"],
        )
    except ValueError as exc:
        assert "localhost" in str(exc)
    else:
        raise AssertionError("Localhost production CORS origin was accepted")

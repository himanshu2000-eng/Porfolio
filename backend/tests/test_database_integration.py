"""Real PostgreSQL readiness check when an integration database is available."""

import os

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.mark.skipif(not os.getenv("INTEGRATION_DATABASE"), reason="No integration database")
def test_database_readiness() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ready"}

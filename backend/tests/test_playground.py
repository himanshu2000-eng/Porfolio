"""Allowlisted demo endpoints, schema scope and resource bounds."""

from fastapi.testclient import TestClient

from app.api.playground import limiter
from app.main import app


def reset_rate() -> None:
    limiter.calls.clear()
    limiter.global_calls.clear()


def test_pagination_filtering_and_bounds() -> None:
    reset_rate()
    with TestClient(app) as client:
        page = client.get("/api/v1/playground/items?page=2&page_size=4&category=accounting")
        assert page.status_code == 200
        assert page.json()["total"] == 6
        assert len(page.json()["items"]) == 2
        assert all(item["category"] == "accounting" for item in page.json()["items"])
        assert page.headers["X-Demo-Source"] == "synthetic"
        assert client.get("/api/v1/playground/items?page_size=100").status_code == 422
        assert client.get("/api/v1/playground/items?category=private").status_code == 422


def test_validation_and_standardized_errors() -> None:
    reset_rate()
    with TestClient(app) as client:
        good = client.post(
            "/api/v1/playground/validate",
            json={"code": "DEMO-AB-123", "quantity": 3, "active": True},
        )
        assert good.status_code == 200
        assert good.json()["record"]["code"] == "DEMO-AB-123"
        for body in [
            {"code": "real-name", "quantity": 3, "active": True},
            {"code": "DEMO-AB-123", "quantity": 0, "active": True},
            {"code": "DEMO-AB-123", "quantity": 2, "active": True, "secret": "x"},
        ]:
            response = client.post("/api/v1/playground/validate", json=body)
            assert response.status_code == 422
            assert response.json()["error"]["code"] == "validation_error"
            assert response.json()["error"]["request_id"]
        missing = client.get("/api/v1/playground/error?kind=not_found")
        conflict = client.get("/api/v1/playground/error?kind=conflict")
        assert missing.status_code == 404
        assert conflict.status_code == 409
        assert conflict.json()["error"]["message"] == "Synthetic conflict example"


def test_curated_openapi_excludes_internal_routes_and_default_docs() -> None:
    reset_rate()
    with TestClient(app) as client:
        response = client.get("/api/v1/playground/openapi.json")
        assert response.status_code == 200
        paths = response.json()["paths"]
        assert "/api/v1/health" in paths
        assert "/api/v1/playground/items" in paths
        assert "/api/v1/accounting/payments" in paths
        assert "/api/v1/accounting/state" in paths
        assert "/api/v1/ready" not in paths
        assert not any("realtime" in path for path in paths)
        assert client.get("/openapi.json").status_code == 404
        assert client.get("/docs").status_code == 404


def test_request_body_limit_and_rate_limit() -> None:
    reset_rate()
    with TestClient(app) as client:
        large = client.post("/api/v1/playground/validate", content=b"x" * 4097)
        assert large.status_code == 413
        for _ in range(60):
            assert client.get("/api/v1/playground/items").status_code == 200
        assert client.get("/api/v1/playground/items").status_code == 429


def test_accounting_examples_stay_in_cookie_session() -> None:
    reset_rate()
    with TestClient(app) as first, TestClient(app) as second:
        assert first.post("/api/v1/accounting/session").status_code == 200
        assert second.post("/api/v1/accounting/session").status_code == 200
        created = first.post(
            "/api/v1/accounting/documents",
            json={"kind": "invoice", "counterparty": "Demo Customer A", "amount": "100.00"},
        )
        assert created.status_code == 200
        assert first.post("/api/v1/accounting/documents/1/confirm").status_code == 200
        paid = first.post(
            "/api/v1/accounting/payments",
            json={"kind": "invoice", "allocations": [{"document_id": 1, "amount": "40.00"}]},
        )
        assert paid.status_code == 200
        journal = first.get("/api/v1/accounting/state").json()["journal"]
        assert len(journal) == 2
        assert all(item["debit_total"] == item["credit_total"] for item in journal)
        assert second.get("/api/v1/accounting/state").json()["journal"] == []

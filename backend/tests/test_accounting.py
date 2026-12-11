"""Accounting invariants and public-session boundaries."""

from decimal import Decimal

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.api.accounting import MAX_REQUESTS_PER_MINUTE, store
from app.main import app
from app.services.accounting import AccountingError, Allocation, Entry, Ledger, Line, sample_ledger


def test_decimal_precision_and_journal_balancing() -> None:
    ledger = Ledger()
    invoice = ledger.create_document("invoice", "Demo Customer A", Decimal("0.10"))
    ledger.confirm(invoice.id)
    ledger.register_payment("invoice", (Allocation(invoice.id, Decimal("0.03")),))
    ledger.register_payment("invoice", (Allocation(invoice.id, Decimal("0.07")),))
    state = ledger.snapshot()
    assert state["documents"][0]["outstanding"] == "0.00"
    assert state["documents"][0]["payment_status"] == "paid"
    assert state["trial_totals"]["debit"] == state["trial_totals"]["credit"]
    assert all(entry["debit_total"] == entry["credit_total"] for entry in state["journal"])
    with pytest.raises(AccountingError, match="not balanced"):
        Entry(1, "bad", (Line("1000", debit=Decimal("1.00")), Line("4000", credit=Decimal("0.99"))))


def test_multiple_invoice_payment_reconciliation() -> None:
    state = sample_ledger("reconciliation").snapshot()
    assert len(state["payments"]) == 2
    assert [document["outstanding"] for document in state["documents"]] == ["0.00", "0.00"]
    assert state["receivable"] == "0.00"
    assert state["profit_loss"]["revenue"] == "300.30"
    assert state["trial_totals"] == {"debit": "300.30", "credit": "300.30"}


def test_bill_flow_and_invalid_state_transitions_are_atomic() -> None:
    ledger = Ledger()
    bill = ledger.create_document("bill", "Sample Vendor A", Decimal("80.00"))
    with pytest.raises(AccountingError, match="confirmed"):
        ledger.register_payment("bill", (Allocation(bill.id, Decimal("1.00")),))
    assert ledger.snapshot()["journal"] == []
    ledger.confirm(bill.id)
    with pytest.raises(AccountingError, match="draft"):
        ledger.confirm(bill.id)
    with pytest.raises(AccountingError, match="outstanding"):
        ledger.register_payment("bill", (Allocation(bill.id, Decimal("80.01")),))
    assert bill.paid == Decimal("0.00")
    ledger.register_payment("bill", (Allocation(bill.id, Decimal("80.00")),))
    state = ledger.snapshot()
    assert state["payable"] == "0.00"
    assert state["profit_loss"]["expenses"] == "80.00"
    assert state["profit_loss"]["net"] == "-80.00"


def test_rejects_invalid_amounts_counterparties_and_duplicate_allocations() -> None:
    ledger = Ledger()
    for amount in [Decimal("0.00"), Decimal("1.001"), Decimal("1000000.01"), Decimal("NaN")]:
        with pytest.raises(AccountingError):
            ledger.create_document("invoice", "Demo Customer A", amount)
    with pytest.raises(AccountingError, match="synthetic"):
        ledger.create_document("invoice", "Real Name", Decimal("1.00"))
    invoice = ledger.create_document("invoice", "Demo Customer A", Decimal("10.00"))
    ledger.confirm(invoice.id)
    with pytest.raises(AccountingError, match="only once"):
        ledger.register_payment(
            "invoice",
            (Allocation(invoice.id, Decimal("1.00")), Allocation(invoice.id, Decimal("1.00"))),
        )
    with pytest.raises(AccountingError, match="same kind"):
        ledger.register_payment("bill", (Allocation(invoice.id, Decimal("1.00")),))
    assert invoice.paid == Decimal("0.00")
    assert ledger.snapshot()["payments"] == []


def test_sessions_are_isolated_and_cookie_is_private() -> None:
    store.sessions.clear()
    store.creations.clear()
    store.global_creations.clear()
    with TestClient(app) as first, TestClient(app) as second:
        one = first.post("/api/v1/accounting/session")
        two = second.post("/api/v1/accounting/session")
        assert one.status_code == two.status_code == 200
        assert "httponly" in one.headers["set-cookie"].lower()
        assert one.cookies.get("portfolio_accounting_session") != two.cookies.get(
            "portfolio_accounting_session"
        )
        assert (
            first.post(
                "/api/v1/accounting/documents",
                json={"kind": "invoice", "counterparty": "Demo Customer A", "amount": "12.34"},
            ).status_code
            == 200
        )
        assert len(first.get("/api/v1/accounting/state").json()["documents"]) == 1
        assert second.get("/api/v1/accounting/state").json()["documents"] == []
        assert first.post("/api/v1/accounting/reset").json()["documents"] == []
        assert second.get("/api/v1/accounting/state").json()["documents"] == []
        assert TestClient(app).get("/api/v1/accounting/state").status_code == 401


def test_api_invalid_inputs_origin_and_rate_limit() -> None:
    store.sessions.clear()
    store.creations.clear()
    store.global_creations.clear()
    with TestClient(app) as client:
        client.post("/api/v1/accounting/session")
        assert (
            client.post(
                "/api/v1/accounting/documents",
                json={"kind": "invoice", "counterparty": "Demo Customer A", "amount": "1.001"},
            ).status_code
            == 422
        )
        assert (
            client.post(
                "/api/v1/accounting/documents",
                json={"kind": "invoice", "counterparty": "Demo Customer A", "amount": "1.00"},
                headers={"Origin": "https://untrusted.example"},
            ).status_code
            == 403
        )
        assert client.post("/api/v1/accounting/scenarios/unknown").status_code == 422
        for _ in range(MAX_REQUESTS_PER_MINUTE - 3):
            assert client.get("/api/v1/accounting/state").status_code == 200
        assert client.get("/api/v1/accounting/state").status_code == 429


def test_accounting_request_body_is_bounded() -> None:
    with TestClient(app) as client:
        response = client.post("/api/v1/accounting/session", content=b"x" * 4097)
    assert response.status_code == 413


def test_session_expiry_and_document_limit() -> None:
    store.sessions.clear()
    store.creations.clear()
    store.global_creations.clear()
    token, session = store.create("test-expiry")
    session.expires = 0
    with pytest.raises(HTTPException) as expired:
        store.get(token)
    assert expired.value.status_code == 401
    ledger = Ledger()
    for _ in range(40):
        ledger.create_document("invoice", "Demo Customer A", Decimal("1.00"))
    with pytest.raises(AccountingError, match="limit"):
        ledger.create_document("invoice", "Demo Customer A", Decimal("1.00"))

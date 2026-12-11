"""Real WebSocket protocol, isolation, deduplication and bounds."""

import json

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

import app.api.realtime as realtime
from app.api.realtime import COOKIE, MAX_EVENTS_PER_10_SECONDS, TEMPLATES, store
from app.main import app

ORIGIN = {"origin": "http://testserver"}


@pytest.fixture(autouse=True)
def clear_rooms() -> None:
    store.rooms.clear()
    store.creations.clear()
    store.global_creations.clear()


def session(client: TestClient) -> str:
    response = client.post("/api/v1/realtime/session", headers=ORIGIN)
    assert response.status_code == 200
    assert "httponly" in response.headers["set-cookie"].lower()
    token = response.cookies.get(COOKIE)
    assert token
    return token


def websocket_headers(token: str) -> dict[str, str]:
    return {**ORIGIN, "cookie": f"{COOKIE}={token}"}


def test_message_ack_read_typing_and_disconnect_cleanup() -> None:
    with TestClient(app) as client:
        token = session(client)
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(token)
        ) as a:
            assert a.receive_json()["type"] == "hello"
            with client.websocket_connect(
                "/api/v1/realtime/ws/b", headers=websocket_headers(token)
            ) as b:
                assert b.receive_json()["online"] == {"a": True, "b": True}
                assert a.receive_json() == {"type": "presence", "client": "b", "online": True}
                a.send_json({"type": "message", "nonce": "first1", "text": TEMPLATES[0]})
                sent = a.receive_json()
                received = b.receive_json()
                assert sent == received
                message_id = sent["message"]["id"]
                assert len(message_id) == 32
                b.send_json({"type": "delivered", "message_id": message_id})
                assert a.receive_json() == {
                    "type": "receipt",
                    "message_id": message_id,
                    "kind": "delivered",
                    "by": "b",
                }
                assert b.receive_json()["kind"] == "delivered"
                b.send_json({"type": "read", "message_id": message_id})
                assert a.receive_json()["kind"] == "read"
                assert b.receive_json()["kind"] == "read"
                b.send_json({"type": "typing", "active": True})
                assert a.receive_json() == {"type": "typing", "from": "b", "active": True}
                a.send_json({"type": "ping", "nonce": "ping1"})
                assert a.receive_json() == {"type": "pong", "nonce": "ping1"}
            assert a.receive_json() == {"type": "presence", "client": "b", "online": False}
            assert len(store.rooms[store.digest(token)].peers) == 1
            with client.websocket_connect(
                "/api/v1/realtime/ws/b", headers=websocket_headers(token)
            ) as b2:
                hello = b2.receive_json()
                assert hello["messages"][0]["read"] is True
                assert a.receive_json() == {"type": "presence", "client": "b", "online": True}
        assert store.rooms[store.digest(token)].peers == {}


def test_duplicate_messages_and_invalid_receipts() -> None:
    with TestClient(app) as client:
        token = session(client)
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(token)
        ) as a:
            a.receive_json()
            a.send_json({"type": "message", "nonce": "repeat1", "text": TEMPLATES[1]})
            first = a.receive_json()["message"]
            a.send_json({"type": "message", "nonce": "repeat1", "text": TEMPLATES[1]})
            assert a.receive_json() == {
                "type": "duplicate",
                "nonce": "repeat1",
                "message_id": first["id"],
            }
            a.send_json({"type": "read", "message_id": first["id"]})
            assert a.receive_json() == {"type": "error", "code": "invalid_receipt"}
            a.send_json({"type": "message", "nonce": "bad1", "text": "private text"})
            assert a.receive_json() == {"type": "error", "code": "invalid_event"}
            assert len(store.rooms[store.digest(token)].messages) == 1


def test_session_isolation_and_handshake_guards() -> None:
    with TestClient(app) as client:
        first = session(client)
        client.cookies.clear()
        second = session(client)
        assert first != second
        with pytest.raises(WebSocketDisconnect):
            with client.websocket_connect(
                "/api/v1/realtime/ws/a",
                headers={"origin": "https://evil.example", "cookie": f"{COOKIE}={first}"},
            ):
                pass
        with pytest.raises(WebSocketDisconnect):
            with client.websocket_connect(
                "/api/v1/realtime/ws/a", headers={**ORIGIN, "cookie": f"{COOKIE}=invalid"}
            ):
                pass
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(first)
        ) as a1:
            a1.receive_json()
            with client.websocket_connect(
                "/api/v1/realtime/ws/a", headers=websocket_headers(second)
            ) as a2:
                a2.receive_json()
                a1.send_json({"type": "message", "nonce": "separate1", "text": TEMPLATES[0]})
                a1.receive_json()
                a2.send_json({"type": "ping", "nonce": "isolation1"})
                assert a2.receive_json() == {"type": "pong", "nonce": "isolation1"}
                assert store.rooms[store.digest(second)].messages == []
                assert store.rooms[store.digest(first)].messages[0].text == TEMPLATES[0]


def test_rapid_burst_and_payload_limit() -> None:
    with TestClient(app) as client:
        token = session(client)
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(token)
        ) as a:
            a.receive_json()
            for index in range(MAX_EVENTS_PER_10_SECONDS):
                a.send_json({"type": "ping", "nonce": f"p{index}"})
                assert a.receive_json()["type"] == "pong"
            a.send_json({"type": "ping", "nonce": "overflow"})
            with pytest.raises(WebSocketDisconnect) as closed:
                a.receive_json()
            assert closed.value.code == 1008
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(token)
        ) as a:
            a.receive_json()
            a.send_text(json.dumps({"type": "message", "nonce": "large1", "text": "x" * 1100}))
            with pytest.raises(WebSocketDisconnect) as closed:
                a.receive_json()
            assert closed.value.code == 1009


def test_binary_frame_and_duplicate_client_connection_are_rejected() -> None:
    with TestClient(app) as client:
        token = session(client)
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(token)
        ) as a:
            a.receive_json()
            with pytest.raises(WebSocketDisconnect) as duplicate:
                with client.websocket_connect(
                    "/api/v1/realtime/ws/a", headers=websocket_headers(token)
                ):
                    pass
            assert duplicate.value.code == 1008
            a.send_json({"type": ["message"]})
            assert a.receive_json() == {"type": "error", "code": "invalid_event"}
            a.send_bytes(b"not text")
            with pytest.raises(WebSocketDisconnect) as closed:
                a.receive_json()
            assert closed.value.code == 1003


def test_idle_connection_closes_and_cleans_up(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(realtime, "IDLE_SECONDS", 0.03)
    with TestClient(app) as client:
        token = session(client)
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(token)
        ) as a:
            a.receive_json()
            with pytest.raises(WebSocketDisconnect) as closed:
                a.receive_json()
            assert closed.value.code == 1001
        assert store.rooms[store.digest(token)].peers == {}


def test_invalid_frames_are_rate_limited() -> None:
    with TestClient(app) as client:
        token = session(client)
        with client.websocket_connect(
            "/api/v1/realtime/ws/a", headers=websocket_headers(token)
        ) as a:
            a.receive_json()
            for _ in range(MAX_EVENTS_PER_10_SECONDS):
                a.send_text("not-json")
                assert a.receive_json() == {"type": "error", "code": "invalid_json"}
            a.send_text("not-json")
            with pytest.raises(WebSocketDisconnect) as closed:
                a.receive_json()
            assert closed.value.code == 1008

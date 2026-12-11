"""Isolated, bounded WebSocket messaging demonstration."""

import asyncio
import hashlib
import json
import secrets
import time
from collections import deque
from dataclasses import dataclass, field
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Request, Response, WebSocket, WebSocketDisconnect

from app.core.config import get_settings

router = APIRouter(prefix="/realtime", tags=["realtime"])
COOKIE = "portfolio_realtime_session"
SESSION_TTL = 1200
MAX_ROOMS = 100
MAX_MESSAGES = 50
MAX_CONNECTIONS = 200
MAX_EVENTS_PER_10_SECONDS = 30
IDLE_SECONDS = 45
MAX_FRAME_BYTES = 1024
TEMPLATES = (
    "Hello from the demo.",
    "Can we review the mock update?",
    "The sample task is ready.",
    "Acknowledged in this demo.",
)
ClientId = Literal["a", "b"]


@dataclass
class Peer:
    socket: WebSocket
    sent_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    events: deque[float] = field(default_factory=deque)
    last_seen: float = field(default_factory=time.monotonic)

    async def send(self, event: dict[str, object]) -> None:
        async with self.sent_lock:
            await self.socket.send_json(event)


@dataclass
class DemoMessage:
    id: str
    sender: ClientId
    text: str
    nonce: str
    delivered: bool = False
    read: bool = False

    def payload(self) -> dict[str, object]:
        return {
            "id": self.id,
            "sender": self.sender,
            "text": self.text,
            "nonce": self.nonce,
            "delivered": self.delivered,
            "read": self.read,
        }


@dataclass
class Room:
    expires: float = field(default_factory=lambda: time.monotonic() + SESSION_TTL)
    peers: dict[ClientId, Peer] = field(default_factory=dict)
    messages: list[DemoMessage] = field(default_factory=list)
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)


class RoomStore:
    def __init__(self) -> None:
        self.rooms: dict[str, Room] = {}
        self.creations: dict[str, deque[float]] = {}
        self.global_creations: deque[float] = deque()
        self.lock = asyncio.Lock()

    @staticmethod
    def digest(token: str) -> str:
        return hashlib.sha256(token.encode()).hexdigest()

    async def get(self, token: str | None) -> Room | None:
        if not token or len(token) > 128:
            return None
        async with self.lock:
            room = self.rooms.get(self.digest(token))
            return room if room and room.expires > time.monotonic() else None

    async def create(self, ip: str) -> tuple[str, Room]:
        now = time.monotonic()
        async with self.lock:
            for key, room in list(self.rooms.items()):
                if room.expires <= now:
                    for peer in room.peers.values():
                        try:
                            await peer.socket.close(code=1001, reason="Demo session expired")
                        except (RuntimeError, OSError):
                            pass
                    del self.rooms[key]
            for key, times in list(self.creations.items()):
                if not times or times[-1] <= now - 60:
                    del self.creations[key]
            while self.global_creations and self.global_creations[0] <= now - 60:
                self.global_creations.popleft()
            times = self.creations.setdefault(ip, deque())
            while times and times[0] <= now - 60:
                times.popleft()
            if len(times) >= 10 or len(self.global_creations) >= 50:
                raise HTTPException(429, "Demo session creation limit reached")
            if len(self.rooms) >= MAX_ROOMS:
                raise HTTPException(503, "Demo is busy; try later")
            token = secrets.token_urlsafe(32)
            room = Room()
            self.rooms[self.digest(token)] = room
            times.append(now)
            self.global_creations.append(now)
            return token, room


store = RoomStore()


def expected_origin(host: str) -> str:
    scheme = "https" if get_settings().app_env == "production" else "http"
    return f"{scheme}://{host}"


def valid_origin(origin: str | None, host: str) -> bool:
    return origin == expected_origin(host)


@router.post("/session")
async def start_session(request: Request, response: Response) -> dict[str, object]:
    if not valid_origin(request.headers.get("origin"), request.headers.get("host", "")):
        raise HTTPException(403, "Same-origin demo only")
    room = await store.get(request.cookies.get(COOKIE))
    if room:
        return {
            "status": "ready",
            "expires_in_seconds": max(0, int(room.expires - time.monotonic())),
        }
    token, _ = await store.create(request.client.host if request.client else "unknown")
    response.set_cookie(
        COOKIE,
        token,
        httponly=True,
        secure=get_settings().app_env == "production",
        samesite="lax",
        max_age=SESSION_TTL,
        path="/api/v1/realtime",
    )
    return {"status": "ready", "expires_in_seconds": SESSION_TTL}


async def broadcast(room: Room, event: dict[str, object], exclude: ClientId | None = None) -> None:
    for client, peer in list(room.peers.items()):
        if client != exclude:
            try:
                await peer.send(event)
            except (RuntimeError, WebSocketDisconnect, OSError):
                # The receiver's own loop removes a disconnected socket.
                pass


def valid_nonce(value: object) -> bool:
    return isinstance(value, str) and 1 <= len(value) <= 64 and value.isascii() and value.isalnum()


async def handle_event(room: Room, client: ClientId, peer: Peer, raw: str) -> None:
    if len(raw.encode("utf-8")) > MAX_FRAME_BYTES:
        await peer.socket.close(code=1009, reason="Payload too large")
        return
    now = time.monotonic()
    peer.last_seen = now
    while peer.events and peer.events[0] <= now - 10:
        peer.events.popleft()
    if len(peer.events) >= MAX_EVENTS_PER_10_SECONDS:
        await peer.socket.close(code=1008, reason="Event rate limit")
        return
    peer.events.append(now)
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        await peer.send({"type": "error", "code": "invalid_json"})
        return
    if not isinstance(payload, dict):
        await peer.send({"type": "error", "code": "invalid_event"})
        return
    event_type = payload.get("type")
    if not isinstance(event_type, str):
        await peer.send({"type": "error", "code": "invalid_event"})
        return
    async with room.lock:
        if (
            event_type == "ping"
            and set(payload) == {"type", "nonce"}
            and valid_nonce(payload.get("nonce"))
        ):
            await peer.send({"type": "pong", "nonce": payload["nonce"]})
        elif (
            event_type == "message"
            and set(payload) == {"type", "nonce", "text"}
            and valid_nonce(payload.get("nonce"))
            and payload.get("text") in TEMPLATES
        ):
            previous = next(
                (m for m in room.messages if m.sender == client and m.nonce == payload["nonce"]),
                None,
            )
            if previous:
                await peer.send(
                    {"type": "duplicate", "nonce": previous.nonce, "message_id": previous.id}
                )
            elif len(room.messages) >= MAX_MESSAGES:
                await peer.send({"type": "error", "code": "room_full"})
            else:
                message = DemoMessage(uuid4().hex, client, payload["text"], payload["nonce"])
                room.messages.append(message)
                await broadcast(room, {"type": "message", "message": message.payload()})
        elif (
            event_type in {"delivered", "read"}
            and set(payload) == {"type", "message_id"}
            and isinstance(payload.get("message_id"), str)
        ):
            message = next((m for m in room.messages if m.id == payload["message_id"]), None)
            if not message or message.sender == client:
                await peer.send({"type": "error", "code": "invalid_receipt"})
            elif event_type == "delivered" and not message.delivered:
                message.delivered = True
                await broadcast(
                    room,
                    {
                        "type": "receipt",
                        "message_id": message.id,
                        "kind": "delivered",
                        "by": client,
                    },
                )
            elif event_type == "read" and not message.read:
                message.delivered = True
                message.read = True
                await broadcast(
                    room,
                    {"type": "receipt", "message_id": message.id, "kind": "read", "by": client},
                )
        elif (
            event_type == "typing"
            and set(payload) == {"type", "active"}
            and isinstance(payload.get("active"), bool)
        ):
            await broadcast(
                room,
                {"type": "typing", "from": client, "active": payload["active"]},
                exclude=client,
            )
        else:
            await peer.send({"type": "error", "code": "invalid_event"})


@router.websocket("/ws/{client}")
async def websocket_demo(socket: WebSocket, client: ClientId) -> None:
    if not valid_origin(socket.headers.get("origin"), socket.headers.get("host", "")):
        await socket.close(code=1008, reason="Same-origin demo only")
        return
    room = await store.get(socket.cookies.get(COOKIE))
    if room is None:
        await socket.close(code=1008, reason="Start a demo session")
        return
    async with room.lock:
        if (
            client in room.peers
            or sum(len(item.peers) for item in store.rooms.values()) >= MAX_CONNECTIONS
        ):
            await socket.close(code=1008, reason="Connection limit")
            return
        await socket.accept()
        peer = Peer(socket)
        room.peers[client] = peer
        await peer.send(
            {
                "type": "hello",
                "client": client,
                "online": {id_: id_ in room.peers for id_ in ("a", "b")},
                "messages": [message.payload() for message in room.messages],
                "templates": list(TEMPLATES),
            }
        )
        await broadcast(
            room, {"type": "presence", "client": client, "online": True}, exclude=client
        )
    try:
        while True:
            if room.expires <= time.monotonic():
                await socket.close(code=1001, reason="Demo session expired")
                break
            try:
                frame = await asyncio.wait_for(
                    socket.receive(),
                    timeout=min(IDLE_SECONDS, max(0.1, room.expires - time.monotonic())),
                )
                if frame["type"] == "websocket.disconnect":
                    break
                raw = frame.get("text")
                if not isinstance(raw, str):
                    await socket.close(code=1003, reason="Text JSON only")
                    break
            except TimeoutError:
                await socket.close(code=1001, reason="Heartbeat timeout")
                break
            await handle_event(room, client, peer, raw)
    except (WebSocketDisconnect, RuntimeError):
        pass
    finally:
        async with room.lock:
            if room.peers.get(client) is peer:
                del room.peers[client]
                await broadcast(room, {"type": "presence", "client": client, "online": False})

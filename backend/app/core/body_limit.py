"""Small request-body ceiling for public demonstration POST routes."""

from starlette.types import ASGIApp, Message, Receive, Scope, Send

MAX_ACCOUNTING_BODY = 4096
MAX_AI_BODY = 8192


class DemoBodyLimit:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if (
            scope["type"] != "http"
            or not scope.get("path", "").startswith(
                (
                    "/api/v1/accounting/",
                    "/api/v1/playground/",
                    "/api/v1/assistant/",
                    "/api/v1/ai/",
                    "/api/v1/agent/",
                    "/api/v1/contact/",
                )
            )
            or scope.get("method") != "POST"
        ):
            await self.app(scope, receive, send)
            return
        body = bytearray()
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            body.extend(message.get("body", b""))
            limit = (
                MAX_AI_BODY
                if scope.get("path", "").startswith("/api/v1/ai/")
                else MAX_ACCOUNTING_BODY
            )
            if len(body) > limit:
                await send(
                    {
                        "type": "http.response.start",
                        "status": 413,
                        "headers": [(b"content-type", b"application/json")],
                    }
                )
                await send(
                    {
                        "type": "http.response.body",
                        "body": (
                            b'{"error":{"code":"too_large","message":"Demo request too large"}}'
                        ),
                    }
                )
                return
            if not message.get("more_body", False):
                break
        delivered = False

        async def replay() -> Message:
            nonlocal delivered
            if delivered:
                return await receive()
            delivered = True
            return {"type": "http.request", "body": bytes(body), "more_body": False}

        await self.app(scope, replay, send)

"""Configured AI transport bounds and redirect policy."""

import pytest

from app.rag import pipeline


def test_provider_rejects_redirects_and_oversized_responses(monkeypatch) -> None:
    assert (
        pipeline.NoProviderRedirect().redirect_request(
            None, None, 302, "", {}, "https://other.test"
        )
        is None
    )

    class Response:
        headers = {}

        def __enter__(self):
            return self

        def __exit__(self, *_):
            return None

        def read(self, _limit: int) -> bytes:
            return b" " * 65537

    class Opener:
        def open(self, request, timeout):
            assert request.full_url == "https://provider.example/v1/embeddings"
            assert timeout == 6
            return Response()

    monkeypatch.setattr(pipeline, "_provider_opener", Opener())
    provider = pipeline.CompatibleProvider(
        "https://provider.example/v1", "synthetic-key", "chat", "embedding"
    )
    with pytest.raises(ValueError, match="too large"):
        provider._post("/embeddings", {"input": ["synthetic"]})

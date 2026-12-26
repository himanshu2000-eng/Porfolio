"""Cloud embedding boundary regression checks without API usage."""

from types import SimpleNamespace

import pytest

from app.core.config import Settings
from app.rag import cloud_embeddings


def test_cloud_embedding_requires_key_and_validates_dimensions(monkeypatch) -> None:
    settings = Settings(_env_file=None, gemini_api_key=None)
    with pytest.raises(ValueError, match="GEMINI_API_KEY"):
        cloud_embeddings.CloudEmbeddings(settings)

    calls = []

    def embed_content(**kwargs):
        calls.append(kwargs)
        return SimpleNamespace(embeddings=[SimpleNamespace(values=[0.1] * 384)])

    monkeypatch.setattr(
        cloud_embeddings.genai,
        "Client",
        lambda **_kwargs: SimpleNamespace(models=SimpleNamespace(embed_content=embed_content)),
    )
    provider = cloud_embeddings.CloudEmbeddings(
        Settings(_env_file=None, gemini_api_key="test-only")
    )
    assert provider.embed(["approved text"]) == [[0.1] * 384]
    assert calls[0]["contents"] == ["approved text"]
    assert provider.model.startswith("gemini:")

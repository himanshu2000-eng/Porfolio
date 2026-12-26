"""Cloud-only embedding adapter for the approved pgvector corpus."""

import asyncio

from google import genai
from google.genai import errors, types

from app.core.config import Settings
from app.rag.pipeline import VECTOR_DIMS, validate_vector


class CloudEmbeddings:
    def __init__(self, settings: Settings):
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is required for cloud embeddings")
        self.name = settings.gemini_embedding_model or "gemini-embedding-001"
        self.model = f"gemini:{self.name}:dim-{VECTOR_DIMS}"
        self.client = genai.Client(
            api_key=settings.gemini_api_key,
            http_options=types.HttpOptions(timeout=settings.ai_request_timeout_seconds * 1000),
        )

    @staticmethod
    def _vectors(response: object, count: int) -> list[list[float]]:
        vectors = [list(item.values or []) for item in response.embeddings or []]
        if len(vectors) != count:
            raise ValueError("Embedding count mismatch")
        for vector in vectors:
            validate_vector(vector)
        return vectors

    def embed(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []
        for attempt in range(3):
            try:
                response = self.client.models.embed_content(
                    model=self.name,
                    contents=texts,
                    config=types.EmbedContentConfig(output_dimensionality=VECTOR_DIMS),
                )
                return self._vectors(response, len(texts))
            except errors.APIError as error:
                if attempt == 2 or getattr(error, "code", 0) not in (429, 500, 502, 503, 504):
                    raise RuntimeError("Cloud embedding service unavailable") from error
                import time

                time.sleep(0.25 * 2**attempt)
        raise RuntimeError("Cloud embedding service unavailable")

    async def embed_async(self, texts: list[str]) -> list[list[float]]:
        return await asyncio.to_thread(self.embed, texts)

"""Operator-only ingestion: python -m app.rag.ingest after migration."""

from app.core.config import get_settings
from app.persistence.database import get_engine
from app.rag.pipeline import CompatibleProvider, ingest


def main() -> None:
    settings = get_settings()
    if not all(
        (
            settings.ai_base_url,
            settings.ai_api_key,
            settings.ai_chat_model,
            settings.ai_embedding_model,
        )
    ):
        raise SystemExit("Configure the HTTPS AI provider before ingestion")
    provider = CompatibleProvider(
        settings.ai_base_url,
        settings.ai_api_key,
        settings.ai_chat_model,
        settings.ai_embedding_model,
    )
    count = ingest(get_engine(), provider, settings.rag_chunk_chars, settings.rag_chunk_overlap)
    print(f"Indexed {count} approved portfolio chunks")


if __name__ == "__main__":
    main()

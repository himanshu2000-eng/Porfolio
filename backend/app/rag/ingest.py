"""Operator-only ingestion: python -m app.rag.ingest after migration."""

import argparse

from app.core.config import get_settings
from app.persistence.database import get_engine
from app.rag.corpus import CORPUS_VERSION, DOCUMENTS
from app.rag.pipeline import CompatibleProvider, ingest


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate or sync approved portfolio knowledge")
    parser.add_argument("--validate-only", action="store_true")
    parser.add_argument("--rebuild", action="store_true")
    args = parser.parse_args()
    if args.validate_only:
        print(f"Validated {len(DOCUMENTS)} approved documents in {CORPUS_VERSION}")
        return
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
    count = ingest(
        get_engine(), provider, settings.rag_chunk_chars, settings.rag_chunk_overlap, args.rebuild
    )
    print(f"Indexed {count} approved portfolio chunks")


if __name__ == "__main__":
    main()

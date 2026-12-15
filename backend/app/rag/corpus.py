"""Versioned, operator-reviewed public knowledge. No repository or visitor ingestion."""

import json
import re
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class SourceDocument:
    id: str
    title: str
    path: str
    content: str


def load_knowledge(path: Path) -> tuple[str, tuple[SourceDocument, ...]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    version = data.get("version")
    records = data.get("documents")
    if not isinstance(version, str) or not re.fullmatch(r"[a-zA-Z0-9._-]{4,80}", version):
        raise ValueError("Invalid knowledge version")
    if not isinstance(records, list) or not 1 <= len(records) <= 100:
        raise ValueError("Invalid approved document list")
    documents: list[SourceDocument] = []
    seen_ids: set[str] = set()
    seen_content: set[str] = set()
    for item in records:
        if not isinstance(item, dict) or set(item) != {
            "id",
            "title",
            "path",
            "content",
            "approved",
        }:
            raise ValueError("Invalid knowledge metadata")
        identifier, title, source_path, content = (
            item["id"],
            item["title"],
            item["path"],
            item["content"],
        )
        if item["approved"] is not True:
            raise ValueError("Only owner-approved documents may be indexed")
        if not isinstance(identifier, str) or not re.fullmatch(r"[a-z0-9-]{2,60}", identifier):
            raise ValueError("Invalid knowledge id")
        if not isinstance(title, str) or not 3 <= len(title) <= 120:
            raise ValueError("Invalid knowledge title")
        if (
            not isinstance(source_path, str)
            or not source_path.startswith("/")
            or source_path.startswith("//")
            or len(source_path) > 160
        ):
            raise ValueError("Knowledge source must be a local public path")
        if not isinstance(content, str) or not 20 <= len(content) <= 5000:
            raise ValueError("Invalid knowledge content")
        fingerprint = " ".join(content.casefold().split())
        if identifier in seen_ids or fingerprint in seen_content:
            raise ValueError("Duplicate knowledge document")
        seen_ids.add(identifier)
        seen_content.add(fingerprint)
        documents.append(SourceDocument(identifier, title, source_path, content))
    return version, tuple(documents)


CORPUS_VERSION, DOCUMENTS = load_knowledge(Path(__file__).with_name("knowledge.json"))

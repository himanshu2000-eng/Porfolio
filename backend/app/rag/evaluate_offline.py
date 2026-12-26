"""Operator retrieval evaluation using cloud embeddings; no database write."""

import json
import math
import time
from pathlib import Path
from statistics import median

from app.core.config import get_settings
from app.rag.answer_contract import deterministic_answer, lookup_query
from app.rag.cloud_embeddings import CloudEmbeddings
from app.rag.pipeline import Hit, chunks, terms


def main() -> None:
    settings = get_settings()
    examples = json.loads(Path(__file__).with_name("evaluation_questions.json").read_text("utf-8"))
    content = chunks(size=settings.rag_chunk_chars, overlap=settings.rag_chunk_overlap)
    embedder = CloudEmbeddings(settings)
    documents = embedder.embed([item.content for item in content])
    results: dict[str, dict[str, int]] = {}
    latency_ms: list[float] = []
    deterministic_count = 0
    deterministic_supported = 0
    for example in examples:
        if example["kind"] in {"unsupported", "injection"}:
            continue
        query = lookup_query(example["question"], example.get("history", []))
        started = time.perf_counter()
        vector = embedder.embed([query])[0]
        cosine = [
            sum(a * b for a, b in zip(document, vector, strict=True))
            / (math.sqrt(sum(a * a for a in document)) * math.sqrt(sum(b * b for b in vector)))
            for document in documents
        ]
        query_terms = terms(query)
        lexical = [
            len(query_terms & terms(item.title + " " + item.content)) / max(1, len(query_terms))
            for item in content
        ]
        elapsed = (time.perf_counter() - started) * 1000
        latency_ms.append(elapsed)
        key = example["language"]
        row = results.setdefault(
            key, {"count": 0, "semantic": 0, "hybrid": 0, "semantic_top1": 0, "hybrid_top1": 0}
        )
        row["count"] += 1
        expected = set(example["expected_sources"])
        semantic = sorted(range(len(content)), key=lambda i: -cosine[i])[: settings.rag_top_k]
        hybrid = sorted(range(len(content)), key=lambda i: -(cosine[i] + 0.15 * lexical[i]))[
            : settings.rag_top_k
        ]
        row["semantic"] += bool(expected & {content[i].source_id for i in semantic})
        row["hybrid"] += bool(expected & {content[i].source_id for i in hybrid})
        row["semantic_top1"] += content[semantic[0]].source_id in expected
        row["hybrid_top1"] += content[hybrid[0]].source_id in expected
        ranked_hits = [Hit(content[i], float(cosine[i])) for i in hybrid]
        direct = deterministic_answer(example["question"], ranked_hits)
        if direct:
            deterministic_count += 1
            deterministic_supported += all(
                ranked_hits[index - 1].chunk.source_id in expected
                for index in direct.cited_indices
            )
        print(
            f"{example['id']}: semantic={content[semantic[0]].source_id} "
            f"hybrid={content[hybrid[0]].source_id} "
            f"target={','.join(sorted(expected))} ms={elapsed:.1f}"
        )
    for language, row in sorted(results.items()):
        print(
            f"{language}: n={row['count']} recall@{settings.rag_top_k} "
            f"semantic={row['semantic']}/{row['count']} "
            f"hybrid={row['hybrid']}/{row['count']} "
            f"top1={row['semantic_top1']}->{row['hybrid_top1']}"
        )
    print(f"warm_query_ms_median={median(latency_ms):.1f}")
    print(f"deterministic_source_backed={deterministic_supported}/{deterministic_count}")


if __name__ == "__main__":
    main()

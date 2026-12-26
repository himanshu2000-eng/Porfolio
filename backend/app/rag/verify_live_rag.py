"""Operator end-to-end check using the real configured API and public corpus."""

import json

from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import app
from app.persistence.database import get_engine
from app.rag.cloud_embeddings import CloudEmbeddings
from app.rag.pipeline import vector_search_vector


def main() -> None:
    settings = get_settings()
    embeddings = CloudEmbeddings(settings)
    vector = embeddings.embed(["What are Himanshu's backend skills?"])[0]
    hits = vector_search_vector(get_engine(), vector, embeddings.model, settings.rag_top_k)
    print(f"Embedding: succeeded ({len(vector)} dimensions)")
    print(f"Retrieval: {'succeeded' if hits else 'failed'} ({len(hits)} chunks)")
    if not hits:
        raise SystemExit("Live RAG retrieval verification failed")
    client = TestClient(app)
    print(f"Status: {client.get('/api/v1/ai/status').json().get('mode')}")
    history = []
    cited_turns = 0
    questions = (
        "What are Himanshu's backend skills?",
        "Which of those relate to API development?",
    )
    for question in questions:
        with client.stream(
            "POST",
            "/api/v1/ai/chat/stream",
            json={"question": question, "history": history, "inspect_retrieval": True},
        ) as response:
            print(f"SSE HTTP: {response.status_code}")
            if response.status_code != 200:
                raise SystemExit("Live RAG SSE HTTP verification failed")
            events: dict[str, list[dict]] = {}
            current = ""
            for line in response.iter_lines():
                if line.startswith("event: "):
                    current = line[7:]
                elif line.startswith("data: "):
                    events.setdefault(current, []).append(json.loads(line[6:]))
            print(f"SSE events: {','.join(events)}")
            if "error" in events:
                print(f"RAG error: {events['error'][-1].get('message')}")
                raise SystemExit("Live RAG stream verification failed")
            answer = "".join(str(part.get("text", "")) for part in events.get("chunk", []))
            source_count = events.get('sources', [{}])[-1].get('source_count', 0)
            fallback = "This information is not available in the approved" in answer
            print(f"Answer: {'fallback' if fallback else 'generated' if answer else 'empty'}")
            print(f"Answer text: {answer[:1200]}")
            print(f"Citations: {source_count}")
            print(
                "Cited sources: "
                + ", ".join(
                    str(item.get("title", "unknown"))
                    for item in events.get("sources", [{}])[-1].get("sources", [])
                )
            )
            if source_count and not fallback:
                cited_turns += 1
            print(f"Inspector retrieved: {events.get('meta', [{}])[-1].get('retrieved_count', 0)}")
            print(f"Completion metrics: {'done' in events}")
            history.extend(
                [
                    {"role": "user", "content": question},
                    {"role": "assistant", "content": answer[:1200]},
                ]
            )
    if cited_turns != len(questions):
        raise SystemExit("Live RAG citation verification failed")


if __name__ == "__main__":
    main()

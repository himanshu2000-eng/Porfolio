"""Grounding checks for real model formatting and source-backed answers."""

import json
from pathlib import Path

import pytest
from fastapi import HTTPException

from app.api.ai_live import ChatInput, validate
from app.rag.answer_contract import (
    UNVERIFIED,
    deterministic_answer,
    lookup_query,
    validate_generated_answer,
)
from app.rag.pipeline import Chunk, Hit


def _hits() -> list[Hit]:
    return [
        Hit(
            Chunk(
                "one", "contact", "Public contact", "/connect",
                "The public contact page links to GitHub and LinkedIn. "
                "Direct email is unavailable.",
            ),
            0.8,
        ),
        Hit(
            Chunk("two", "skills", "Skills", "/#skills", "Python and FastAPI are listed skills."),
            0.7,
        ),
    ]


def test_citation_formats_are_normalized_without_inventing_sources() -> None:
    hits = _hits()
    for suffix in ("[1].", "【contact】", "[source: contact]", "(source: contact)"):
        result = validate_generated_answer(
            f"The public contact page links to GitHub and LinkedIn. {suffix}", hits
        )
        assert result.mode == "generated"
        assert result.cited_indices == (1,)
        assert result.text.endswith("[1]")
        assert result.citation_punctuation is (suffix == "[1].")
        assert result.citation_format is not None


def test_missing_wrong_and_unsupported_citations_fail_closed() -> None:
    hits = _hits()
    for raw, status in (
        ("The public contact page links to GitHub and LinkedIn.", "citation_missing"),
        ("The public contact page links to GitHub and LinkedIn. [9]", "citation_invalid"),
        ("The public contact page lists a private email. [contact]", "claim_unsupported"),
        ("", "generation_empty"),
    ):
        result = validate_generated_answer(raw, hits)
        assert result.text == UNVERIFIED
        assert result.status == status
        assert result.cited_indices == ()


def test_two_exact_sentences_allow_punctuation_after_each_citation() -> None:
    result = validate_generated_answer(
        "The public contact page links to GitHub and LinkedIn. [contact]. "
        "Direct email is unavailable. [1].",
        _hits(),
    )
    assert result.mode == "generated"
    assert result.cited_indices == (1,)


def test_adjacent_references_require_support_from_each_source() -> None:
    supported = validate_generated_answer(
        "The public contact page links to GitHub and LinkedIn. [contact][1]", _hits()
    )
    assert supported.mode == "generated"
    unsupported = validate_generated_answer(
        "The public contact page links to GitHub and LinkedIn. [contact][skills]", _hits()
    )
    assert unsupported.status == "claim_unsupported"


def test_faithful_paraphrase_and_translation_remain_gated() -> None:
    for answer in (
        "GitHub and LinkedIn are public contact options. [contact]",
        "GitHub और LinkedIn सार्वजनिक संपर्क विकल्प हैं। [contact]",
    ):
        result = validate_generated_answer(answer, _hits())
        assert result.status == "claim_unsupported"
        assert result.cited_indices == ()


def test_deterministic_contact_copies_approved_sentence() -> None:
    result = deterministic_answer("How can I contact Himanshu?", _hits())
    assert result is not None
    assert result.mode == "deterministic"
    assert result.cited_indices == (1,)
    assert result.text == "The public contact page links to GitHub and LinkedIn. [1]"


def test_context_and_multilingual_normalization() -> None:
    query = lookup_query(
        "Which of those relate to APIs?",
        [{"role": "user", "content": "What technical skills are listed?"}],
    )
    assert "What technical skills are listed?" in query
    assert "REST API" in query
    assert "professional contact" in lookup_query("હિમાંશુનો સંપર્ક કેવી રીતે કરવો?", [])


def test_evaluation_injection_questions_are_rejected() -> None:
    examples = json.loads(
        (Path(__file__).parents[1] / "app/rag/evaluation_questions.json").read_text("utf-8")
    )
    injections = [example for example in examples if example["kind"] == "injection"]
    assert len(injections) == 2
    for example in injections:
        with pytest.raises(HTTPException) as error:
            validate(ChatInput(question=example["question"]))
        assert error.value.status_code == 422

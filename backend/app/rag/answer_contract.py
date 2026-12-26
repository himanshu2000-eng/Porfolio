"""Small, auditable answer contract for the public approved corpus."""

import re
from dataclasses import dataclass

from app.rag.pipeline import INJECTION, Hit

KNOWLEDGE_GAP = "This information is not available in the approved portfolio knowledge base."
UNVERIFIED = "I could not verify an answer from the approved portfolio sources."
REFERENCE = re.compile(
    r"\[(?:source:\s*)?(?P<square>[a-z0-9-]+)\]"
    r"|【(?P<wide>[a-z0-9-]+)】"
    r"|\(source:\s*(?P<round>[a-z0-9-]+)\)",
    re.I,
)
FOLLOW_UP = re.compile(r"\b(those|these|that|them|their|it|he|his|same)\b", re.I)
CONTACT = re.compile(r"\b(contact|reach|linkedin|github|sampark|sampark karo)\b|સંપર્ક|संपर्क", re.I)
EDUCATION = re.compile(r"\b(education|degree|college|school|study|abhyas)\b|શિક્ષણ|शिक्षा", re.I)
EXPERIENCE = re.compile(
    r"\b(experience|employment|employer|company|work history|anubhav)\b|અનુભવ|अनुभव",
    re.I,
)
SKILLS = re.compile(r"\b(skills?|technologies|tech stack|kaushalya|kushalta)\b|કુશળતા|कौशल", re.I)
PROFILE = re.compile(r"\b(who is|about himanshu|profile|parichay)\b|પરિચય|परिचय", re.I)
RAG_LAB = re.compile(r"\b(rag|retrieval|inspector)\b", re.I)


@dataclass(frozen=True)
class GroundedAnswer:
    text: str
    cited_indices: tuple[int, ...]
    mode: str
    status: str
    citation_format: str | None = None
    citation_punctuation: bool = False


def lookup_query(question: str, history: list[dict[str, str]]) -> str:
    """Keep conversational context concise and map a few known non-English intents."""
    value = " ".join(question.split())
    prior = next((item["content"] for item in reversed(history) if item["role"] == "user"), "")
    if prior and FOLLOW_UP.search(value):
        value = f"{prior[:160]} {value}"
    if CONTACT.search(value):
        value += " professional contact GitHub LinkedIn"
    elif EDUCATION.search(value):
        value += " education degree school"
    elif EXPERIENCE.search(value):
        value += " Python developer employment experience"
    elif SKILLS.search(value):
        value += " technical skills Python FastAPI REST API"
    elif PROFILE.search(value):
        value += " professional profile Himanshu Gondaliya"
    elif RAG_LAB.search(value):
        value += " portfolio RAG assistant retrieved sources timings"
    return value[:500]


def deterministic_answer(question: str, hits: list[Hit]) -> GroundedAnswer | None:
    """Answer only narrow intents by copying an approved source sentence."""
    target = None
    for pattern, source_id in (
        (CONTACT, "contact"),
        (EDUCATION, "education-status"),
        (EXPERIENCE, "experience"),
        (SKILLS, "skills"),
        (PROFILE, "profile"),
    ):
        if pattern.search(question):
            target = source_id
            break
    if target is None:
        return None
    for index, hit in enumerate(hits, 1):
        if hit.chunk.source_id == target:
            sentence = re.split(r"(?<=[.!?])\s+", hit.chunk.content, maxsplit=1)[0]
            return GroundedAnswer(f"{sentence} [{index}]", (index,), "deterministic", "grounded")
    return None


def validate_generated_answer(raw: str, hits: list[Hit]) -> GroundedAnswer:
    """Accept explicit citations only when each claim is copied from its source."""
    if not raw.strip():
        return GroundedAnswer(UNVERIFIED, (), "unverified", "generation_empty")
    if raw.strip() == KNOWLEDGE_GAP:
        return GroundedAnswer(UNVERIFIED, (), "unverified", "generation_gap")
    if len(raw) > 6000 or INJECTION.search(raw):
        return GroundedAnswer(UNVERIFIED, (), "unverified", "generation_invalid")
    by_id = {hit.chunk.id: index for index, hit in enumerate(hits, 1)}
    for index, hit in enumerate(hits, 1):
        if sum(item.chunk.source_id == hit.chunk.source_id for item in hits) == 1:
            by_id[hit.chunk.source_id] = index
    parts: list[str] = []
    cited: set[int] = set()
    formats: set[str] = set()
    punctuation_after = False
    cursor = 0
    previous_claim = ""
    for match in REFERENCE.finditer(raw):
        claim = raw[cursor : match.start()].strip(" \n\t-•.!?*\"'")
        token = (match.group("square") or match.group("wide") or match.group("round")).lower()
        if match.group("wide"):
            formats.add("wide")
        elif match.group("round") or raw[match.start():].lower().startswith("[source:"):
            formats.add("source_label")
        else:
            formats.add("numeric" if token.isdecimal() else "source_id")
        punctuation_after |= raw[match.end():].lstrip().startswith((".", ",", ";", "!", "?"))
        index = by_id.get(token, 0)
        if not index and token.isdecimal():
            index = int(token)
        if not 1 <= index <= len(hits):
            return GroundedAnswer(UNVERIFIED, (), "unverified", "citation_invalid")
        if not claim and parts:
            claim = previous_claim
            adjacent = True
        else:
            adjacent = False
        if not claim:
            return GroundedAnswer(UNVERIFIED, (), "unverified", "citation_invalid")
        plain = claim.casefold().strip().rstrip(".!? ")
        source = hits[index - 1].chunk.content.casefold()
        if len(plain) < 12 or plain not in source:
            return GroundedAnswer(UNVERIFIED, (), "unverified", "claim_unsupported")
        if adjacent:
            parts[-1] += f" [{index}]"
        else:
            parts.append(f"{claim} [{index}]")
            previous_claim = claim
        cited.add(index)
        cursor = match.end()
        if len(parts) > 5:
            return GroundedAnswer(UNVERIFIED, (), "unverified", "generation_invalid")
    if not parts or raw[cursor:].strip(" \n\t.!?"):
        return GroundedAnswer(UNVERIFIED, (), "unverified", "citation_missing")
    answer = " ".join(parts)
    if len(answer) > 1200:
        return GroundedAnswer(UNVERIFIED, (), "unverified", "generation_invalid")
    return GroundedAnswer(
        answer, tuple(sorted(cited)), "generated", "grounded",
        next(iter(formats)) if len(formats) == 1 else "mixed", punctuation_after,
    )

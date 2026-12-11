"""Explicitly approved public facts and portfolio-owned demonstration descriptions.

No arbitrary repository walk or user-upload ingestion is permitted.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class SourceDocument:
    id: str
    title: str
    path: str
    content: str


CORPUS_VERSION = "2026-12-11-phase9-v1"
DOCUMENTS: tuple[SourceDocument, ...] = (
    SourceDocument(
        "profile",
        "Professional profile",
        "/#profile",
        "Himanshu Gondaliya is a Python Backend & Product Engineer in Rajkot, Gujarat, India. "
        "The owner supplied four years of experience and a current Python Developer designation "
        "at Keypress IT Service. Employment dates, earlier roles, achievements, metrics and exact "
        "individual project contributions have not been verified for publication. The experience "
        "length and current role should be refreshed before publication.",
    ),
    SourceDocument(
        "skills",
        "Technical skills",
        "/#skills",
        "The owner supplied Python, FastAPI, Angular, Flutter, REST APIs, WebSocket, accounting "
        "systems, real-time communication, production deployment, CI/CD and monitoring as areas "
        "of expertise. These are skill areas, not quantified achievements. PostgreSQL is part "
        "of this portfolio's implementation; professional database scope remains unverified.",
    ),
    SourceDocument(
        "case-studies",
        "Case study evidence status",
        "/work",
        "The portfolio has three professional case study drafts. Their visible topic lists "
        "are an editorial scope only; project names and detailed narratives are not cleared for "
        "AI republication. Detailed business problems, individual contributions, "
        "technical decisions, outcomes, actual architecture and publication permission remain "
        "unverified. Do not present the conceptual diagrams as actual production topology.",
    ),
    SourceDocument(
        "architecture",
        "Conceptual architecture diagrams",
        "/work",
        "The portfolio's six interactive case study architecture and workflow diagrams are "
        "explicitly conceptual views derived from supplied topics. Visitors can select components, "
        "inspect explanatory text and zoom. Actual project topology and screenshots require "
        "sanitized owner-approved evidence and are not available in the public corpus.",
    ),
    SourceDocument(
        "accounting-lab",
        "Synthetic accounting lab",
        "/lab/accounting",
        "The standalone educational accounting demo uses invented INR invoices, vendor bills, "
        "payments, reconciliation and balanced journal entries. It uses a temporary isolated "
        "cookie session. It is synthetic portfolio code, not professional production code or "
        "certified accounting software.",
    ),
    SourceDocument(
        "realtime-lab",
        "Synthetic real-time lab",
        "/lab/realtime",
        "The standalone educational WebSocket lab opens two independent virtual clients in an "
        "isolated room. It demonstrates synthetic messages, delivery and read receipts, typing, "
        "presence, reconnect and browser-measured latency. It is not professional infrastructure.",
    ),
    SourceDocument(
        "api-lab",
        "API playground",
        "/lab/api",
        "The API playground sends real requests to a fixed catalog of portfolio-owned endpoints. "
        "It demonstrates health, pagination, filtering, validation, standardized errors and the "
        "separate synthetic accounting workflow. It shows actual responses and a curated OpenAPI "
        "schema. It is not an unrestricted proxy or a professional project API.",
    ),
)

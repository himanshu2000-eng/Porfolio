"""Validated public-content and synthetic accounting tool registry."""

from collections.abc import Callable
from decimal import ROUND_HALF_UP, Decimal
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    ValidationError,
    field_validator,
)

from app.rag.pipeline import chunks, offline_search
from app.services.github_public import github_cache

Money = Annotated[str, StringConstraints(pattern=r"^\d{1,7}(?:\.\d{1,2})?$", max_length=10)]
CENT = Decimal("0.01")


class StrictInput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class NoArguments(StrictInput):
    pass


class ProjectSearch(StrictInput):
    query: str = Field(min_length=2, max_length=60)


class ProjectDetails(StrictInput):
    project_id: Literal["erp", "communication", "mobile"]


class KnowledgeSearch(StrictInput):
    query: str = Field(min_length=3, max_length=120)


class InvoiceCalculation(StrictInput):
    quantity: int = Field(ge=1, le=100)
    unit_price: Money
    tax_percent: Literal[0, 5, 12, 18] = 0

    @field_validator("unit_price")
    @classmethod
    def valid_price(cls, value: str) -> str:
        if not 0 < Decimal(value) <= 1000000:
            raise ValueError("Amount must be positive and at most one million INR")
        return value


class AccountingSimulation(StrictInput):
    kind: Literal["invoice", "vendor_bill"]
    amount: Money

    @field_validator("amount")
    @classmethod
    def valid_amount(cls, value: str) -> str:
        if not 0 < Decimal(value) <= 1000000:
            raise ValueError("Amount must be positive and at most one million INR")
        return value


class ToolOutput(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    status: Literal["ok", "unavailable"]
    data: dict[str, object]
    source: str
    synthetic: bool = False


def profile(_: NoArguments) -> ToolOutput:
    return ToolOutput(
        status="ok",
        source="/#profile",
        data={
            "name": "Himanshu Gondaliya",
            "title": "Python Backend & Product Engineer",
            "location": "Rajkot, Gujarat, India",
            "experience": "Four years, owner supplied; refresh before publication",
            "current_role": "Python Developer, owner supplied; verify before publication",
            "note": "Individual project contributions and outcomes are not verified.",
        },
    )


PROJECTS = {
    "erp": {
        "label": "ERP case study draft",
        "path": "/work",
        "topics": ["accounting", "fuel operations", "subscriptions"],
    },
    "communication": {
        "label": "Communication case study draft",
        "path": "/work",
        "topics": ["messaging", "WebSocket", "calling"],
    },
    "mobile": {
        "label": "Mobile case study draft",
        "path": "/work",
        "topics": ["Flutter", "REST API", "notifications"],
    },
}


def search_projects(data: ProjectSearch) -> ToolOutput:
    query = data.query.casefold().strip()
    matches = [
        {
            "id": key,
            "label": item["label"],
            "path": item["path"],
            "evidence_status": "topic scope only; detailed narrative unverified",
        }
        for key, item in PROJECTS.items()
        if query in key or any(query in topic.casefold() for topic in item["topics"])
    ]
    return ToolOutput(
        status="ok",
        source="/work",
        data={
            "matches": matches,
            "count": len(matches),
            "note": "These are editorial scopes, not verified implementation claims.",
        },
    )


def get_project_details(data: ProjectDetails) -> ToolOutput:
    item = PROJECTS[data.project_id]
    return ToolOutput(
        status="ok",
        source=str(item["path"]),
        data={
            "id": data.project_id,
            "label": item["label"],
            "path": item["path"],
            "evidence_status": (
                "Detailed contributions, outcomes, actual architecture and publication "
                "permission remain unverified."
            ),
        },
    )


def skills(_: NoArguments) -> ToolOutput:
    return ToolOutput(
        status="ok",
        source="/#skills",
        data={
            "areas": [
                "Python",
                "FastAPI",
                "Angular",
                "Flutter",
                "REST APIs",
                "WebSocket",
                "accounting systems",
                "real-time communication",
                "production deployment",
                "CI/CD",
                "monitoring",
            ],
            "note": "Owner-supplied skill areas; no quantified achievements.",
        },
    )


def search_knowledge_base(data: KnowledgeSearch) -> ToolOutput:
    hits = offline_search(data.query, chunks(), limit=3)
    return ToolOutput(
        status="ok",
        source="/lab/assistant",
        data={
            "matches": [
                {
                    "title": hit.chunk.title,
                    "path": hit.chunk.path,
                    "excerpt": hit.chunk.content[:400],
                    "keyword_overlap": hit.score,
                }
                for hit in hits
            ],
            "count": len(hits),
            "score_note": "Keyword overlap is a ranking aid, not a truth probability.",
        },
    )


def _money(value: Decimal) -> str:
    return str(value.quantize(CENT, rounding=ROUND_HALF_UP))


def calculate_invoice_totals(data: InvoiceCalculation) -> ToolOutput:
    subtotal = (Decimal(data.unit_price) * data.quantity).quantize(CENT)
    tax = (subtotal * Decimal(data.tax_percent) / 100).quantize(CENT, rounding=ROUND_HALF_UP)
    total = subtotal + tax
    return ToolOutput(
        status="ok",
        source="/lab/accounting",
        synthetic=True,
        data={
            "currency": "INR",
            "quantity": data.quantity,
            "unit_price": _money(Decimal(data.unit_price)),
            "subtotal": _money(subtotal),
            "tax_percent": data.tax_percent,
            "tax": _money(tax),
            "total": _money(total),
            "note": "Synthetic educational calculation; no real invoice was created.",
        },
    )


def simulate_accounting_entries(data: AccountingSimulation) -> ToolOutput:
    amount = _money(Decimal(data.amount))
    if data.kind == "invoice":
        lines = [
            {"account": "Accounts receivable", "debit": amount, "credit": "0.00"},
            {"account": "Revenue", "debit": "0.00", "credit": amount},
        ]
    else:
        lines = [
            {"account": "Expense", "debit": amount, "credit": "0.00"},
            {"account": "Accounts payable", "debit": "0.00", "credit": amount},
        ]
    return ToolOutput(
        status="ok",
        source="/lab/accounting",
        synthetic=True,
        data={
            "kind": data.kind,
            "currency": "INR",
            "lines": lines,
            "debit_total": amount,
            "credit_total": amount,
            "balanced": True,
            "note": "Fresh synthetic example; nothing was posted to a ledger.",
        },
    )


def github(_: NoArguments) -> ToolOutput:
    snapshot = github_cache.snapshot()
    if snapshot["state"] == "unavailable":
        return ToolOutput(
            status="unavailable",
            source="/github",
            data={
                "reason": "Public GitHub repository data is temporarily unavailable.",
                "profile_url": snapshot["profile_url"],
            },
        )
    repositories = snapshot["repositories"]
    return ToolOutput(
        status="ok",
        source="/github",
        data={
            "profile_url": snapshot["profile_url"],
            "public_repository_count": len(repositories),
            "featured": [item["name"] for item in repositories if item["featured"]],
            "cache_state": snapshot["state"],
            "note": (
                "Featured means the three most recently updated public repositories; "
                "no contribution data is inferred."
            ),
        },
    )


class ToolDefinition:
    def __init__(
        self, name: str, description: str, input_model: type[StrictInput], handler: Callable
    ):
        self.name = name
        self.description = description
        self.input_model = input_model
        self.handler = handler

    def provider_schema(self) -> dict[str, object]:
        return {
            "type": "function",
            "function": {
                "name": self.name,
                "description": self.description,
                "parameters": self.input_model.model_json_schema(),
            },
        }

    def execute(self, arguments: object) -> tuple[dict[str, object], dict[str, object]]:
        if not isinstance(arguments, dict):
            raise ValueError("Tool arguments must be a JSON object")
        try:
            validated = self.input_model.model_validate(arguments)
            output = ToolOutput.model_validate(self.handler(validated))
        except ValidationError as error:
            raise ValueError("Invalid tool arguments or result") from error
        return validated.model_dump(mode="json"), output.model_dump(mode="json")


REGISTRY: dict[str, ToolDefinition] = {
    item.name: item
    for item in (
        ToolDefinition(
            "get_professional_profile",
            "Return approved public profile facts and evidence limits.",
            NoArguments,
            profile,
        ),
        ToolDefinition(
            "search_projects",
            "Search public case study editorial scopes, without claiming verified implementation.",
            ProjectSearch,
            search_projects,
        ),
        ToolDefinition(
            "get_project_details",
            "Return a case study draft's topic scope and evidence status.",
            ProjectDetails,
            get_project_details,
        ),
        ToolDefinition(
            "get_technical_skills", "Return owner-supplied skill areas.", NoArguments, skills
        ),
        ToolDefinition(
            "search_knowledge_base",
            "Search approved public portfolio excerpts.",
            KnowledgeSearch,
            search_knowledge_base,
        ),
        ToolDefinition(
            "calculate_invoice_totals",
            "Calculate a synthetic INR line total and tax using Decimal.",
            InvoiceCalculation,
            calculate_invoice_totals,
        ),
        ToolDefinition(
            "simulate_accounting_entries",
            "Return a balanced synthetic double-entry example without posting it.",
            AccountingSimulation,
            simulate_accounting_entries,
        ),
        ToolDefinition(
            "get_public_github_summary",
            "Report whether an approved public GitHub profile is available.",
            NoArguments,
            github,
        ),
    )
}

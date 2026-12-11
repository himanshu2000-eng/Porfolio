"""Synthetic, educational accounting ledger. No professional project code or data."""

from dataclasses import dataclass, field
from decimal import Decimal
from typing import Literal

CENT = Decimal("0.01")
ZERO = Decimal("0.00")
MAX_AMOUNT = Decimal("1000000.00")
MAX_DOCUMENTS = 40
MAX_PAYMENTS = 40

AccountCode = Literal["1000", "1100", "2000", "4000", "5000"]
DocumentKind = Literal["invoice", "bill"]
Account = tuple[AccountCode, str, str]
ACCOUNTS: tuple[Account, ...] = (
    ("1000", "Cash", "asset"),
    ("1100", "Accounts receivable", "asset"),
    ("2000", "Accounts payable", "liability"),
    ("4000", "Sales revenue", "income"),
    ("5000", "Operating expense", "expense"),
)
COUNTERPARTIES = {
    "invoice": ("Demo Customer A", "Demo Customer B"),
    "bill": ("Sample Vendor A", "Sample Vendor B"),
}


class AccountingError(ValueError):
    """An invalid demonstration operation."""


def money(value: Decimal) -> str:
    return f"{value:.2f}"


def valid_amount(value: Decimal) -> Decimal:
    if (
        not value.is_finite()
        or value <= ZERO
        or value > MAX_AMOUNT
        or value != value.quantize(CENT)
    ):
        raise AccountingError(
            "Amount must be positive INR, at most 1,000,000.00, with two decimals"
        )
    return value


@dataclass(frozen=True)
class Line:
    account: AccountCode
    debit: Decimal = ZERO
    credit: Decimal = ZERO


@dataclass(frozen=True)
class Entry:
    id: int
    source: str
    lines: tuple[Line, ...]

    def __post_init__(self) -> None:
        if len(self.lines) < 2 or any(
            line.account not in {account[0] for account in ACCOUNTS}
            or (line.debit > ZERO) == (line.credit > ZERO)
            or line.debit < ZERO
            or line.credit < ZERO
            or line.debit != line.debit.quantize(CENT)
            or line.credit != line.credit.quantize(CENT)
            for line in self.lines
        ):
            raise AccountingError("Invalid journal lines")
        if sum((line.debit for line in self.lines), ZERO) != sum(
            (line.credit for line in self.lines), ZERO
        ):
            raise AccountingError("Journal entry is not balanced")


@dataclass
class Document:
    id: int
    kind: DocumentKind
    counterparty: str
    amount: Decimal
    state: Literal["draft", "confirmed"] = "draft"
    paid: Decimal = ZERO

    @property
    def outstanding(self) -> Decimal:
        return self.amount - self.paid

    @property
    def payment_status(self) -> str:
        if self.state == "draft":
            return "not posted"
        if self.paid == ZERO:
            return "unpaid"
        return "paid" if self.outstanding == ZERO else "partially paid"


@dataclass(frozen=True)
class Allocation:
    document_id: int
    amount: Decimal


@dataclass(frozen=True)
class Payment:
    id: int
    kind: DocumentKind
    amount: Decimal
    allocations: tuple[Allocation, ...]


@dataclass
class Ledger:
    documents: list[Document] = field(default_factory=list)
    payments: list[Payment] = field(default_factory=list)
    entries: list[Entry] = field(default_factory=list)

    def create_document(self, kind: DocumentKind, counterparty: str, amount: Decimal) -> Document:
        valid_amount(amount)
        if counterparty not in COUNTERPARTIES[kind]:
            raise AccountingError("Use a listed synthetic counterparty")
        if len(self.documents) >= MAX_DOCUMENTS:
            raise AccountingError("Document limit reached; reset the demonstration")
        document = Document(len(self.documents) + 1, kind, counterparty, amount)
        self.documents.append(document)
        return document

    def confirm(self, document_id: int) -> Document:
        document = self._document(document_id)
        if document.state != "draft":
            raise AccountingError("Only draft documents can be confirmed")
        amount = document.amount
        lines = (
            (Line("1100", debit=amount), Line("4000", credit=amount))
            if document.kind == "invoice"
            else (Line("5000", debit=amount), Line("2000", credit=amount))
        )
        entry = Entry(len(self.entries) + 1, f"{document.kind} {document.id} confirmed", lines)
        self.entries.append(entry)
        document.state = "confirmed"
        return document

    def register_payment(self, kind: DocumentKind, allocations: tuple[Allocation, ...]) -> Payment:
        if len(self.payments) >= MAX_PAYMENTS:
            raise AccountingError("Payment limit reached; reset the demonstration")
        if not allocations or len(allocations) > 20:
            raise AccountingError("Select 1 to 20 documents for a payment")
        if len({allocation.document_id for allocation in allocations}) != len(allocations):
            raise AccountingError("A document can appear only once in a payment")
        # Validate every allocation before mutating any document.
        documents: list[Document] = []
        for allocation in allocations:
            valid_amount(allocation.amount)
            document = self._document(allocation.document_id)
            if document.kind != kind or document.state != "confirmed":
                raise AccountingError("Payments require confirmed documents of the same kind")
            if allocation.amount > document.outstanding:
                raise AccountingError("Allocation exceeds the outstanding balance")
            documents.append(document)
        amount = sum((allocation.amount for allocation in allocations), ZERO)
        valid_amount(amount)
        lines = (
            (Line("1000", debit=amount), Line("1100", credit=amount))
            if kind == "invoice"
            else (Line("2000", debit=amount), Line("1000", credit=amount))
        )
        payment = Payment(len(self.payments) + 1, kind, amount, allocations)
        entry = Entry(len(self.entries) + 1, f"{kind} payment {payment.id}", lines)
        for document, allocation in zip(documents, allocations, strict=True):
            document.paid += allocation.amount
        self.payments.append(payment)
        self.entries.append(entry)
        return payment

    def _document(self, document_id: int) -> Document:
        document = next((item for item in self.documents if item.id == document_id), None)
        if document is None:
            raise AccountingError("Document not found")
        return document

    def snapshot(self) -> dict[str, object]:
        movements = {code: ZERO for code, _, _ in ACCOUNTS}
        for entry in self.entries:
            for line in entry.lines:
                movements[line.account] += line.debit - line.credit
        trial = [
            {
                "code": code,
                "name": name,
                "type": kind,
                "debit": money(max(balance, ZERO)),
                "credit": money(max(-balance, ZERO)),
            }
            for code, name, kind in ACCOUNTS
            for balance in (movements[code],)
        ]
        debit_total = sum((Decimal(row["debit"]) for row in trial), ZERO)
        credit_total = sum((Decimal(row["credit"]) for row in trial), ZERO)
        if debit_total != credit_total:
            raise AccountingError("Trial balance is not balanced")
        revenue = -movements["4000"]
        expenses = movements["5000"]
        return {
            "currency": "INR",
            "educational": True,
            "accounts": [
                {"code": code, "name": name, "type": kind} for code, name, kind in ACCOUNTS
            ],
            "counterparties": COUNTERPARTIES,
            "documents": [
                {
                    "id": d.id,
                    "kind": d.kind,
                    "counterparty": d.counterparty,
                    "amount": money(d.amount),
                    "state": d.state,
                    "paid": money(d.paid),
                    "outstanding": money(d.outstanding),
                    "payment_status": d.payment_status,
                }
                for d in self.documents
            ],
            "payments": [
                {
                    "id": p.id,
                    "kind": p.kind,
                    "amount": money(p.amount),
                    "allocations": [
                        {"document_id": a.document_id, "amount": money(a.amount)}
                        for a in p.allocations
                    ],
                }
                for p in self.payments
            ],
            "journal": [
                {
                    "id": e.id,
                    "source": e.source,
                    "debit_total": money(sum((line.debit for line in e.lines), ZERO)),
                    "credit_total": money(sum((line.credit for line in e.lines), ZERO)),
                    "lines": [
                        {
                            "account": line.account,
                            "debit": money(line.debit),
                            "credit": money(line.credit),
                        }
                        for line in e.lines
                    ],
                }
                for e in self.entries
            ],
            "trial_balance": trial,
            "trial_totals": {"debit": money(debit_total), "credit": money(credit_total)},
            "profit_loss": {
                "revenue": money(revenue),
                "expenses": money(expenses),
                "net": money(revenue - expenses),
            },
            "receivable": money(movements["1100"]),
            "payable": money(-movements["2000"]),
        }


def sample_ledger(name: Literal["partial", "reconciliation"]) -> Ledger:
    ledger = Ledger()
    if name == "partial":
        invoice = ledger.create_document("invoice", "Demo Customer A", Decimal("1250.50"))
        ledger.confirm(invoice.id)
        ledger.register_payment("invoice", (Allocation(invoice.id, Decimal("400.25")),))
        bill = ledger.create_document("bill", "Sample Vendor A", Decimal("300.00"))
        ledger.confirm(bill.id)
    else:
        first = ledger.create_document("invoice", "Demo Customer A", Decimal("100.10"))
        second = ledger.create_document("invoice", "Demo Customer B", Decimal("200.20"))
        ledger.confirm(first.id)
        ledger.confirm(second.id)
        ledger.register_payment(
            "invoice",
            (Allocation(first.id, Decimal("50.05")), Allocation(second.id, Decimal("75.15"))),
        )
        ledger.register_payment(
            "invoice",
            (Allocation(first.id, Decimal("50.05")), Allocation(second.id, Decimal("125.05"))),
        )
    return ledger

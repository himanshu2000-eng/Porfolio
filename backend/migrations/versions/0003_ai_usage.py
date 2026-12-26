"""Shared daily AI admission and token counters.

Revision ID: 0003_ai_usage
Revises: 0002_rag_chunks
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0003_ai_usage"
down_revision: str | None = "0002_rag_chunks"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("""
        CREATE TABLE ai_daily_usage (
          usage_date date NOT NULL,
          client_hash text NOT NULL,
          requests integer NOT NULL DEFAULT 0,
          tokens integer NOT NULL DEFAULT 0,
          PRIMARY KEY (usage_date, client_hash)
        )
    """)


def downgrade() -> None:
    op.execute("DROP TABLE ai_daily_usage")

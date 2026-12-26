"""Rebuild incompatible Gemini vectors for 384-dimensional local embeddings."""

from collections.abc import Sequence

from alembic import op

revision: str = "0004_local_embeddings"
down_revision: str | None = "0003_ai_usage"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("DELETE FROM portfolio_rag_chunks")
    op.execute("ALTER TABLE portfolio_rag_chunks ALTER COLUMN embedding TYPE vector(384)")


def downgrade() -> None:
    op.execute("DELETE FROM portfolio_rag_chunks")
    op.execute("ALTER TABLE portfolio_rag_chunks ALTER COLUMN embedding TYPE vector(256)")

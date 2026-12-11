"""Approved portfolio retrieval chunks with pgvector embeddings.

Revision ID: 0002_rag_chunks
Revises: 0001_baseline
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0002_rag_chunks"
down_revision: str | None = "0001_baseline"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")
    op.execute("""
        CREATE TABLE portfolio_rag_chunks (
          id text PRIMARY KEY,
          source_id text NOT NULL,
          title text NOT NULL,
          source_path text NOT NULL,
          content text NOT NULL,
          embedding_model text NOT NULL,
          embedding vector(256) NOT NULL,
          corpus_version text NOT NULL
        )
    """)
    op.execute("CREATE INDEX portfolio_rag_chunks_source_idx ON portfolio_rag_chunks (source_id)")


def downgrade() -> None:
    op.execute("DROP TABLE portfolio_rag_chunks")

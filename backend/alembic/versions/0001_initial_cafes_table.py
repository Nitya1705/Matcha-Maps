"""Initial cafes table

Revision ID: 0001_initial_cafes_table
Revises:
Create Date: 2026-12-15
"""
from alembic import op
import sqlalchemy as sa


revision = "0001_initial_cafes_table"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "cafes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=150), nullable=False),
        sa.Column("city", sa.String(length=100), nullable=False),
        sa.Column("address", sa.String(length=300), nullable=True),
        sa.Column("categories", sa.JSON(), nullable=False),
        sa.Column("description", sa.String(length=500), nullable=True),
        sa.Column("price_range", sa.String(length=20), nullable=True),
        sa.Column("rating", sa.Float(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_cafes_id", "cafes", ["id"], unique=False)
    op.create_index("ix_cafes_city", "cafes", ["city"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_cafes_city", table_name="cafes")
    op.drop_index("ix_cafes_id", table_name="cafes")
    op.drop_table("cafes")

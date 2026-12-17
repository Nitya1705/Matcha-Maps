"""Extend cafes schema for frontend parity and Phase 5 readiness

Revision ID: 0002_extend_cafes_schema
Revises: 0001_initial_cafes_table
Create Date: 2026-12-15
"""
from alembic import op
import sqlalchemy as sa


revision = "0002_extend_cafes_schema"
down_revision = "0001_initial_cafes_table"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("cafes") as batch_op:
        batch_op.add_column(sa.Column("slug", sa.String(length=180), nullable=True))
        batch_op.add_column(sa.Column("area", sa.String(length=200), nullable=True))
        batch_op.add_column(sa.Column("latitude", sa.Float(), nullable=True))
        batch_op.add_column(sa.Column("longitude", sa.Float(), nullable=True))
        batch_op.add_column(
            sa.Column("vibes", sa.JSON(), nullable=False, server_default=sa.text("'[]'"))
        )
        batch_op.add_column(sa.Column("tag", sa.String(length=120), nullable=True))
        batch_op.add_column(sa.Column("image_url", sa.String(length=500), nullable=True))
        batch_op.add_column(
            sa.Column("gallery", sa.JSON(), nullable=False, server_default=sa.text("'[]'"))
        )
        batch_op.add_column(sa.Column("opening_hours", sa.String(length=250), nullable=True))
        batch_op.add_column(sa.Column("amenities", sa.JSON(), nullable=True))
        batch_op.add_column(
            sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.false())
        )
        batch_op.add_column(
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                nullable=False,
                server_default=sa.func.now(),
            )
        )
        batch_op.add_column(
            sa.Column(
                "updated_at",
                sa.DateTime(timezone=True),
                nullable=False,
                server_default=sa.func.now(),
            )
        )
        batch_op.create_index("ix_cafes_slug", ["slug"], unique=True)
        batch_op.create_index("ix_cafes_latitude", ["latitude"], unique=False)
        batch_op.create_index("ix_cafes_longitude", ["longitude"], unique=False)


def downgrade() -> None:
    with op.batch_alter_table("cafes") as batch_op:
        batch_op.drop_index("ix_cafes_longitude")
        batch_op.drop_index("ix_cafes_latitude")
        batch_op.drop_index("ix_cafes_slug")
        batch_op.drop_column("updated_at")
        batch_op.drop_column("created_at")
        batch_op.drop_column("is_verified")
        batch_op.drop_column("amenities")
        batch_op.drop_column("opening_hours")
        batch_op.drop_column("gallery")
        batch_op.drop_column("image_url")
        batch_op.drop_column("tag")
        batch_op.drop_column("vibes")
        batch_op.drop_column("longitude")
        batch_op.drop_column("latitude")
        batch_op.drop_column("area")
        batch_op.drop_column("slug")

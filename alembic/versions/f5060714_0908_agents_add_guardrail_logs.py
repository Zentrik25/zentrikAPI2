"""agents: add guardrail_logs table

Revision ID: f5060714_0908
Revises: f5060713_0907
Create Date: 2026-05-19 08:00:00.000000
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "f5060714_0908"
down_revision: Union[str, None] = "f5060713_0907"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "guardrail_logs",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "tenant_id",
            sa.Uuid(),
            sa.ForeignKey("tenants.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        ),
        sa.Column("agent_id", sa.Uuid(), nullable=True, index=True),
        sa.Column("conversation_id", sa.Uuid(), nullable=True, index=True),
        sa.Column("inbound_wamid", sa.String(256), nullable=True),
        sa.Column("action", sa.String(32), nullable=False, index=True),
        sa.Column("flags", sa.JSON(), nullable=False, server_default="[]"),
        sa.Column("reason", sa.String(500), nullable=True),
        sa.Column("customer_message_preview", sa.String(200), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            index=True,
        ),
    )


def downgrade() -> None:
    op.drop_table("guardrail_logs")

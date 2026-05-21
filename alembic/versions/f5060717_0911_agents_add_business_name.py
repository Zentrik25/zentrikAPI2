"""agents: add business_name column to separate agent persona from company name

Revision ID: f5060717_0911
Revises: f5060716_0910
Create Date: 2026-05-19 12:00:00.000000
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "f5060717_0911"
down_revision: Union[str, None] = "f5060716_0910"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "agents",
        sa.Column("business_name", sa.String(200), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("agents", "business_name")

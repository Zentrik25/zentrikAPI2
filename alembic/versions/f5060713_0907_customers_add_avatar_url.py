"""customers: add avatar_url to customer_profiles

Revision ID: f5060713_0907
Revises: f5060712_0906
Create Date: 2026-05-09 00:00:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "f5060713_0907"
down_revision: Union[str, None] = "f5060712_0906"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("customer_profiles", sa.Column("avatar_url", sa.String(1024), nullable=True))


def downgrade() -> None:
    op.drop_column("customer_profiles", "avatar_url")

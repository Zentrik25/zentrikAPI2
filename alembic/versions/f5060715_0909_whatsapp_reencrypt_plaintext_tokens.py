"""whatsapp: re-encrypt any remaining plaintext access tokens

Revision ID: f5060715_0909
Revises: f5060714_0908
Create Date: 2026-05-19 09:30:00.000000

connect_manual.py was storing tokens without calling encrypt_token(), so tokens
saved after the initial migration are still plaintext. This migration detects
plaintext tokens (failed decrypt = not encrypted) and encrypts them.
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "f5060715_0909"
down_revision: Union[str, None] = "f5060714_0908"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

_TABLES = ("whatsapp_configs", "onboarding_sessions")


def _encrypt_plaintext_tokens(encrypt: bool) -> None:
    from app.shared.kernel.security import decrypt_token, encrypt_token

    conn = op.get_bind()
    for table in _TABLES:
        try:
            rows = conn.execute(
                sa.text(
                    f"SELECT id, access_token_encrypted FROM {table} "
                    "WHERE access_token_encrypted IS NOT NULL"
                )
            ).fetchall()
        except Exception:
            continue

        for row in rows:
            token = row[1]
            if encrypt:
                try:
                    decrypt_token(token)
                    continue  # already encrypted
                except Exception:
                    pass
                new_value = encrypt_token(token)
            else:
                try:
                    new_value = decrypt_token(token)
                except Exception:
                    continue

            conn.execute(
                sa.text(
                    f"UPDATE {table} SET access_token_encrypted = :val WHERE id = :id"
                ),
                {"val": new_value, "id": row[0]},
            )


def upgrade() -> None:
    _encrypt_plaintext_tokens(encrypt=True)


def downgrade() -> None:
    _encrypt_plaintext_tokens(encrypt=False)

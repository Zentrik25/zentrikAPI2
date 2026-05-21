from app.shared.db.base import Base, TenantMixin, TimestampMixin

# Import all ORM models here so Alembic autogenerate can discover them.
# Each import registers the model's table with Base.metadata.
import app.modules.billing.domain.models  # noqa: F401

__all__ = ["Base", "TimestampMixin", "TenantMixin"]

from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.bootstrap.exception_handlers import register_exception_handlers
from app.bootstrap.lifespan import lifespan
from app.bootstrap.middleware import register_middleware
from app.bootstrap.routing import register_routes
from app.shared.kernel.config import settings

_STATIC_DIR = os.path.join(os.path.dirname(__file__), "..", "static")


def create_app() -> FastAPI:
    """Build and return the configured FastAPI application instance.

    This is the single composition root for the entire application.
    Every module is wired here — middleware, exception handlers, and
    route registration.
    """
    app = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        debug=settings.debug,
        lifespan=lifespan,
        docs_url="/docs" if settings.debug else None,
        redoc_url="/redoc" if settings.debug else None,
    )

    register_middleware(app)
    register_exception_handlers(app)
    register_routes(app)

    os.makedirs(os.path.join(_STATIC_DIR, "uploads", "avatars"), exist_ok=True)
    app.mount("/static", StaticFiles(directory=_STATIC_DIR), name="static")

    return app

"""FastAPI application entry point — Resume AI Agent."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.core.storage.database import init_db
from app.api.error_handlers import register_error_handlers
from app.api.routes import resume, ai, ats, match, export_


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Global error handlers
    register_error_handlers(app)

    # Routes
    app.include_router(resume.router, prefix="/api", tags=["Resume"])
    app.include_router(ai.router, prefix="/api/ai", tags=["AI"])
    app.include_router(ats.router, prefix="/api/ats", tags=["ATS"])
    app.include_router(match.router, prefix="/api/match", tags=["Match"])
    app.include_router(export_.router, prefix="/api/export", tags=["Export"])

    @app.get("/api/health")
    async def health():
        return {
            "status": "ok",
            "version": "0.1.0",
            "ai_ready": settings.anthropic_api_key != "" or settings.openai_api_key != "",
        }

    return app


app = create_app()

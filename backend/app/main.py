"""FastAPI entrypoint for LifeSync AI — Stage 1 Unified Inbox."""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers import conversations, health, labels, search, sources
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    if settings.AUTO_SEED:
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "LifeSync AI — Stage 1 Unified Messaging Interface API. "
        "Provides sample datasets, source filtering, cross-platform search, labels, "
        "and persistent message storage ready for PostgreSQL."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_PREFIX = "/api/v1"
app.include_router(health.router, prefix=API_PREFIX)
app.include_router(sources.router, prefix=API_PREFIX)
app.include_router(labels.router, prefix=API_PREFIX)
app.include_router(conversations.router, prefix=API_PREFIX)
app.include_router(search.router, prefix=API_PREFIX)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "service": settings.APP_NAME,
        "stage": f"Stage {settings.CURRENT_STAGE}: {settings.STAGE_NAME}",
        "docs": "/docs",
        "health": f"{API_PREFIX}/health",
    }

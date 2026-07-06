"""FastAPI dependencies for route handlers."""

from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends

from app.core.storage.database import get_db
from app.core.ai.agent import get_agent, AgentOrchestrator


async def get_db_session() -> AsyncSession:
    async for session in get_db():
        yield session


async def get_ai_agent() -> AgentOrchestrator:
    return get_agent()

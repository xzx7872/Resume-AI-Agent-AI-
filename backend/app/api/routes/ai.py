"""AI Agent API routes with SSE streaming support."""

import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db_session, get_ai_agent
from app.core.ai.agent import AgentOrchestrator
from app.core.ai.json_parser import extract_json
from app.models.resume import Resume

router = APIRouter()


class OptimizeRequest(BaseModel):
    section_content: str
    section_type: str  # "summary", "experience", "education", "skills"
    model: str | None = None


class ChatRequest(BaseModel):
    resume_id: str
    message: str
    history: list[dict] = []
    model: str | None = None


class ModelsResponse(BaseModel):
    models: list[str]
    default: str


@router.get("/models", response_model=ModelsResponse)
async def list_models(agent: AgentOrchestrator = Depends(get_ai_agent)):
    return ModelsResponse(
        models=agent.available_models,
        default="claude-sonnet-5",
    )


@router.post("/optimize")
async def optimize_section(
    req: OptimizeRequest,
    agent: AgentOrchestrator = Depends(get_ai_agent),
):
    """Optimize a single resume section. Returns {optimized, changes, scores}."""
    if not agent.is_ready:
        raise HTTPException(status_code=503, detail="No AI provider configured")

    response = await agent.optimize_section(
        section_content=req.section_content,
        section_type=req.section_type,
        model=req.model,
    )
    # Try to parse JSON from response
    try:
        result = extract_json(response.content)
        return {
            **result,
            "model_used": response.model,
            "tokens_used": response.tokens_input + response.tokens_output,
        }
    except json.JSONDecodeError:
        return {
            "optimized_text": response.content,
            "changes": [],
            "model_used": response.model,
            "tokens_used": response.tokens_input + response.tokens_output,
        }


@router.post("/chat")
async def chat_stream(
    req: ChatRequest,
    db: AsyncSession = Depends(get_db_session),
    agent: AgentOrchestrator = Depends(get_ai_agent),
):
    """Stream an AI chat conversation with resume context."""
    if not agent.is_ready:
        raise HTTPException(status_code=503, detail="No AI provider configured")

    resume = await db.get(Resume, req.resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    # Build resume context text
    sections_text = "\n".join(
        f"[{s['title']}]\n{s['content']}" for s in (resume.sections or [])
    )
    resume_context = f"{resume.personal_info.get('name', '')}\n{sections_text}"

    async def event_generator():
        async for token in agent.chat_stream(
            resume_context=resume_context,
            messages=req.history + [{"role": "user", "content": req.message}],
            model=req.model,
        ):
            yield f"data: {json.dumps({'token': token})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )

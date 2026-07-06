"""Job Match API routes."""

import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db_session, get_ai_agent
from app.core.ai.agent import AgentOrchestrator
from app.core.ai.json_parser import extract_json
from app.models.resume import Resume
from app.models.analysis import Analysis, AnalysisType

router = APIRouter()


class MatchRequest(BaseModel):
    resume_id: str
    job_description: str
    model: str | None = None


@router.post("/analyze")
async def analyze_match(
    req: MatchRequest,
    db: AsyncSession = Depends(get_db_session),
    agent: AgentOrchestrator = Depends(get_ai_agent),
):
    """Match resume against a job description."""
    if not agent.is_ready:
        raise HTTPException(status_code=503, detail="No AI provider configured")

    resume = await db.get(Resume, req.resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    sections_text = "\n\n".join(
        f"## {s['title']}\n{s['content']}" for s in (resume.sections or [])
    )
    personal = resume.personal_info or {}
    full_text = f"{personal.get('name', '')}\n{sections_text}"

    response = await agent.match_job(
        resume_text=full_text,
        job_description=req.job_description,
        model=req.model,
    )

    try:
        result = extract_json(response.content)
    except json.JSONDecodeError:
        result = {"raw_analysis": response.content, "match_score": None}

    analysis = Analysis(
        resume_id=resume.id,
        type=AnalysisType.match,
        input_data={"job_description": req.job_description[:2000]},
        result=result,
        model_used=response.model,
        tokens_used=response.tokens_input + response.tokens_output,
    )
    db.add(analysis)
    await db.commit()

    return {
        **result,
        "model_used": response.model,
        "tokens_used": response.tokens_input + response.tokens_output,
    }

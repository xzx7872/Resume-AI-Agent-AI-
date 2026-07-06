"""Resume CRUD API routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.deps import get_db_session
from app.models.resume import Resume
from app.core.resume.models import (
    ResumeCreate,
    ResumeUpdate,
    ResumeResponse,
    ResumeBrief,
)

router = APIRouter()


@router.post("/resumes", response_model=ResumeResponse, status_code=201)
async def create_resume(data: ResumeCreate, db: AsyncSession = Depends(get_db_session)):
    resume = Resume(
        title=data.title,
        personal_info=data.personal_info.model_dump(),
        sections=[s.model_dump() for s in data.sections],
        template_id=data.template_id,
    )
    db.add(resume)
    await db.commit()
    await db.refresh(resume)
    return _to_response(resume)


@router.get("/resumes", response_model=list[ResumeBrief])
async def list_resumes(db: AsyncSession = Depends(get_db_session)):
    result = await db.execute(
        select(Resume).order_by(Resume.updated_at.desc())
    )
    resumes = result.scalars().all()
    return [
        ResumeBrief(
            id=r.id,
            title=r.title,
            ats_score=r.ats_score,
            updated_at=r.updated_at,
        )
        for r in resumes
    ]


@router.get("/resumes/{resume_id}", response_model=ResumeResponse)
async def get_resume(resume_id: str, db: AsyncSession = Depends(get_db_session)):
    resume = await db.get(Resume, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return _to_response(resume)


@router.put("/resumes/{resume_id}", response_model=ResumeResponse)
async def update_resume(
    resume_id: str,
    data: ResumeUpdate,
    db: AsyncSession = Depends(get_db_session),
):
    resume = await db.get(Resume, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    if data.title is not None:
        resume.title = data.title
    if data.personal_info is not None:
        resume.personal_info = data.personal_info.model_dump()
    if data.sections is not None:
        resume.sections = [s.model_dump() for s in data.sections]
    if data.template_id is not None:
        resume.template_id = data.template_id

    await db.commit()
    await db.refresh(resume)
    return _to_response(resume)


@router.delete("/resumes/{resume_id}", status_code=204)
async def delete_resume(resume_id: str, db: AsyncSession = Depends(get_db_session)):
    resume = await db.get(Resume, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    await db.delete(resume)
    await db.commit()


def _to_response(r: Resume) -> ResumeResponse:
    return ResumeResponse(
        id=r.id,
        title=r.title,
        personal_info=r.personal_info,
        sections=r.sections,
        template_id=r.template_id,
        ats_score=r.ats_score,
        created_at=r.created_at,
        updated_at=r.updated_at,
    )

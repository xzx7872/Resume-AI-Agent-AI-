"""Pydantic schemas for Resume API."""

from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional


# ── Personal Info ──
class PersonalInfo(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    linkedin: str = ""
    website: str = ""
    location: str = ""


# ── Resume Section ──
class ResumeSection(BaseModel):
    type: str  # "summary", "experience", "education", "skills", "projects", "custom"
    title: str
    content: str
    order: int = 0


# ── Resume CRUD ──
class ResumeCreate(BaseModel):
    title: str = "Untitled Resume"
    personal_info: PersonalInfo = Field(default_factory=PersonalInfo)
    sections: list[ResumeSection] = Field(default_factory=list)
    template_id: str = "modern"


class ResumeUpdate(BaseModel):
    title: Optional[str] = None
    personal_info: Optional[PersonalInfo] = None
    sections: Optional[list[ResumeSection]] = None
    template_id: Optional[str] = None


class ResumeResponse(BaseModel):
    id: str
    title: str
    personal_info: PersonalInfo
    sections: list[ResumeSection]
    template_id: str
    ats_score: Optional[int]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ResumeBrief(BaseModel):
    id: str
    title: str
    ats_score: Optional[int]
    updated_at: datetime

    model_config = {"from_attributes": True}

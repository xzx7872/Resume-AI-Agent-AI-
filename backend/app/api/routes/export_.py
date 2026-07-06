"""Export API routes (placeholder for PDF/DOCX generation)."""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db_session
from app.models.resume import Resume

router = APIRouter()


@router.get("/{resume_id}/pdf")
async def export_pdf(resume_id: str, db: AsyncSession = Depends(get_db_session)):
    """Export resume as PDF. Placeholder — returns HTML for now."""
    resume = await db.get(Resume, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    # Build a simple HTML resume
    sections_html = "".join(
        f'<section><h2>{s["title"]}</h2><p>{s["content"]}</p></section>'
        for s in (resume.sections or [])
    )
    personal = resume.personal_info or {}
    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>{resume.title}</title>
<style>
  body {{ font-family: 'Segoe UI', system-ui, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; color: #1a1a1a; }}
  h1 {{ font-size: 28px; margin-bottom: 4px; }}
  .contact {{ color: #666; margin-bottom: 24px; }}
  h2 {{ font-size: 18px; border-bottom: 2px solid #2563eb; padding-bottom: 4px; margin-top: 24px; }}
  p {{ line-height: 1.6; white-space: pre-wrap; }}
</style></head>
<body>
  <h1>{personal.get('name', resume.title)}</h1>
  <div class="contact">{personal.get('email', '')} | {personal.get('phone', '')} | {personal.get('linkedin', '')}</div>
  {sections_html}
</body></html>"""
    return HTMLResponse(content=html)

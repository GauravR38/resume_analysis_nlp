from __future__ import annotations
import json
import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel

from app.utils.parser import extract_text, split_sections
from app.services.ats import compute_ats, section_scores
from app.services.rewrite import rewrite_text
from app.models.db import SessionLocal, Analysis

log = logging.getLogger(__name__)
router = APIRouter()

MAX_BYTES = 5 * 1024 * 1024  # 5 MB


class AnalyzeTextRequest(BaseModel):
    resume_text: str
    job_description: str


def _analyze(resume_text: str, jd: str, filename: str = "") -> dict:
    if len(resume_text.strip()) < 30:
        raise HTTPException(400, "Resume text too short.")
    if len(jd.strip()) < 20:
        raise HTTPException(400, "Job description too short.")

    sections = split_sections(resume_text)
    ats = compute_ats(resume_text, jd)
    sec = section_scores(sections, jd)
    rewrite = rewrite_text(resume_text)

    payload = {
        **ats,
        "section_scores": sec,
        "sections": sections,
        "rewrite": rewrite,
        "filename": filename,
    }

    with SessionLocal() as s:
        a = Analysis(
            filename=filename,
            ats_score=ats["ats_score"],
            semantic_similarity=ats["semantic_similarity"],
            skill_match=ats["skill_match"],
            keyword_coverage=ats["keyword_coverage"],
            resume_text=resume_text[:20000],
            jd_text=jd[:20000],
            payload_json=json.dumps(payload),
        )
        s.add(a); s.commit(); s.refresh(a)
        payload["id"] = a.id
    return payload


@router.post("/analyze_resume")
async def analyze_resume(
    job_description: str = Form(...),
    resume_text: str | None = Form(None),
    file: UploadFile | None = File(None),
):
    text = (resume_text or "").strip()
    fname = ""
    if file is not None:
        data = await file.read()
        if len(data) > MAX_BYTES:
            raise HTTPException(400, "File too large (max 5MB).")
        fname = file.filename or ""
        text = extract_text(fname, data)
    if not text:
        raise HTTPException(400, "Provide a resume file or resume_text.")
    return _analyze(text, job_description, fname)


@router.post("/analyze_resume_text")
def analyze_resume_text(req: AnalyzeTextRequest):
    return _analyze(req.resume_text, req.job_description, "")

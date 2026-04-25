from __future__ import annotations
import json
from fastapi import APIRouter, HTTPException
from app.models.db import SessionLocal, Analysis

router = APIRouter()


@router.get("/history")
def list_history(limit: int = 50):
    with SessionLocal() as s:
        rows = s.query(Analysis).order_by(Analysis.created_at.desc()).limit(limit).all()
        return [
            {
                "id": r.id,
                "created_at": r.created_at.isoformat(),
                "filename": r.filename,
                "ats_score": r.ats_score,
                "semantic_similarity": r.semantic_similarity,
                "skill_match": r.skill_match,
                "keyword_coverage": r.keyword_coverage,
            }
            for r in rows
        ]


@router.get("/history/{analysis_id}")
def get_history(analysis_id: int):
    with SessionLocal() as s:
        a = s.get(Analysis, analysis_id)
        if not a:
            raise HTTPException(404, "not found")
        return {
            "id": a.id,
            "created_at": a.created_at.isoformat(),
            "filename": a.filename,
            "payload": json.loads(a.payload_json or "{}"),
        }

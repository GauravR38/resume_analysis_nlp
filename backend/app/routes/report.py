from __future__ import annotations
import os
import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from app.models.db import SessionLocal, Analysis
from app.services.report import build_report
from app.evaluation import evaluate
from data.sample_dataset import as_lists

router = APIRouter()


class ReportRequest(BaseModel):
    analysis_id: int
    include_model_comparison: bool = True


@router.post("/generate_report")
def generate_report(req: ReportRequest):
    with SessionLocal() as s:
        a = s.get(Analysis, req.analysis_id)
        if not a:
            raise HTTPException(404, "analysis not found")
        payload = json.loads(a.payload_json or "{}")
    if req.include_model_comparison:
        try:
            payload["model_comparison"] = evaluate(*as_lists())
        except Exception as e:  # noqa: BLE001
            payload["model_comparison_error"] = str(e)

    out = f"reports/report_{req.analysis_id}.pdf"
    build_report(out, payload)
    if not os.path.exists(out):
        raise HTTPException(500, "report generation failed")
    return FileResponse(out, filename=f"resume_report_{req.analysis_id}.pdf", media_type="application/pdf")

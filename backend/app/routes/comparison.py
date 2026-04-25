from __future__ import annotations
import json
import logging
from fastapi import APIRouter
from app.evaluation import evaluate
from app.models.db import SessionLocal, ModelRun
from data.sample_dataset import as_lists

log = logging.getLogger(__name__)
router = APIRouter()

_cache: dict | None = None


@router.get("/model-comparison")
def model_comparison(refresh: bool = False):
    global _cache
    if _cache and not refresh:
        return _cache
    resumes, jds, labels = as_lists()
    result = evaluate(resumes, jds, labels)
    with SessionLocal() as s:
        m = ModelRun(
            baseline_accuracy=result["baseline_accuracy"],
            semantic_accuracy=result["semantic_accuracy"],
            payload_json=json.dumps(result),
        )
        s.add(m); s.commit()
    _cache = result
    return result

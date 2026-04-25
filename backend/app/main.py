from __future__ import annotations
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models.db import init_db
from app.routes.analyze import router as analyze_router
from app.routes.rewrite import router as rewrite_router
from app.routes.report import router as report_router
from app.routes.comparison import router as comparison_router
from app.routes.history import router as history_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("resume-intel")

app = FastAPI(title="Resume Intelligence API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten in production
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup():
    init_db()
    log.info("DB initialised.")


@app.get("/health")
def health():
    return {"status": "ok"}


# Mount routes both at root and under /api for convenience
for r in (analyze_router, rewrite_router, report_router, comparison_router, history_router):
    app.include_router(r)
    app.include_router(r, prefix="/api")

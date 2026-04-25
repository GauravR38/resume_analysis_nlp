from fastapi import APIRouter
from pydantic import BaseModel
from app.services.rewrite import rewrite_text

router = APIRouter()


class RewriteRequest(BaseModel):
    text: str


@router.post("/rewrite")
def rewrite_endpoint(req: RewriteRequest):
    return rewrite_text(req.text)

"""Resume parsing: extract text and sections from PDF/DOCX/TXT."""
from __future__ import annotations
import io
import re
import logging

log = logging.getLogger(__name__)

SECTION_HEADERS = {
    "skills": ["skills", "technical skills", "core competencies"],
    "experience": ["experience", "work experience", "professional experience", "employment"],
    "projects": ["projects", "personal projects", "academic projects"],
    "education": ["education", "academic background", "qualifications"],
}


def extract_text(filename: str, data: bytes) -> str:
    name = (filename or "").lower()
    if name.endswith(".pdf"):
        from pdfminer.high_level import extract_text as pdf_extract
        return pdf_extract(io.BytesIO(data)) or ""
    if name.endswith(".docx"):
        from docx import Document
        doc = Document(io.BytesIO(data))
        return "\n".join(p.text for p in doc.paragraphs)
    # Fallback: treat as text
    try:
        return data.decode("utf-8", errors="ignore")
    except Exception:
        return ""


def split_sections(text: str) -> dict[str, str]:
    """Heuristic section splitter."""
    lines = text.splitlines()
    sections: dict[str, list[str]] = {k: [] for k in SECTION_HEADERS}
    sections["other"] = []
    current = "other"

    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        low = line.lower().rstrip(":")
        matched = None
        for key, variants in SECTION_HEADERS.items():
            if any(low == v or low.startswith(v + " ") for v in variants):
                matched = key
                break
        if matched:
            current = matched
            continue
        sections[current].append(line)

    return {k: "\n".join(v).strip() for k, v in sections.items()}

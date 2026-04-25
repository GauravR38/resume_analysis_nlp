"""Resume rewriting: detect weak phrases and suggest stronger verbs."""
from __future__ import annotations
import re

WEAK_TO_STRONG = {
    r"\bworked on\b": "developed",
    r"\bhelped with\b": "contributed to",
    r"\bresponsible for\b": "led",
    r"\bin charge of\b": "managed",
    r"\bassisted with\b": "supported",
    r"\bparticipated in\b": "delivered",
    r"\bhandled\b": "owned",
    r"\bmade\b": "built",
    r"\bdid\b": "executed",
    r"\bgot\b": "achieved",
    r"\btried to\b": "drove",
}


def rewrite_text(text: str) -> dict:
    suggestions: list[dict] = []
    rewritten = text
    for pattern, strong in WEAK_TO_STRONG.items():
        for m in re.finditer(pattern, text, flags=re.IGNORECASE):
            suggestions.append({
                "original": m.group(0),
                "suggested": strong,
                "position": m.start(),
            })
        rewritten = re.sub(pattern, strong, rewritten, flags=re.IGNORECASE)
    return {"rewritten": rewritten, "suggestions": suggestions, "weak_count": len(suggestions)}

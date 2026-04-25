"""ATS scoring + explainable feedback."""
from __future__ import annotations
from app.utils.skills import extract_skills, SKILL_DICTIONARY
from app.utils.text_pipeline import preprocess
from app.services.semantic import semantic_similarity


def keyword_coverage(resume_text: str, jd_text: str) -> tuple[float, list[str], list[str]]:
    jd_tokens = set(preprocess(jd_text).split())
    res_tokens = set(preprocess(resume_text).split())
    # only consider somewhat informative jd tokens
    candidate = {t for t in jd_tokens if len(t) > 2}
    if not candidate:
        return 0.0, [], []
    matched = sorted(candidate & res_tokens)
    missing = sorted(candidate - res_tokens)
    return len(matched) / len(candidate), matched[:50], missing[:50]


def compute_ats(resume_text: str, jd_text: str) -> dict:
    sim = semantic_similarity(resume_text, jd_text)

    res_skills = extract_skills(resume_text)
    jd_skills = extract_skills(jd_text)
    skill_match = (
        len(set(res_skills) & set(jd_skills)) / max(1, len(set(jd_skills)))
        if jd_skills else 0.0
    )

    coverage, matched_kw, missing_kw = keyword_coverage(resume_text, jd_text)

    # Weighted ATS score
    ats = 100 * (0.5 * sim + 0.3 * skill_match + 0.2 * coverage)
    ats = round(max(0.0, min(100.0, ats)), 1)

    return {
        "ats_score": ats,
        "semantic_similarity": round(sim * 100, 1),
        "skill_match": round(skill_match * 100, 1),
        "keyword_coverage": round(coverage * 100, 1),
        "matched_skills": sorted(set(res_skills) & set(jd_skills)),
        "missing_skills": sorted(set(jd_skills) - set(res_skills)),
        "resume_skills": res_skills,
        "jd_skills": jd_skills,
        "matched_keywords": matched_kw,
        "missing_keywords": missing_kw,
        "reasoning": _reasoning(ats, sim, skill_match, coverage, jd_skills, res_skills),
    }


def _reasoning(ats, sim, skill, cov, jd_skills, res_skills) -> list[str]:
    out = []
    out.append(f"Semantic similarity contributes 50% — scored {sim*100:.1f}%.")
    out.append(f"Skill match contributes 30% — {len(set(res_skills) & set(jd_skills))}/{len(set(jd_skills)) or 1} JD skills present.")
    out.append(f"Keyword coverage contributes 20% — {cov*100:.1f}% of JD keywords found.")
    if ats >= 80:
        out.append("Resume is highly aligned. Low ATS-rejection risk.")
    elif ats >= 60:
        out.append("Reasonable alignment. Add missing skills/keywords to improve.")
    else:
        out.append("High ATS-rejection risk. Significant gaps in skills and keywords.")
    return out


def section_scores(sections: dict[str, str], jd_text: str) -> dict[str, float]:
    out = {}
    for key in ("skills", "experience", "projects", "education"):
        text = sections.get(key) or ""
        if not text.strip():
            out[key] = 0.0
            continue
        out[key] = round(semantic_similarity(text, jd_text) * 100, 1)
    return out

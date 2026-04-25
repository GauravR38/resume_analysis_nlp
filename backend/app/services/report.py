"""PDF report generation using ReportLab."""
from __future__ import annotations
import os
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib import colors


def build_report(out_path: str, payload: dict) -> str:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    doc = SimpleDocTemplate(out_path, pagesize=letter, leftMargin=0.7*inch, rightMargin=0.7*inch, topMargin=0.7*inch, bottomMargin=0.7*inch)
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=styles["Title"], fontSize=22, leading=26)
    h2 = ParagraphStyle("h2", parent=styles["Heading2"], fontSize=14, textColor=colors.HexColor("#1f3b8a"))
    body = styles["BodyText"]

    flow = []
    flow.append(Paragraph("Resume Intelligence Report", h1))
    flow.append(Spacer(1, 12))

    flow.append(Paragraph("Scores", h2))
    rows = [
        ["ATS Score", f"{payload.get('ats_score', 0)} / 100"],
        ["Semantic Similarity", f"{payload.get('semantic_similarity', 0)} %"],
        ["Skill Match", f"{payload.get('skill_match', 0)} %"],
        ["Keyword Coverage", f"{payload.get('keyword_coverage', 0)} %"],
    ]
    t = Table(rows, colWidths=[2.4*inch, 2.0*inch])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (0,-1), colors.HexColor("#eef2ff")),
        ("BOX", (0,0), (-1,-1), 0.5, colors.grey),
        ("INNERGRID", (0,0), (-1,-1), 0.25, colors.lightgrey),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("PADDING", (0,0), (-1,-1), 6),
    ]))
    flow.append(t); flow.append(Spacer(1, 16))

    flow.append(Paragraph("Matched Skills", h2))
    flow.append(Paragraph(", ".join(payload.get("matched_skills") or []) or "—", body))
    flow.append(Spacer(1, 8))
    flow.append(Paragraph("Missing Skills", h2))
    flow.append(Paragraph(", ".join(payload.get("missing_skills") or []) or "—", body))
    flow.append(Spacer(1, 12))

    flow.append(Paragraph("Reasoning", h2))
    for r in payload.get("reasoning") or []:
        flow.append(Paragraph(f"• {r}", body))
    flow.append(Spacer(1, 12))

    rewrites = payload.get("rewrite") or {}
    if rewrites.get("suggestions"):
        flow.append(Paragraph("Rewrite Suggestions", h2))
        for s in rewrites["suggestions"][:30]:
            flow.append(Paragraph(f"• <i>{s['original']}</i> → <b>{s['suggested']}</b>", body))
        flow.append(Spacer(1, 12))

    cmp_ = payload.get("model_comparison")
    if cmp_:
        flow.append(PageBreak())
        flow.append(Paragraph("Model Comparison", h1))
        flow.append(Spacer(1, 8))
        rows = [
            ["Metric", "Baseline (TF-IDF + LR)", "Semantic (S-BERT)"],
            ["Accuracy", f"{cmp_['baseline']['accuracy']*100:.1f}%", f"{cmp_['semantic']['accuracy']*100:.1f}%"],
            ["Precision", f"{cmp_['baseline']['precision']*100:.1f}%", f"{cmp_['semantic']['precision']*100:.1f}%"],
            ["Recall", f"{cmp_['baseline']['recall']*100:.1f}%", f"{cmp_['semantic']['recall']*100:.1f}%"],
            ["F1", f"{cmp_['baseline']['f1']*100:.1f}%", f"{cmp_['semantic']['f1']*100:.1f}%"],
        ]
        t = Table(rows, colWidths=[1.5*inch, 2.2*inch, 2.2*inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0,0), (-1,0), colors.HexColor("#1f3b8a")),
            ("TEXTCOLOR", (0,0), (-1,0), colors.white),
            ("BOX", (0,0), (-1,-1), 0.5, colors.grey),
            ("INNERGRID", (0,0), (-1,-1), 0.25, colors.lightgrey),
            ("PADDING", (0,0), (-1,-1), 6),
        ]))
        flow.append(t)
        flow.append(Spacer(1, 8))
        flow.append(Paragraph(f"Better Model: <b>{cmp_['better_model'].capitalize()}</b>", body))

    doc.build(flow)
    return out_path

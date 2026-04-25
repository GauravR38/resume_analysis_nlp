"""Evaluation: compare baseline TF-IDF+LogReg vs Sentence-BERT semantic similarity."""
from __future__ import annotations
import logging
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

from app.baseline_model import train_baseline_model, predict_baseline_scores
from app.services.semantic import batch_semantic_similarity

log = logging.getLogger(__name__)


def _split(items: list, ratio: float = 0.7):
    n = max(1, int(len(items) * ratio))
    return items[:n], items[n:]


def evaluate(resumes: list[str], jds: list[str], labels: list[int], threshold: float = 0.3) -> dict:
    # Train/test split
    rs, js, ls = list(resumes), list(jds), list(labels)
    r_tr, r_te = _split(rs)
    j_tr, j_te = _split(js)
    l_tr, l_te = _split(ls)
    if not r_te:
        r_te, j_te, l_te = rs, js, ls  # tiny dataset fallback

    artifact = train_baseline_model(r_tr, j_tr, l_tr)

    base_scores = predict_baseline_scores(artifact, r_te, j_te)
    sem_scores = batch_semantic_similarity(r_te, j_te)
    
    base_preds = [1 if s >= threshold else 0 for s in base_scores]
    sem_preds = [1 if s >= threshold else 0 for s in sem_scores]

    def metrics(preds):
        return {
            "accuracy": float(accuracy_score(l_te, preds)),
            "precision": float(precision_score(l_te, preds, zero_division=0)),
            "recall": float(recall_score(l_te, preds, zero_division=0)),
            "f1": float(f1_score(l_te, preds, zero_division=0)),
        }

    base = metrics(base_preds)
    sem = metrics(sem_preds)
    better = "semantic" if sem["accuracy"] >= base["accuracy"] else "baseline"

    print("Model Comparison Results")
    print(f"Baseline Accuracy: {base['accuracy']*100:.1f}%")
    print(f"Semantic Accuracy: {sem['accuracy']*100:.1f}%")
    print(f"Better Model: {'Semantic Model' if better == 'semantic' else 'Baseline Model'}")

    return {
        "baseline": base,
        "semantic": sem,
        "baseline_accuracy": base["accuracy"],
        "semantic_accuracy": sem["accuracy"],
        "precision": {"baseline": base["precision"], "semantic": sem["precision"]},
        "recall": {"baseline": base["recall"], "semantic": sem["recall"]},
        "f1": {"baseline": base["f1"], "semantic": sem["f1"]},
        "better_model": better,
        "test_size": len(l_te),
    }

"""Baseline ML model: TF-IDF + Logistic Regression.

Trains on (resume, job_description, label) triples where label==1 means a good match.
Features = element-wise abs difference + product of TF-IDF vectors of the two texts,
which is a simple and strong baseline for semantic-textual-similarity classification.
"""
from __future__ import annotations
import os
import logging
from dataclasses import dataclass

import joblib
import numpy as np
from scipy.sparse import hstack
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

from app.utils.text_pipeline import preprocess

log = logging.getLogger(__name__)


@dataclass
class BaselineArtifact:
    vectorizer: TfidfVectorizer
    model: LogisticRegression


def _features(vec: TfidfVectorizer, resumes: list[str], jds: list[str]):
    a = vec.transform([preprocess(r) for r in resumes])
    b = vec.transform([preprocess(j) for j in jds])
    diff = abs(a - b)
    prod = a.multiply(b)
    return hstack([diff, prod]).tocsr()


def train_baseline_model(resumes: list[str], job_descriptions: list[str], labels: list[int]) -> BaselineArtifact:
    assert len(resumes) == len(job_descriptions) == len(labels), "lengths must match"
    corpus = [preprocess(t) for t in resumes + job_descriptions]
    vec = TfidfVectorizer(ngram_range=(1, 1), max_features=1000, min_df=2)
    vec.fit(corpus)
    X = _features(vec, resumes, job_descriptions)
    y = np.asarray(labels)
    model = LogisticRegression(max_iter=1000, class_weight="balanced", C=0.1)
    model.fit(X, y)
    log.info("Baseline trained on %d samples; classes=%s", len(y), model.classes_.tolist())
    return BaselineArtifact(vectorizer=vec, model=model)


def predict_baseline_score(artifact: BaselineArtifact, resume: str, job_desc: str) -> float:
    """Returns probability of positive match in [0,1]."""
    return predict_baseline_scores(artifact, [resume], [job_desc])[0]


def predict_baseline_scores(artifact: BaselineArtifact, resumes: list[str], jds: list[str]) -> list[float]:
    """Returns probabilities of positive match in [0,1] for each pair."""
    X = _features(artifact.vectorizer, resumes, jds)
    probas = artifact.model.predict_proba(X)
    classes = artifact.model.classes_.tolist()
    
    idx = classes.index(1) if 1 in classes else -1
    return [float(p[idx]) for p in probas]


def save(artifact: BaselineArtifact, path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    joblib.dump(artifact, path)


def load(path: str) -> BaselineArtifact:
    return joblib.load(path)

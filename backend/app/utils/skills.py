"""Skill extraction via keyword dictionary."""
from __future__ import annotations
import re

SKILL_DICTIONARY = [
    # Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust", "ruby", "php", "scala", "kotlin", "swift", "r", "matlab",
    # Web
    "react", "angular", "vue", "next.js", "node.js", "express", "django", "flask", "fastapi", "spring", "rails",
    # Data/ML
    "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "keras", "xgboost", "lightgbm", "spacy", "nltk", "huggingface", "transformers", "sentence-bert", "bert", "llm", "nlp",
    # Cloud / DevOps
    "aws", "gcp", "azure", "docker", "kubernetes", "terraform", "ansible", "jenkins", "ci/cd", "github actions",
    # Databases
    "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "snowflake", "bigquery",
    # Concepts
    "machine learning", "deep learning", "computer vision", "data analysis", "data science", "etl", "rest api", "graphql", "microservices", "agile", "scrum",
    # Tools
    "git", "linux", "bash", "tableau", "power bi", "excel",
]


def extract_skills(text: str) -> list[str]:
    low = " " + text.lower() + " "
    found: list[str] = []
    for skill in SKILL_DICTIONARY:
        pat = r"(?<![a-z0-9])" + re.escape(skill) + r"(?![a-z0-9])"
        if re.search(pat, low):
            found.append(skill)
    # de-dup preserve order
    seen: set[str] = set()
    out = []
    for s in found:
        if s not in seen:
            out.append(s); seen.add(s)
    return out

"""Basic unit tests (no heavy ML model loaded)."""
from app.utils.text_pipeline import clean
from app.utils.skills import extract_skills
from app.services.rewrite import rewrite_text
from app.baseline_model import train_baseline_model, predict_baseline_score
from data.sample_dataset import as_lists


def test_clean():
    assert clean("Hello, WORLD!!  http://x.com Python3+") == "hello world python3+"


def test_skills():
    s = extract_skills("Built REST APIs in Python with FastAPI and PostgreSQL on AWS.")
    for k in ("python", "fastapi", "postgresql", "aws", "rest api"):
        assert k in s


def test_rewrite():
    out = rewrite_text("I worked on the project and was responsible for the deployment.")
    assert out["weak_count"] >= 2
    assert "developed" in out["rewritten"].lower()


def test_baseline_trains_and_predicts():
    r, j, l = as_lists()
    art = train_baseline_model(r, j, l)
    score = predict_baseline_score(art, r[0], j[0])
    assert 0.0 <= score <= 1.0

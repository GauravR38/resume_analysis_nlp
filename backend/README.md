# Resume Intelligence Backend (FastAPI)

ATS-aware resume analysis + rewriting + model comparison (TF-IDF/LogReg vs Sentence-BERT).

## Quick start (local)

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -c "import nltk; [nltk.download(p, quiet=True) for p in ('punkt','punkt_tab','stopwords','wordnet','omw-1.4')]"
uvicorn app.main:app --reload --port 8000
```

Then visit http://localhost:8000/docs for the interactive Swagger UI.

## Quick start (Docker)

```bash
docker build -t resume-intel .
docker run -p 8000:8000 resume-intel
```

## Endpoints

| Method | Path                  | Purpose                                                     |
|--------|-----------------------|-------------------------------------------------------------|
| POST   | `/analyze_resume`     | multipart: `file` (PDF/DOCX) or `resume_text` + `job_description` |
| POST   | `/analyze_resume_text`| JSON `{resume_text, job_description}`                        |
| POST   | `/rewrite`            | JSON `{text}` → weak-phrase suggestions + rewritten text     |
| POST   | `/generate_report`    | JSON `{analysis_id, include_model_comparison}` → PDF download |
| GET    | `/model-comparison`   | Baseline vs Semantic metrics on the sample dataset           |
| GET    | `/history`            | List of past analyses                                        |
| GET    | `/history/{id}`       | Full payload for a past analysis                             |
| GET    | `/health`             | Liveness                                                     |

All endpoints are also mounted under `/api/...`.

## Run model comparison (terminal)

```bash
python -c "from app.evaluation import evaluate; from data.sample_dataset import as_lists; evaluate(*as_lists())"
```

Prints:

```
Model Comparison Results
Baseline Accuracy: XX%
Semantic Accuracy: XX%
Better Model: Semantic Model
```

## Run tests

```bash
pytest -q
```

## Connecting the Lovable frontend

In the Lovable app, open **Settings** and set the **Backend URL** to your running API,
e.g. `http://localhost:8000`. The frontend will call the endpoints above directly.

CORS is open by default (`*`). Tighten `allow_origins` in `app/main.py` for production.

## Project structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app
│   ├── routes/              # analyze, rewrite, report, comparison, history
│   ├── services/            # semantic, ats, rewrite, report (PDF)
│   ├── utils/               # text_pipeline, parser (PDF/DOCX), skills
│   ├── models/db.py         # SQLite via SQLAlchemy
│   ├── baseline_model.py    # TF-IDF + Logistic Regression
│   └── evaluation.py        # Baseline vs Semantic comparison
├── data/sample_dataset.py
├── reports/                 # generated PDFs
├── tests/
├── Dockerfile
├── requirements.txt
└── README.md
```

## Notes

- Sentence-BERT model `all-MiniLM-L6-v2` (~80 MB) is downloaded on first use.
- SQLite database lives at `data/resume_intel.db`.
- Max upload size: 5 MB.

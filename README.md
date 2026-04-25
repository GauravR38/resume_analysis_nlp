# 🚀 AI Resume Intelligence & Analysis NLP

An end-to-end, full-stack application for AI-powered resume analysis, ATS scoring, and semantic job matching. This project uses Natural Language Processing (NLP) to bridge the gap between candidates and job descriptions, providing actionable insights for both.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.13%2B-blue)
![React](https://img.shields.io/badge/react-18-61dafb)
![FastAPI](https://img.shields.io/badge/fastapi-v0.115-05998b)

---

## ✨ Key Features

- **📄 Smart Resume Parsing**: Extracts text from PDF and DOCX files with high precision.
- **📈 ATS & Keyword Analysis**: Calculates ATS scores and identifies missing/matched keywords compared to job descriptions.
- **🧠 Semantic Matching**: Uses **Sentence-BERT** (`all-MiniLM-L6-v2`) to understand the deep meaning of your experience beyond simple keywords.
- **📋 Model Comparison Dashboard**: Real-time evaluation comparing a **Baseline (TF-IDF + Logistic Regression)** model against the **Semantic NLP** model using the `Resume.csv` dataset.
- **✍️ AI-Powered Rewriting**: Detects weak phrases and provides professional suggestions to improve resume impact.
- **📊 Professional Reports**: Generates downloadable PDF reports with detailed section-by-section analysis.
- **🕒 Historical Tracking**: Keep track of all your past resume analyses in a local database.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Routing**: [TanStack Router](https://tanstack.com/router)
- **Data Fetching**: [TanStack Query](https://tanstack.com/query)
- **Styling**: Tailwind CSS + Shadcn UI
- **Visuals**: Framer Motion & Recharts

### Backend
- **Core**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.13)
- **NLP**: `sentence-transformers`, `scikit-learn`, `nltk`
- **Database**: SQLite (via SQLAlchemy)
- **File Handling**: `pdfminer.six`, `python-docx`
- **Report Gen**: `reportlab`

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3.13+

### 1. Backend Setup
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # On Windows
# source .venv/bin/activate  # On Linux/Mac

pip install -r requirements.txt
# Download NLTK data
python -c "import nltk; [nltk.download(p, quiet=True) for p in ('punkt','punkt_tab','stopwords','wordnet','omw-1.4')]"

# Run the server on port 8001
python -m uvicorn app.main:app --host 0.0.0.0 --port 8001
```

### 2. Frontend Setup
```bash
# In the root directory
npm install
npm run dev
```
Open [http://localhost:8080](http://localhost:8080) to view the app!

---

## 🧪 Model Comparison
This project includes a built-in research module to compare different NLP approaches. 
- **Baseline**: TF-IDF Vectorization followed by a Logistic Regression classifier.
- **Semantic**: Contextual embeddings from Sentence-Transformers for deep semantic similarity.

The comparison is performed on a subset of the included `Resume.csv` dataset, which contains over 40,000 resumes categorized across various domains.

---

## 📁 Project Structure
```
.
├── backend/            # Python FastAPI backend
│   ├── app/            # Application logic, routes, and NLP services
│   ├── data/           # Dataset handlers and SQLite DB
│   ├── reports/        # Temporary storage for generated PDF reports
│   └── tests/          # Pytest suite
├── src/                # React (Vite) frontend
│   ├── components/      # UI components (Shadcn + Custom)
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # API client and utilities
│   └── routes/         # TanStack Router pages
├── Resume.csv          # Main dataset for model evaluation
├── package.json        # Frontend dependencies
└── requirements.txt    # Backend dependencies
```

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.

## 🤝 Contributing
Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

import csv
import os
import random

DATASET = [
    # ... keep the original for fallback
    ("Experienced Python developer...", "Backend engineer...", 1),
    ("Frontend engineer...", "Senior React engineer...", 1),
    ("Data scientist...", "ML engineer...", 1),
    ("Marketing manager...", "Senior backend engineer...", 0),
    ("Graphic designer...", "Data engineer...", 0),
]


def as_lists():
    # Attempt to load from Resume.csv in the root
    # Paths to try:
    # 1. ../../../Resume.csv (from backend/data/sample_dataset.py)
    # 2. ../../Resume.csv
    # 3. Resume.csv
    
    root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    csv_path = os.path.join(root, "Resume.csv")
    
    if os.path.exists(csv_path):
        try:
            resumes = []
            jds = []
            labels = []
            
            with open(csv_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                data = list(reader)
            
            if not data:
                raise ValueError("Empty CSV")
                
            categories = list(set(row['Category'] for row in data))
            
            # Use a fixed seed for reproducible evaluation across "refresh" calls if desired,
            # but usually "Refresh" implies we might want a new sample.
            # Let's use a seed for stability within a run.
            random.seed(42)
            
            # Limit sample size to 200 pairs (100 pos, 100 neg) for speed
            # The user wants "Precision Recall etc" to be accurate, so let's use 300 samples total.
            sample_size = min(len(data), 150)
            subset = random.sample(data, sample_size)
            
            for row in subset:
                resume_text = row['Resume']
                cat = row['Category']
                other_cat = random.choice([c for c in categories if c != cat])
                
                # Templates for JDs to avoid simple keyword matching winning every time
                pos_templates = [
                    f"Seeking a talented individual with a background in {cat}.",
                    f"Hiring for a role that requires deep expertise in the {cat} field.",
                    f"We need a professional with proven experience in {cat} projects.",
                    f"Join our team as a {cat} specialist and contribute to our growth.",
                ]
                neg_templates = [
                    f"Responsible for {other_cat} tasks and strategy.",
                    f"Looking for a candidate who excels in {other_cat} environments.",
                    f"Entry-level position for {other_cat} department.",
                    f"Senior vacancy: must have 5+ years in {other_cat}.",
                ]

                # Positive pair
                resumes.append(resume_text)
                jds.append(random.choice(pos_templates))
                labels.append(1)
                
                # Negative pair
                resumes.append(resume_text)
                jds.append(random.choice(neg_templates))
                labels.append(0)
                
            return resumes, jds, labels
        except Exception as e:
            print(f"Error loading Resume.csv, falling back to mock: {e}")

    # Fallback to hardcoded mock data
    resumes = [d[0] for d in DATASET]
    jds = [d[1] for d in DATASET]
    labels = [d[2] for d in DATASET]
    return resumes, jds, labels

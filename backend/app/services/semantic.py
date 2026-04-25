"""Semantic matching using Sentence-BERT (lazy-loaded)."""
from __future__ import annotations
import logging
import threading

log = logging.getLogger(__name__)

_model = None
_lock = threading.Lock()
_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


def get_model():
    global _model
    if _model is not None:
        return _model
    with _lock:
        if _model is None:
            from sentence_transformers import SentenceTransformer
            log.info("Loading Sentence-BERT model: %s", _MODEL_NAME)
            _model = SentenceTransformer(_MODEL_NAME)
    return _model


def semantic_similarity(a: str, b: str) -> float:
    """Returns cosine similarity in [0, 1]."""
    return batch_semantic_similarity([a], [b])[0]


def batch_semantic_similarity(texts_a: list[str], texts_b: list[str]) -> list[float]:
    """Returns list of cosine similarities in [0, 1]."""
    assert len(texts_a) == len(texts_b)
    if not texts_a:
        return []
        
    from sentence_transformers import util
    model = get_model()
    
    # Encode all unique texts to save time if there are duplicates
    all_texts = list(set(texts_a + texts_b))
    embeddings = model.encode(all_texts, convert_to_tensor=True, normalize_embeddings=True, show_progress_bar=False)
    text_to_emb = {text: emb for text, emb in zip(all_texts, embeddings)}
    
    results = []
    for a, b in zip(texts_a, texts_b):
        emb_a = text_to_emb[a]
        emb_b = text_to_emb[b]
        sim = float(util.cos_sim(emb_a, emb_b).item())
        # normalize from [-1,1] -> [0,1]
        val = max(0.0, min(1.0, (sim + 1) / 2 if sim < 0 else sim))
        results.append(val)
        
    return results

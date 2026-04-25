"""Text preprocessing pipeline: lowercasing, tokenization, stopword removal, lemmatization."""
from __future__ import annotations
import re
import logging

log = logging.getLogger(__name__)

_NLTK_READY = False


def _ensure_nltk():
    global _NLTK_READY
    if _NLTK_READY:
        return
    import nltk
    for pkg in ("punkt", "punkt_tab", "stopwords", "wordnet", "omw-1.4"):
        try:
            nltk.data.find(pkg)
        except LookupError:
            try:
                nltk.download(pkg, quiet=True)
            except Exception as e:  # noqa: BLE001
                log.warning("NLTK download failed for %s: %s", pkg, e)
    _NLTK_READY = True


def clean(text: str) -> str:
    text = text.lower()
    text = re.sub(r"http\S+", " ", text)
    text = re.sub(r"[^a-z0-9+#.\- ]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def tokenize(text: str) -> list[str]:
    _ensure_nltk()
    from nltk.tokenize import word_tokenize
    try:
        return word_tokenize(text)
    except Exception:
        return text.split()


def remove_stopwords(tokens: list[str]) -> list[str]:
    _ensure_nltk()
    from nltk.corpus import stopwords
    sw = set(stopwords.words("english"))
    return [t for t in tokens if t not in sw and len(t) > 1]


def lemmatize(tokens: list[str]) -> list[str]:
    _ensure_nltk()
    from nltk.stem import WordNetLemmatizer
    lem = WordNetLemmatizer()
    return [lem.lemmatize(t) for t in tokens]


def preprocess(text: str) -> str:
    """Full pipeline returning a normalized string."""
    return " ".join(lemmatize(remove_stopwords(tokenize(clean(text)))))

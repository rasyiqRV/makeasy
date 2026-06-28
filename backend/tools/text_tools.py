"""Text intelligence helpers: extractive summarization and translation."""
import html as html_lib
import io
import re
from typing import List

import fitz  # PyMuPDF

_STOPWORDS = set("""
a an the and or but if then else of to in on at by for with about as into like
through after over between out against during without before under around among
is are was were be been being do does did have has had having i you he she it we
they me him her us them my your his its our their this that these those not no
yes so than too very can will just don should now
yang di ke dari dan atau untuk pada dengan adalah ini itu tidak akan juga sudah
saya kamu dia kami kita mereka ada karena agar oleh dalam para sebagai serta
""".split())


def extract_text(data: bytes) -> str:
    """Extract plain text from a PDF."""
    doc = fitz.open(stream=data, filetype="pdf")
    parts = [page.get_text() for page in doc]
    doc.close()
    return "\n".join(parts)


def _split_sentences(text: str) -> List[str]:
    text = re.sub(r"\s+", " ", text).strip()
    # Split on sentence terminators while keeping reasonable chunks.
    raw = re.split(r"(?<=[.!?])\s+", text)
    return [s.strip() for s in raw if len(s.strip()) > 20]


def summarize(text: str, num_sentences: int = 5) -> str:
    """Frequency-based extractive summary (offline, no external model)."""
    sentences = _split_sentences(text)
    if len(sentences) <= num_sentences:
        return " ".join(sentences) if sentences else text.strip()

    # Word frequency table, ignoring stopwords.
    freq = {}
    for word in re.findall(r"[a-zA-ZÀ-ÿ']+", text.lower()):
        if word in _STOPWORDS or len(word) < 3:
            continue
        freq[word] = freq.get(word, 0) + 1
    if not freq:
        return " ".join(sentences[:num_sentences])

    max_f = max(freq.values())
    for w in freq:
        freq[w] /= max_f

    # Score each sentence (length-normalised) and remember its order.
    scored = []
    for idx, sent in enumerate(sentences):
        words = re.findall(r"[a-zA-ZÀ-ÿ']+", sent.lower())
        if not words:
            continue
        score = sum(freq.get(w, 0) for w in words) / (len(words) ** 0.5)
        scored.append((score, idx, sent))

    top = sorted(scored, key=lambda x: x[0], reverse=True)[:num_sentences]
    top_in_order = [s for _, _, s in sorted(top, key=lambda x: x[1])]
    return " ".join(top_in_order)


def summarize_pdf(data: bytes, num_sentences: int = 5) -> dict:
    text = extract_text(data)
    summary = summarize(text, num_sentences)
    words = len(re.findall(r"\w+", text))
    return {"summary": summary, "original_words": words,
            "summary_words": len(re.findall(r"\w+", summary))}


# --------------------------- Translation ---------------------------------
# NOTE: translation sends text to an online translation service (Google via
# deep-translator). This is inherent to translating user content.

def _chunk(text: str, size: int = 4500) -> List[str]:
    chunks, current = [], ""
    for para in text.split("\n"):
        if len(current) + len(para) + 1 > size:
            if current:
                chunks.append(current)
            # Hard-split very long paragraphs.
            while len(para) > size:
                chunks.append(para[:size])
                para = para[size:]
            current = para
        else:
            current = current + "\n" + para if current else para
    if current:
        chunks.append(current)
    return [c for c in chunks if c.strip()]


def translate_text(text: str, source: str = "auto", target: str = "en") -> str:
    from deep_translator import GoogleTranslator
    translator = GoogleTranslator(source=source, target=target)
    out = []
    for chunk in _chunk(text):
        out.append(translator.translate(chunk))
    return "\n".join(out)


def translate_pdf(data: bytes, source: str = "auto", target: str = "en") -> bytes:
    """Translate a PDF's text and render the result as a new PDF."""
    from . import pdf_tools
    text = extract_text(data)
    translated = translate_text(text, source, target)
    paragraphs = [p for p in translated.split("\n") if p.strip()]
    body = "".join(f"<p>{html_lib.escape(p)}</p>" for p in paragraphs)
    html = f"<html><body style='font-family:sans-serif;font-size:11pt'>{body}</body></html>"
    return pdf_tools.html_to_pdf(html)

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


def translate_pdf(data: bytes, source: str = "auto", target: str = "en",
                  layout: str = "text") -> bytes:
    """Translate a PDF. layout='text' rebuilds a clean text-only PDF;
    layout='keep' translates in place to preserve the original layout."""
    if layout == "keep":
        return translate_pdf_layout(data, source, target)
    from . import pdf_tools
    text = extract_text(data)
    translated = translate_text(text, source, target)
    paragraphs = [p for p in translated.split("\n") if p.strip()]
    body = "".join(f"<p>{html_lib.escape(p)}</p>" for p in paragraphs)
    html = f"<html><body style='font-family:sans-serif;font-size:11pt'>{body}</body></html>"
    return pdf_tools.html_to_pdf(html)


def _int_to_rgb01(color: int):
    return ((color >> 16 & 255) / 255, (color >> 8 & 255) / 255, (color & 255) / 255)


def _fit_fontsize(rect, text: str, start: float) -> float:
    """Estimate the largest font size that lets `text` fit inside `rect`."""
    import math
    w, h = rect.width, rect.height
    fs = max(6.0, float(start))
    while fs > 5:
        chars_per_line = max(1, int(w / (0.5 * fs)))
        lines = max(1, math.ceil(len(text) / chars_per_line))
        if lines * fs * 1.15 <= h:
            return fs
        fs -= 0.5
    return 5.0


def translate_pdf_layout(data: bytes, source: str = "auto", target: str = "en") -> bytes:
    """Translate text block-by-block while keeping the original page layout,
    images and positions intact."""
    import fitz
    from deep_translator import GoogleTranslator

    translator = GoogleTranslator(source=source, target=target)
    doc = fitz.open(stream=data, filetype="pdf")

    for page in doc:
        info = page.get_text("dict")
        items = []  # (rect, original_text, fontsize, color)
        for block in info.get("blocks", []):
            if block.get("type", 1) != 0:  # skip images/other
                continue
            spans = [s for line in block.get("lines", []) for s in line.get("spans", [])]
            if not spans:
                continue
            lines = ["".join(s["text"] for s in line["spans"]) for line in block["lines"]]
            text = "\n".join(lines).strip()
            if not text:
                continue
            size = max((s.get("size", 11) for s in spans), default=11)
            color = spans[0].get("color", 0)
            items.append((fitz.Rect(block["bbox"]), text, size, color))

        if not items:
            continue

        # Translate each block (fall back to original text on failure).
        translated = []
        for _, text, _, _ in items:
            flat = " ".join(text.split())
            try:
                translated.append(translator.translate(flat) or flat)
            except Exception:
                translated.append(flat)

        # Cover the original text with white, then write the translation.
        for rect, _, _, _ in items:
            page.add_redact_annot(rect, fill=(1, 1, 1))
        try:
            page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE)
        except Exception:
            page.apply_redactions()

        for (rect, _, size, color), tr in zip(items, translated):
            fs = _fit_fontsize(rect, tr, size)
            # Expand the box downward a little so a single tight line still fits.
            draw_rect = fitz.Rect(rect.x0, rect.y0, rect.x1,
                                  max(rect.y1, rect.y0 + fs * 1.4))
            rc = page.insert_textbox(draw_rect, tr, fontsize=fs, fontname="helv",
                                     color=_int_to_rgb01(color), align=0)
            # Last-resort fallback: if it still didn't fit, shrink and retry once.
            if rc < 0:
                page.insert_textbox(draw_rect, tr, fontsize=max(5.0, fs - 2),
                                    fontname="helv", color=_int_to_rgb01(color), align=0)

    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    return out

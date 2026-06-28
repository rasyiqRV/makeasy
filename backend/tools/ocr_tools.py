"""OCR a PDF into a searchable PDF using RapidOCR (ONNX) + PyMuPDF text layer."""
import io
from functools import lru_cache

import fitz  # PyMuPDF
import numpy as np


@lru_cache(maxsize=1)
def _engine():
    from rapidocr_onnxruntime import RapidOCR
    return RapidOCR()


def ocr_pdf(data: bytes, dpi: int = 200) -> bytes:
    """Return a new PDF where each page keeps its visual content plus an
    invisible, selectable/searchable text layer produced by OCR."""
    engine = _engine()
    src = fitz.open(stream=data, filetype="pdf")
    out = fitz.open()
    zoom = dpi / 72.0

    for page in src:
        rect = page.rect
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
        img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.h, pix.w, pix.n)
        if pix.n == 4:
            img = img[:, :, :3]

        new_page = out.new_page(width=rect.width, height=rect.height)
        # Draw the original page image as the visible background.
        new_page.insert_image(rect, pixmap=pix)

        result, _ = engine(img)
        if not result:
            continue

        for box, text, conf in result:
            if not text.strip():
                continue
            xs = [p[0] for p in box]
            ys = [p[1] for p in box]
            # Convert image pixel coords back to PDF points.
            x0, y0 = min(xs) / zoom, min(ys) / zoom
            x1, y1 = max(xs) / zoom, max(ys) / zoom
            height = max(1.0, y1 - y0)
            # Insert invisible text (render_mode=3) sized to the detected box.
            new_page.insert_text(
                fitz.Point(x0, y1 - height * 0.18),
                text,
                fontsize=height * 0.8,
                render_mode=3,
            )

    result_bytes = out.tobytes(garbage=4, deflate=True)
    src.close()
    out.close()
    return result_bytes

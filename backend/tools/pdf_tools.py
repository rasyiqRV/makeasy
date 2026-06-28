"""PDF processing helpers built on pypdf, pikepdf and PyMuPDF."""
import io
import zipfile
from typing import List, Optional

import fitz  # PyMuPDF
import pikepdf
from pypdf import PdfReader, PdfWriter
from PIL import Image


def merge_pdfs(files: List[bytes]) -> bytes:
    """Concatenate several PDF files into one."""
    writer = PdfWriter()
    for data in files:
        reader = PdfReader(io.BytesIO(data))
        for page in reader.pages:
            writer.add_page(page)
    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


def _parse_ranges(ranges: str, page_count: int) -> List[List[int]]:
    """Parse a range string like "1-3,5,7-9" into 0-based page index groups."""
    groups: List[List[int]] = []
    if not ranges or not ranges.strip():
        # one file per page
        return [[i] for i in range(page_count)]
    for chunk in ranges.split(","):
        chunk = chunk.strip()
        if not chunk:
            continue
        if "-" in chunk:
            start, end = chunk.split("-", 1)
            s = max(1, int(start))
            e = min(page_count, int(end))
            groups.append(list(range(s - 1, e)))
        else:
            idx = int(chunk)
            if 1 <= idx <= page_count:
                groups.append([idx - 1])
    return groups


def split_pdf(data: bytes, ranges: str) -> bytes:
    """Split a PDF into multiple PDFs based on ranges, returned as a zip archive."""
    reader = PdfReader(io.BytesIO(data))
    groups = _parse_ranges(ranges, len(reader.pages))

    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for i, group in enumerate(groups, start=1):
            writer = PdfWriter()
            for page_index in group:
                writer.add_page(reader.pages[page_index])
            part = io.BytesIO()
            writer.write(part)
            zf.writestr(f"split_{i}.pdf", part.getvalue())
    return zip_buffer.getvalue()


def rotate_pdf(data: bytes, angle: int) -> bytes:
    """Rotate every page by the given angle (multiple of 90)."""
    reader = PdfReader(io.BytesIO(data))
    writer = PdfWriter()
    for page in reader.pages:
        page.rotate(angle)
        writer.add_page(page)
    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


def compress_pdf(data: bytes) -> bytes:
    """Compress a PDF by rewriting with garbage collection and stream deflation."""
    doc = fitz.open(stream=data, filetype="pdf")
    out = doc.tobytes(garbage=4, deflate=True, deflate_images=True,
                      deflate_fonts=True, clean=True)
    doc.close()
    # pikepdf second pass for object stream packing
    try:
        with pikepdf.open(io.BytesIO(out)) as pdf:
            buf = io.BytesIO()
            pdf.save(buf, compress_streams=True,
                     object_stream_mode=pikepdf.ObjectStreamMode.generate)
            return buf.getvalue()
    except Exception:
        return out


def pdf_to_images(data: bytes, dpi: int = 150) -> bytes:
    """Render every PDF page to a JPG, returned as a zip archive."""
    doc = fitz.open(stream=data, filetype="pdf")
    zoom = dpi / 72
    matrix = fitz.Matrix(zoom, zoom)
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for i, page in enumerate(doc, start=1):
            pix = page.get_pixmap(matrix=matrix)
            img_bytes = pix.tobytes("jpg")
            zf.writestr(f"page_{i}.jpg", img_bytes)
    doc.close()
    return zip_buffer.getvalue()


def images_to_pdf(images: List[bytes]) -> bytes:
    """Combine images into a single PDF, one image per page."""
    pil_images = []
    for data in images:
        img = Image.open(io.BytesIO(data))
        if img.mode in ("RGBA", "P", "LA"):
            background = Image.new("RGB", img.size, (255, 255, 255))
            img = img.convert("RGBA")
            background.paste(img, mask=img.split()[-1])
            img = background
        else:
            img = img.convert("RGB")
        pil_images.append(img)

    if not pil_images:
        raise ValueError("No images provided")

    out = io.BytesIO()
    pil_images[0].save(out, format="PDF", save_all=True,
                       append_images=pil_images[1:])
    return out.getvalue()


def protect_pdf(data: bytes, password: str) -> bytes:
    """Encrypt a PDF with a user password."""
    reader = PdfReader(io.BytesIO(data))
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    writer.encrypt(user_password=password, algorithm="AES-256")
    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


def unlock_pdf(data: bytes, password: str) -> bytes:
    """Remove password protection from a PDF."""
    reader = PdfReader(io.BytesIO(data))
    if reader.is_encrypted:
        if not reader.decrypt(password):
            raise ValueError("Incorrect password")
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


# ---------------------------------------------------------------------------
# Extra tools (watermark, page numbers, organize, repair, edit, sign, scan,
# HTML to PDF). These rely mostly on PyMuPDF and Pillow.
# ---------------------------------------------------------------------------

def _hex_to_rgb01(color: str):
    color = (color or "#000000").lstrip("#")
    if len(color) == 3:
        color = "".join(c * 2 for c in color)
    r = int(color[0:2], 16) / 255
    g = int(color[2:4], 16) / 255
    b = int(color[4:6], 16) / 255
    return (r, g, b)


def watermark_pdf(data: bytes, text: str, color: str = "#ff0000",
                  opacity: float = 0.3, fontsize: int = 48,
                  rotate: int = 45) -> bytes:
    """Stamp a diagonal text watermark across every page."""
    doc = fitz.open(stream=data, filetype="pdf")
    rgb = _hex_to_rgb01(color)
    opacity = max(0.05, min(1.0, float(opacity)))
    for page in doc:
        rect = page.rect
        tw = fitz.TextWriter(rect, opacity=opacity, color=rgb)
        text_len = fitz.get_text_length(text, fontsize=fontsize)
        point = fitz.Point((rect.width - text_len) / 2, rect.height / 2)
        tw.append(point, text, fontsize=fontsize)
        pivot = fitz.Point(rect.width / 2, rect.height / 2)
        matrix = fitz.Matrix(rotate)
        tw.write_text(page, morph=(pivot, matrix))
    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    return out


_POSITIONS = {
    "bottom-center": (0.5, 0.96, "c"),
    "bottom-right": (0.92, 0.96, "r"),
    "bottom-left": (0.08, 0.96, "l"),
    "top-center": (0.5, 0.06, "c"),
    "top-right": (0.92, 0.06, "r"),
    "top-left": (0.08, 0.06, "l"),
}


def add_page_numbers(data: bytes, position: str = "bottom-center",
                     start: int = 1, fontsize: int = 12,
                     fmt: str = "n_of_total") -> bytes:
    """Add page numbers to every page."""
    doc = fitz.open(stream=data, filetype="pdf")
    total = doc.page_count
    fx, fy, align = _POSITIONS.get(position, _POSITIONS["bottom-center"])
    for i, page in enumerate(doc):
        num = start + i
        if fmt == "n_of_total":
            label = f"{num} / {start + total - 1}"
        elif fmt == "page_n":
            label = f"Page {num}"
        else:
            label = str(num)
        rect = page.rect
        text_len = fitz.get_text_length(label, fontsize=fontsize)
        x = rect.width * fx
        if align == "c":
            x -= text_len / 2
        elif align == "r":
            x -= text_len
        y = rect.height * fy
        page.insert_text(fitz.Point(x, y), label, fontsize=fontsize, color=(0, 0, 0))
    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    return out


def organize_pdf(data: bytes, order: str) -> bytes:
    """Reorder and/or delete pages. `order` is a comma list of 1-based page
    numbers in the desired final order, e.g. "3,1,2". Pages omitted are dropped.
    Empty string keeps the original order."""
    reader = PdfReader(io.BytesIO(data))
    n = len(reader.pages)
    if not order or not order.strip():
        indices = list(range(n))
    else:
        indices = []
        for chunk in order.split(","):
            chunk = chunk.strip()
            if not chunk:
                continue
            idx = int(chunk)
            if 1 <= idx <= n:
                indices.append(idx - 1)
    if not indices:
        raise ValueError("Urutan halaman tidak valid.")
    writer = PdfWriter()
    for idx in indices:
        writer.add_page(reader.pages[idx])
    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


def repair_pdf(data: bytes) -> bytes:
    """Attempt to repair a damaged PDF by rewriting it cleanly."""
    try:
        doc = fitz.open(stream=data, filetype="pdf")
        out = doc.tobytes(garbage=4, deflate=True, clean=True)
        doc.close()
        return out
    except Exception:
        # Fallback to pikepdf recovery.
        with pikepdf.open(io.BytesIO(data)) as pdf:
            buf = io.BytesIO()
            pdf.save(buf)
            return buf.getvalue()


def edit_pdf_text(data: bytes, text: str, page: int = 1,
                  x_pct: float = 10, y_pct: float = 10,
                  fontsize: int = 18, color: str = "#000000") -> bytes:
    """Overlay text onto a specific page at a percentage-based position."""
    doc = fitz.open(stream=data, filetype="pdf")
    page_index = max(0, min(doc.page_count - 1, int(page) - 1))
    pg = doc[page_index]
    rect = pg.rect
    x = rect.width * float(x_pct) / 100
    y = rect.height * float(y_pct) / 100
    pg.insert_text(fitz.Point(x, y), text, fontsize=fontsize,
                   color=_hex_to_rgb01(color))
    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    return out


def sign_pdf(data: bytes, signature: bytes, page: int = 1,
             x_pct: float = 60, y_pct: float = 80, width_pct: float = 25) -> bytes:
    """Stamp a signature/stamp image onto a page at a relative position."""
    doc = fitz.open(stream=data, filetype="pdf")
    page_index = max(0, min(doc.page_count - 1, int(page) - 1))
    pg = doc[page_index]
    rect = pg.rect

    sig = Image.open(io.BytesIO(signature))
    aspect = sig.height / sig.width
    w = rect.width * float(width_pct) / 100
    h = w * aspect
    x0 = rect.width * float(x_pct) / 100
    y0 = rect.height * float(y_pct) / 100
    target = fitz.Rect(x0, y0, x0 + w, y0 + h)

    buf = io.BytesIO()
    sig.save(buf, format="PNG")
    pg.insert_image(target, stream=buf.getvalue(), keep_proportion=True)
    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    return out


def scan_to_pdf(images: List[bytes], mode: str = "grayscale") -> bytes:
    """Turn photos into a clean 'scanned' looking PDF."""
    from PIL import ImageOps, ImageFilter
    pages = []
    for raw in images:
        img = Image.open(io.BytesIO(raw)).convert("RGB")
        if mode == "grayscale":
            img = ImageOps.grayscale(img)
            img = ImageOps.autocontrast(img, cutoff=2)
            img = img.convert("RGB")
        elif mode == "bw":
            g = ImageOps.grayscale(img)
            g = ImageOps.autocontrast(g, cutoff=2)
            g = g.filter(ImageFilter.SHARPEN)
            img = g.point(lambda p: 255 if p > 140 else 0).convert("RGB")
        else:  # color
            img = ImageOps.autocontrast(img, cutoff=1)
        pages.append(img)

    if not pages:
        raise ValueError("Tidak ada gambar.")
    out = io.BytesIO()
    pages[0].save(out, format="PDF", save_all=True, append_images=pages[1:])
    return out.getvalue()


def html_to_pdf(html: str) -> bytes:
    """Render HTML markup to a PDF using PyMuPDF's Story engine."""
    if not html or not html.strip():
        raise ValueError("HTML kosong.")
    buf = io.BytesIO()
    story = fitz.Story(html=html)
    writer = fitz.DocumentWriter(buf)
    mediabox = fitz.paper_rect("a4")
    where = mediabox + (36, 36, -36, -36)
    more = 1
    while more:
        dev = writer.begin_page(mediabox)
        more, _ = story.place(where)
        story.draw(dev)
        writer.end_page()
    writer.close()
    return buf.getvalue()


# ---------------------------------------------------------------------------
# Compare, Redact, Crop and Forms.
# ---------------------------------------------------------------------------
import difflib
import html as _html


def crop_pdf(data: bytes, top: float = 0, right: float = 0,
             bottom: float = 0, left: float = 0, unit: str = "pct") -> bytes:
    """Crop margins from every page. Margins are percentages of page size by
    default (unit='pct') or absolute points (unit='pt')."""
    doc = fitz.open(stream=data, filetype="pdf")
    for page in doc:
        r = page.rect
        if unit == "pct":
            mt = r.height * float(top) / 100
            mb = r.height * float(bottom) / 100
            ml = r.width * float(left) / 100
            mr = r.width * float(right) / 100
        else:
            mt, mb, ml, mr = float(top), float(bottom), float(left), float(right)
        new = fitz.Rect(r.x0 + ml, r.y0 + mt, r.x1 - mr, r.y1 - mb)
        # Guard against invalid crop boxes.
        if new.width < 10 or new.height < 10:
            continue
        page.set_cropbox(new)
    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    return out


def redact_pdf(data: bytes, terms: str) -> bytes:
    """Permanently remove every occurrence of the given terms (comma separated)
    by painting black boxes and applying redactions (content is truly deleted)."""
    term_list = [t.strip() for t in terms.split(",") if t.strip()]
    if not term_list:
        raise ValueError("Masukkan minimal satu kata/frasa untuk diredaksi.")
    doc = fitz.open(stream=data, filetype="pdf")
    total = 0
    for page in doc:
        for term in term_list:
            for rect in page.search_for(term):
                page.add_redact_annot(rect, fill=(0, 0, 0))
                total += 1
        page.apply_redactions()
    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    if total == 0:
        raise ValueError("Tidak ada teks yang cocok ditemukan untuk diredaksi.")
    return out


def compare_pdfs(a: bytes, b: bytes) -> bytes:
    """Compare the text of two PDFs and produce a highlighted diff report PDF."""
    text_a = []
    text_b = []
    da = fitz.open(stream=a, filetype="pdf")
    db = fitz.open(stream=b, filetype="pdf")
    for p in da:
        text_a.extend(p.get_text().split())
    for p in db:
        text_b.extend(p.get_text().split())
    da.close()
    db.close()

    sm = difflib.SequenceMatcher(None, text_a, text_b)
    out_html = []
    added = removed = 0
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            out_html.append(_html.escape(" ".join(text_a[i1:i2])))
        elif tag == "replace":
            removed += i2 - i1
            added += j2 - j1
            out_html.append(f"<span style='background:#fee2e2;text-decoration:line-through'>{_html.escape(' '.join(text_a[i1:i2]))}</span> ")
            out_html.append(f"<span style='background:#dcfce7'>{_html.escape(' '.join(text_b[j1:j2]))}</span>")
        elif tag == "delete":
            removed += i2 - i1
            out_html.append(f"<span style='background:#fee2e2;text-decoration:line-through'>{_html.escape(' '.join(text_a[i1:i2]))}</span>")
        elif tag == "insert":
            added += j2 - j1
            out_html.append(f"<span style='background:#dcfce7'>{_html.escape(' '.join(text_b[j1:j2]))}</span>")
        out_html.append(" ")

    ratio = round(sm.ratio() * 100, 1)
    header = (
        f"<h2>Laporan Perbandingan PDF</h2>"
        f"<p style='font-size:10pt;color:#555'>Kemiripan: <b>{ratio}%</b> &nbsp;|&nbsp; "
        f"<span style='background:#dcfce7'>&nbsp;Ditambahkan: {added} kata&nbsp;</span> &nbsp; "
        f"<span style='background:#fee2e2'>&nbsp;Dihapus: {removed} kata&nbsp;</span></p><hr/>"
    )
    body = "".join(out_html)
    html = (f"<html><body style='font-family:sans-serif;font-size:10.5pt;line-height:1.6'>"
            f"{header}<div>{body}</div></body></html>")
    return html_to_pdf(html)


_WIDGET_TYPES = {
    fitz.PDF_WIDGET_TYPE_TEXT: "text",
    fitz.PDF_WIDGET_TYPE_CHECKBOX: "checkbox",
    fitz.PDF_WIDGET_TYPE_COMBOBOX: "combobox",
    fitz.PDF_WIDGET_TYPE_LISTBOX: "listbox",
    fitz.PDF_WIDGET_TYPE_RADIOBUTTON: "radio",
}


def detect_form_fields(data: bytes) -> list:
    """Return the interactive form fields found in a PDF."""
    doc = fitz.open(stream=data, filetype="pdf")
    fields = []
    seen = set()
    for pno, page in enumerate(doc):
        for w in page.widgets() or []:
            name = w.field_name or f"field_{len(fields)}"
            if name in seen:
                continue
            seen.add(name)
            fields.append({
                "name": name,
                "type": _WIDGET_TYPES.get(w.field_type, "text"),
                "value": w.field_value if w.field_value is not None else "",
                "options": list(w.choice_values) if w.choice_values else [],
                "page": pno + 1,
            })
    doc.close()
    return fields


def fill_form(data: bytes, values: dict, flatten: bool = False) -> bytes:
    """Fill interactive form fields with the supplied values."""
    doc = fitz.open(stream=data, filetype="pdf")
    for page in doc:
        for w in page.widgets() or []:
            if w.field_name in values:
                val = values[w.field_name]
                if w.field_type == fitz.PDF_WIDGET_TYPE_CHECKBOX:
                    w.field_value = str(val).lower() in ("true", "on", "yes", "1", "checked")
                else:
                    w.field_value = str(val)
                w.update()
    if flatten:
        try:
            doc.bake()  # convert widgets/annotations into static page content
        except Exception:
            pass
    out = doc.tobytes(garbage=3, deflate=True)
    doc.close()
    return out

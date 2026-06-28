"""iLovePDF-style API: PDF utilities plus background removal and image stroke."""
import json
from typing import List, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from tools import pdf_tools, image_tools, office_tools, ocr_tools, text_tools, imgops

app = FastAPI(title="iLovePDF Clone API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _pdf_response(data: bytes, filename: str) -> Response:
    return Response(
        content=data,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _zip_response(data: bytes, filename: str) -> Response:
    return Response(
        content=data,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _png_response(data: bytes, filename: str) -> Response:
    return Response(
        content=data,
        media_type="image/png",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _img_response(result, base_name: str) -> Response:
    """Unpack a (bytes, mime, ext) tuple from imgops into a download response."""
    data, mime, ext = result
    return Response(
        content=data,
        media_type=mime,
        headers={"Content-Disposition": f'attachment; filename="{base_name}.{ext}"'},
    )


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/pdf/merge")
async def merge(files: List[UploadFile] = File(...)):
    if len(files) < 2:
        raise HTTPException(400, "Provide at least two PDF files to merge.")
    data = [await f.read() for f in files]
    try:
        result = pdf_tools.merge_pdfs(data)
    except Exception as e:
        raise HTTPException(400, f"Failed to merge: {e}")
    return _pdf_response(result, "merged.pdf")


@app.post("/api/pdf/split")
async def split(file: UploadFile = File(...), ranges: str = Form("")):
    data = await file.read()
    try:
        result = pdf_tools.split_pdf(data, ranges)
    except Exception as e:
        raise HTTPException(400, f"Failed to split: {e}")
    return _zip_response(result, "split.zip")


@app.post("/api/pdf/compress")
async def compress(file: UploadFile = File(...)):
    data = await file.read()
    try:
        result = pdf_tools.compress_pdf(data)
    except Exception as e:
        raise HTTPException(400, f"Failed to compress: {e}")
    return _pdf_response(result, "compressed.pdf")


@app.post("/api/pdf/rotate")
async def rotate(file: UploadFile = File(...), angle: int = Form(90)):
    data = await file.read()
    try:
        result = pdf_tools.rotate_pdf(data, angle)
    except Exception as e:
        raise HTTPException(400, f"Failed to rotate: {e}")
    return _pdf_response(result, "rotated.pdf")


@app.post("/api/pdf/to-jpg")
async def to_jpg(file: UploadFile = File(...), dpi: int = Form(150)):
    data = await file.read()
    try:
        result = pdf_tools.pdf_to_images(data, dpi)
    except Exception as e:
        raise HTTPException(400, f"Failed to convert: {e}")
    return _zip_response(result, "images.zip")


@app.post("/api/pdf/from-jpg")
async def from_jpg(files: List[UploadFile] = File(...)):
    data = [await f.read() for f in files]
    try:
        result = pdf_tools.images_to_pdf(data)
    except Exception as e:
        raise HTTPException(400, f"Failed to convert: {e}")
    return _pdf_response(result, "images.pdf")


@app.post("/api/pdf/protect")
async def protect(file: UploadFile = File(...), password: str = Form(...)):
    if not password:
        raise HTTPException(400, "Password is required.")
    data = await file.read()
    try:
        result = pdf_tools.protect_pdf(data, password)
    except Exception as e:
        raise HTTPException(400, f"Failed to protect: {e}")
    return _pdf_response(result, "protected.pdf")


@app.post("/api/pdf/unlock")
async def unlock(file: UploadFile = File(...), password: str = Form(...)):
    data = await file.read()
    try:
        result = pdf_tools.unlock_pdf(data, password)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(400, f"Failed to unlock: {e}")
    return _pdf_response(result, "unlocked.pdf")


@app.post("/api/pdf/office")
async def office(file: UploadFile = File(...)):
    data = await file.read()
    try:
        result = office_tools.office_to_pdf(data, file.filename or "input.docx")
    except Exception as e:
        raise HTTPException(400, f"Gagal konversi: {e}")
    return _pdf_response(result, "converted.pdf")


@app.post("/api/pdf/to-pdfa")
async def to_pdfa(file: UploadFile = File(...)):
    data = await file.read()
    try:
        result = office_tools.pdf_to_pdfa(data)
    except Exception as e:
        raise HTTPException(400, f"Gagal konversi PDF/A: {e}")
    return _pdf_response(result, "pdfa.pdf")


@app.post("/api/pdf/ocr")
async def ocr(file: UploadFile = File(...)):
    data = await file.read()
    try:
        result = ocr_tools.ocr_pdf(data)
    except Exception as e:
        raise HTTPException(400, f"Gagal OCR: {e}")
    return _pdf_response(result, "ocr.pdf")


@app.post("/api/pdf/watermark")
async def watermark(
    file: UploadFile = File(...),
    text: str = Form("CONFIDENTIAL"),
    color: str = Form("#ff0000"),
    opacity: float = Form(0.3),
    fontsize: int = Form(48),
    rotate: int = Form(45),
):
    data = await file.read()
    try:
        result = pdf_tools.watermark_pdf(data, text, color, opacity, fontsize, rotate)
    except Exception as e:
        raise HTTPException(400, f"Gagal menambah watermark: {e}")
    return _pdf_response(result, "watermarked.pdf")


@app.post("/api/pdf/page-numbers")
async def page_numbers(
    file: UploadFile = File(...),
    position: str = Form("bottom-center"),
    start: int = Form(1),
    fontsize: int = Form(12),
    fmt: str = Form("n_of_total"),
):
    data = await file.read()
    try:
        result = pdf_tools.add_page_numbers(data, position, start, fontsize, fmt)
    except Exception as e:
        raise HTTPException(400, f"Gagal menambah nomor halaman: {e}")
    return _pdf_response(result, "numbered.pdf")


@app.post("/api/pdf/organize")
async def organize(file: UploadFile = File(...), order: str = Form("")):
    data = await file.read()
    try:
        result = pdf_tools.organize_pdf(data, order)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(400, f"Gagal menata ulang: {e}")
    return _pdf_response(result, "organized.pdf")


@app.post("/api/pdf/repair")
async def repair(file: UploadFile = File(...)):
    data = await file.read()
    try:
        result = pdf_tools.repair_pdf(data)
    except Exception as e:
        raise HTTPException(400, f"Gagal memperbaiki: {e}")
    return _pdf_response(result, "repaired.pdf")


@app.post("/api/pdf/edit")
async def edit(
    file: UploadFile = File(...),
    text: str = Form(...),
    page: int = Form(1),
    x_pct: float = Form(10),
    y_pct: float = Form(10),
    fontsize: int = Form(18),
    color: str = Form("#000000"),
):
    data = await file.read()
    try:
        result = pdf_tools.edit_pdf_text(data, text, page, x_pct, y_pct, fontsize, color)
    except Exception as e:
        raise HTTPException(400, f"Gagal mengedit: {e}")
    return _pdf_response(result, "edited.pdf")


@app.post("/api/pdf/sign")
async def sign(
    file: UploadFile = File(...),
    signature: UploadFile = File(...),
    page: int = Form(1),
    x_pct: float = Form(60),
    y_pct: float = Form(80),
    width_pct: float = Form(25),
):
    data = await file.read()
    sig = await signature.read()
    try:
        result = pdf_tools.sign_pdf(data, sig, page, x_pct, y_pct, width_pct)
    except Exception as e:
        raise HTTPException(400, f"Gagal menandatangani: {e}")
    return _pdf_response(result, "signed.pdf")


@app.post("/api/pdf/scan")
async def scan(files: List[UploadFile] = File(...), mode: str = Form("grayscale")):
    data = [await f.read() for f in files]
    try:
        result = pdf_tools.scan_to_pdf(data, mode)
    except Exception as e:
        raise HTTPException(400, f"Gagal membuat scan: {e}")
    return _pdf_response(result, "scanned.pdf")


@app.post("/api/pdf/html")
async def html(html: str = Form(...)):
    try:
        result = pdf_tools.html_to_pdf(html)
    except Exception as e:
        raise HTTPException(400, f"Gagal konversi HTML: {e}")
    return _pdf_response(result, "html.pdf")


@app.post("/api/pdf/crop")
async def crop(
    file: UploadFile = File(...),
    top: float = Form(0), right: float = Form(0),
    bottom: float = Form(0), left: float = Form(0),
    unit: str = Form("pct"),
):
    data = await file.read()
    try:
        result = pdf_tools.crop_pdf(data, top, right, bottom, left, unit)
    except Exception as e:
        raise HTTPException(400, f"Gagal crop: {e}")
    return _pdf_response(result, "cropped.pdf")


@app.post("/api/pdf/redact")
async def redact(file: UploadFile = File(...), terms: str = Form(...)):
    data = await file.read()
    try:
        result = pdf_tools.redact_pdf(data, terms)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(400, f"Gagal redaksi: {e}")
    return _pdf_response(result, "redacted.pdf")


@app.post("/api/pdf/compare")
async def compare(files: List[UploadFile] = File(...)):
    if len(files) < 2:
        raise HTTPException(400, "Unggah dua file PDF untuk dibandingkan.")
    a = await files[0].read()
    b = await files[1].read()
    try:
        result = pdf_tools.compare_pdfs(a, b)
    except Exception as e:
        raise HTTPException(400, f"Gagal membandingkan: {e}")
    return _pdf_response(result, "comparison.pdf")


@app.post("/api/pdf/forms/detect")
async def forms_detect(file: UploadFile = File(...)):
    data = await file.read()
    try:
        fields = pdf_tools.detect_form_fields(data)
    except Exception as e:
        raise HTTPException(400, f"Gagal membaca form: {e}")
    return {"fields": fields}


@app.post("/api/pdf/forms/fill")
async def forms_fill(
    file: UploadFile = File(...),
    values: str = Form("{}"),
    flatten: bool = Form(False),
):
    data = await file.read()
    try:
        parsed = json.loads(values) if values else {}
        result = pdf_tools.fill_form(data, parsed, flatten)
    except Exception as e:
        raise HTTPException(400, f"Gagal mengisi form: {e}")
    return _pdf_response(result, "filled.pdf")


@app.post("/api/text/summarize")
async def summarize(
    file: UploadFile = File(None),
    text: str = Form(""),
    sentences: int = Form(5),
):
    try:
        if file is not None:
            data = await file.read()
            payload = text_tools.summarize_pdf(data, sentences)
        else:
            if not text.strip():
                raise ValueError("Sediakan file PDF atau teks.")
            summary = text_tools.summarize(text, sentences)
            payload = {"summary": summary,
                       "original_words": len(text.split()),
                       "summary_words": len(summary.split())}
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(400, f"Gagal meringkas: {e}")
    return payload


@app.post("/api/text/translate")
async def translate(
    file: UploadFile = File(None),
    text: str = Form(""),
    source: str = Form("auto"),
    target: str = Form("en"),
    layout: str = Form("text"),
):
    try:
        if file is not None:
            data = await file.read()
            result = text_tools.translate_pdf(data, source, target, layout)
            return _pdf_response(result, "translated.pdf")
        if not text.strip():
            raise ValueError("Sediakan file PDF atau teks.")
        translated = text_tools.translate_text(text, source, target)
        return {"translated": translated}
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(400, f"Gagal menerjemahkan: {e}")


@app.post("/api/img/compress")
async def img_compress(file: UploadFile = File(...), quality: int = Form(70), fmt: str = Form("jpg")):
    data = await file.read()
    try:
        return _img_response(imgops.compress_image(data, quality, fmt), "compressed")
    except Exception as e:
        raise HTTPException(400, f"Gagal kompres: {e}")


@app.post("/api/img/resize")
async def img_resize(file: UploadFile = File(...), width: int = Form(0),
                     height: int = Form(0), percent: float = Form(0),
                     keep_aspect: bool = Form(True)):
    data = await file.read()
    try:
        return _img_response(imgops.resize_image(data, width, height, percent, keep_aspect), "resized")
    except Exception as e:
        raise HTTPException(400, f"Gagal resize: {e}")


@app.post("/api/img/crop")
async def img_crop(file: UploadFile = File(...), x: int = Form(0), y: int = Form(0),
                   width: int = Form(0), height: int = Form(0)):
    data = await file.read()
    try:
        return _img_response(imgops.crop_image(data, x, y, width, height), "cropped")
    except Exception as e:
        raise HTTPException(400, f"Gagal crop: {e}")


@app.post("/api/img/convert")
async def img_convert(file: UploadFile = File(...), target: str = Form("png"), quality: int = Form(90)):
    data = await file.read()
    try:
        return _img_response(imgops.convert_image(data, target, quality), "converted")
    except Exception as e:
        raise HTTPException(400, f"Gagal konversi: {e}")


@app.post("/api/img/edit")
async def img_edit(file: UploadFile = File(...), brightness: float = Form(1.0),
                   contrast: float = Form(1.0), saturation: float = Form(1.0),
                   sharpness: float = Form(1.0), filter_name: str = Form("none")):
    data = await file.read()
    try:
        return _img_response(imgops.adjust_image(data, brightness, contrast, saturation, sharpness, filter_name), "edited")
    except Exception as e:
        raise HTTPException(400, f"Gagal edit: {e}")


@app.post("/api/img/upscale")
async def img_upscale(file: UploadFile = File(...), scale: int = Form(2)):
    data = await file.read()
    try:
        return _img_response(imgops.upscale_image(data, scale), "upscaled")
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(400, f"Gagal upscale: {e}")


@app.post("/api/img/watermark")
async def img_watermark(file: UploadFile = File(...), text: str = Form("watermark"),
                        color: str = Form("#ffffff"), opacity: float = Form(0.5),
                        position: str = Form("bottom-right"), fontsize: int = Form(0),
                        tiled: bool = Form(False)):
    data = await file.read()
    try:
        return _img_response(imgops.watermark_image(data, text, color, opacity, position, fontsize, tiled), "watermarked")
    except Exception as e:
        raise HTTPException(400, f"Gagal watermark: {e}")


@app.post("/api/img/meme")
async def img_meme(file: UploadFile = File(...), top: str = Form(""), bottom: str = Form("")):
    data = await file.read()
    try:
        return _img_response(imgops.meme_image(data, top, bottom), "meme")
    except Exception as e:
        raise HTTPException(400, f"Gagal membuat meme: {e}")


@app.post("/api/img/rotate")
async def img_rotate(file: UploadFile = File(...), angle: int = Form(90)):
    data = await file.read()
    try:
        return _img_response(imgops.rotate_image(data, angle), "rotated")
    except Exception as e:
        raise HTTPException(400, f"Gagal memutar: {e}")


@app.post("/api/img/html")
async def img_html(html: str = Form(...)):
    try:
        return _img_response(imgops.html_to_image(html), "html")
    except Exception as e:
        raise HTTPException(400, f"Gagal konversi HTML: {e}")


@app.post("/api/img/blur-face")
async def img_blur_face(file: UploadFile = File(...), strength: int = Form(35)):
    data = await file.read()
    try:
        return _img_response(imgops.blur_face(data, strength), "blurred")
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(400, f"Gagal blur wajah: {e}")


@app.post("/api/img/background-color")
async def img_bg_color(file: UploadFile = File(...), color: str = Form("#ffffff"),
                       remove_first: bool = Form(True)):
    data = await file.read()
    try:
        return _img_response(imgops.color_background(data, color, remove_first), "background")
    except Exception as e:
        raise HTTPException(400, f"Gagal ganti background: {e}")


@app.post("/api/image/remove-bg")
async def remove_bg(file: UploadFile = File(...)):
    data = await file.read()
    try:
        result = image_tools.remove_background(data)
    except Exception as e:
        raise HTTPException(400, f"Failed to remove background: {e}")
    return _png_response(result, "no-bg.png")


@app.post("/api/image/stroke")
async def stroke(
    file: UploadFile = File(...),
    color: str = Form("#ffffff"),
    width: int = Form(12),
    remove_bg: bool = Form(False),
):
    data = await file.read()
    try:
        if remove_bg:
            data = image_tools.remove_background(data)
        result = image_tools.add_stroke(data, color, width)
    except Exception as e:
        raise HTTPException(400, f"Failed to add stroke: {e}")
    return _png_response(result, "stroke.png")

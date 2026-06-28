"""iLoveIMG-style image tools: compress, resize, crop, convert, edit, upscale,
watermark, meme, rotate, HTML to image, blur face, and colored background."""
import io

import numpy as np
from PIL import (Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps)

FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

PIL_FORMAT = {
    "jpg": "JPEG", "jpeg": "JPEG", "png": "PNG", "webp": "WEBP",
    "gif": "GIF", "bmp": "BMP", "tiff": "TIFF",
}
MIME = {
    "JPEG": "image/jpeg", "PNG": "image/png", "WEBP": "image/webp",
    "GIF": "image/gif", "BMP": "image/bmp", "TIFF": "image/tiff",
}


def _open(data: bytes) -> Image.Image:
    return Image.open(io.BytesIO(data))


def _hex_rgb(color: str):
    c = (color or "#ffffff").lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))


def _flatten(img: Image.Image, bg=(255, 255, 255)) -> Image.Image:
    """Drop transparency onto a solid background (needed for JPEG)."""
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        canvas = Image.new("RGB", img.size, bg)
        canvas.paste(img, mask=img.split()[-1])
        return canvas
    return img.convert("RGB")


def _encode(img: Image.Image, fmt: str, quality: int = 90):
    """Return (bytes, mime, ext) for the given Pillow format key."""
    pil_fmt = PIL_FORMAT.get(fmt.lower(), "PNG")
    out = io.BytesIO()
    if pil_fmt in ("JPEG", "BMP"):
        img = _flatten(img)
    if pil_fmt == "JPEG":
        img.save(out, format="JPEG", quality=quality, optimize=True)
    elif pil_fmt == "WEBP":
        img.save(out, format="WEBP", quality=quality)
    elif pil_fmt == "PNG":
        img.save(out, format="PNG", optimize=True)
    else:
        img.save(out, format=pil_fmt)
    ext = "jpg" if pil_fmt == "JPEG" else pil_fmt.lower()
    return out.getvalue(), MIME[pil_fmt], ext


# --------------------------- Tools ---------------------------------------

def compress_image(data: bytes, quality: int = 70, fmt: str = "jpg"):
    img = _open(data)
    return _encode(img, fmt, quality=int(quality))


def resize_image(data: bytes, width: int = 0, height: int = 0,
                 percent: float = 0, keep_aspect: bool = True):
    img = _open(data)
    w, h = img.size
    if percent and float(percent) > 0:
        nw = max(1, int(w * float(percent) / 100))
        nh = max(1, int(h * float(percent) / 100))
    else:
        width, height = int(width or 0), int(height or 0)
        if keep_aspect:
            if width and not height:
                nh = max(1, int(h * width / w)); nw = width
            elif height and not width:
                nw = max(1, int(w * height / h)); nh = height
            elif width and height:
                ratio = min(width / w, height / h)
                nw, nh = max(1, int(w * ratio)), max(1, int(h * ratio))
            else:
                nw, nh = w, h
        else:
            nw, nh = width or w, height or h
    img = img.resize((nw, nh), Image.LANCZOS)
    fmt = "png" if img.mode in ("RGBA", "P", "LA") else "jpg"
    return _encode(img, fmt, quality=92)


def crop_image(data: bytes, x: int = 0, y: int = 0, width: int = 0, height: int = 0):
    img = _open(data)
    w, h = img.size
    x, y = max(0, int(x)), max(0, int(y))
    cw = int(width) if int(width) > 0 else w - x
    ch = int(height) if int(height) > 0 else h - y
    box = (x, y, min(w, x + cw), min(h, y + ch))
    img = img.crop(box)
    fmt = "png" if img.mode in ("RGBA", "P", "LA") else "jpg"
    return _encode(img, fmt, quality=92)


def convert_image(data: bytes, target: str = "png", quality: int = 90):
    img = _open(data)
    # Animated GIF -> take first frame when converting to a static format.
    if getattr(img, "is_animated", False) and target.lower() != "gif":
        img.seek(0)
    return _encode(img, target, quality=int(quality))


def adjust_image(data: bytes, brightness: float = 1.0, contrast: float = 1.0,
                 saturation: float = 1.0, sharpness: float = 1.0,
                 filter_name: str = "none"):
    """Lightweight photo editor: enhancements + an optional filter."""
    img = _open(data).convert("RGB")
    if float(brightness) != 1.0:
        img = ImageEnhance.Brightness(img).enhance(float(brightness))
    if float(contrast) != 1.0:
        img = ImageEnhance.Contrast(img).enhance(float(contrast))
    if float(saturation) != 1.0:
        img = ImageEnhance.Color(img).enhance(float(saturation))
    if float(sharpness) != 1.0:
        img = ImageEnhance.Sharpness(img).enhance(float(sharpness))

    if filter_name == "grayscale":
        img = ImageOps.grayscale(img).convert("RGB")
    elif filter_name == "sepia":
        gray = ImageOps.grayscale(img)
        sepia = Image.merge("RGB", [
            gray.point(lambda p: min(255, int(p * 1.07))),
            gray.point(lambda p: int(p * 0.74)),
            gray.point(lambda p: int(p * 0.43)),
        ])
        img = sepia
    elif filter_name == "blur":
        img = img.filter(ImageFilter.GaussianBlur(3))
    elif filter_name == "sharpen":
        img = img.filter(ImageFilter.SHARPEN)
    elif filter_name == "invert":
        img = ImageOps.invert(img)
    return _encode(img, "jpg", quality=92)


def upscale_image(data: bytes, scale: int = 2):
    """High-quality upscale via Lanczos resampling plus an unsharp pass."""
    img = _open(data)
    scale = max(2, min(4, int(scale)))
    nw, nh = img.width * scale, img.height * scale
    # Cap output to avoid huge memory use.
    if nw * nh > 40_000_000:
        raise ValueError("Gambar terlalu besar untuk di-upscale sebanyak itu.")
    img = img.resize((nw, nh), Image.LANCZOS)
    img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=120, threshold=2))
    fmt = "png" if img.mode in ("RGBA", "P", "LA") else "jpg"
    return _encode(img, fmt, quality=94)


_WM_POS = {
    "bottom-right": (1, 1), "bottom-left": (0, 1), "top-right": (1, 0),
    "top-left": (0, 0), "center": (0.5, 0.5),
}


def watermark_image(data: bytes, text: str = "watermark", color: str = "#ffffff",
                    opacity: float = 0.5, position: str = "bottom-right",
                    fontsize: int = 0, tiled: bool = False):
    img = _open(data).convert("RGBA")
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    size = int(fontsize) if int(fontsize) > 0 else max(16, img.width // 18)
    try:
        font = ImageFont.truetype(FONT_BOLD, size)
    except Exception:
        font = ImageFont.load_default()
    rgb = _hex_rgb(color)
    alpha = int(max(0.05, min(1.0, float(opacity))) * 255)
    fill = rgb + (alpha,)

    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]

    if tiled:
        step_x, step_y = tw + size * 2, th + size * 2
        for yy in range(0, img.height, step_y):
            for xx in range(0, img.width, step_x):
                draw.text((xx, yy), text, font=font, fill=fill)
    else:
        fx, fy = _WM_POS.get(position, _WM_POS["bottom-right"])
        margin = size // 2
        x = (img.width - tw - margin) * fx if fx != 0.5 else (img.width - tw) / 2
        y = (img.height - th - margin) * fy if fy != 0.5 else (img.height - th) / 2
        x = max(margin, x) if fx == 0 else x
        y = max(margin, y) if fy == 0 else y
        draw.text((x, y), text, font=font, fill=fill)

    result = Image.alpha_composite(img, layer)
    fmt = "png"
    return _encode(result, fmt)


def meme_image(data: bytes, top: str = "", bottom: str = ""):
    img = _open(data).convert("RGB")
    draw = ImageDraw.Draw(img)
    size = max(20, img.width // 9)
    try:
        font = ImageFont.truetype(FONT_BOLD, size)
    except Exception:
        font = ImageFont.load_default()
    stroke = max(2, size // 12)

    def centered(text, top_anchor):
        text = (text or "").upper()
        if not text:
            return
        bbox = draw.textbbox((0, 0), text, font=font, stroke_width=stroke)
        tw = bbox[2] - bbox[0]
        x = (img.width - tw) / 2
        y = 10 if top_anchor else img.height - (bbox[3] - bbox[1]) - 20
        draw.text((x, y), text, font=font, fill="white",
                  stroke_width=stroke, stroke_fill="black")

    centered(top, True)
    centered(bottom, False)
    return _encode(img, "jpg", quality=92)


def rotate_image(data: bytes, angle: int = 90):
    img = _open(data)
    has_alpha = img.mode in ("RGBA", "LA", "P")
    img = img.convert("RGBA") if has_alpha else img.convert("RGB")
    fillcolor = (0, 0, 0, 0) if has_alpha else (255, 255, 255)
    img = img.rotate(-int(angle), expand=True, fillcolor=fillcolor)
    fmt = "png" if has_alpha else "jpg"
    return _encode(img, fmt, quality=92)


def html_to_image(html: str):
    """Render HTML to a PNG via PyMuPDF (first page)."""
    import fitz
    from . import pdf_tools
    pdf = pdf_tools.html_to_pdf(html)
    doc = fitz.open(stream=pdf, filetype="pdf")
    pix = doc[0].get_pixmap(matrix=fitz.Matrix(2, 2))
    data = pix.tobytes("png")
    doc.close()
    return data, "image/png", "png"


def blur_face(data: bytes, strength: int = 35):
    """Detect faces with OpenCV Haar cascade and blur them."""
    import cv2
    img = _open(data).convert("RGB")
    arr = np.array(img)[:, :, ::-1].copy()  # RGB -> BGR
    gray = cv2.cvtColor(arr, cv2.COLOR_BGR2GRAY)
    cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    faces = cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5,
                                     minSize=(30, 30))
    if len(faces) == 0:
        raise ValueError("Tidak ada wajah terdeteksi pada gambar.")
    k = max(11, int(strength) | 1)  # kernel must be odd
    for (x, y, w, h) in faces:
        roi = arr[y:y + h, x:x + w]
        arr[y:y + h, x:x + w] = cv2.GaussianBlur(roi, (k, k), 0)
    result = Image.fromarray(arr[:, :, ::-1])  # BGR -> RGB
    return _encode(result, "jpg", quality=92)


def color_background(data: bytes, color: str = "#ffffff", remove_first: bool = True):
    """Replace the background with a solid color (red, blue, etc.). When
    remove_first is True the subject is auto-extracted with rembg first."""
    from . import image_tools
    if remove_first:
        data = image_tools.remove_background(data)
    img = _open(data).convert("RGBA")
    if (color or "").lower() in ("transparent", "none", ""):
        out = io.BytesIO(); img.save(out, format="PNG"); return out.getvalue(), "image/png", "png"
    canvas = Image.new("RGBA", img.size, _hex_rgb(color) + (255,))
    canvas.paste(img, mask=img.split()[-1])
    return _encode(canvas.convert("RGB"), "jpg", quality=94)

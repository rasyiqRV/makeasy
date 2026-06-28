"""Image processing helpers: background removal and sticker-style stroke."""
import io
from functools import lru_cache

from PIL import Image, ImageFilter


@lru_cache(maxsize=1)
def _get_session():
    """Lazily create a rembg session (downloads the model on first use)."""
    from rembg import new_session
    return new_session("u2net")


def remove_background(data: bytes) -> bytes:
    """Return a PNG with the background removed (transparent)."""
    from rembg import remove
    img = Image.open(io.BytesIO(data)).convert("RGBA")
    result = remove(img, session=_get_session())
    out = io.BytesIO()
    result.save(out, format="PNG")
    return out.getvalue()


def _hex_to_rgba(color: str) -> tuple:
    color = color.lstrip("#")
    if len(color) == 3:
        color = "".join(c * 2 for c in color)
    r = int(color[0:2], 16)
    g = int(color[2:4], 16)
    b = int(color[4:6], 16)
    return (r, g, b, 255)


def add_stroke(data: bytes, color: str = "#ffffff", width: int = 12) -> bytes:
    """Add a solid colored outline around the opaque subject of an image.

    Works best on an image that already has a transparent background.
    """
    img = Image.open(io.BytesIO(data)).convert("RGBA")
    width = max(1, int(width))

    # Pad the canvas so the stroke is not clipped at the edges.
    pad = width + 4
    padded = Image.new("RGBA", (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    padded.paste(img, (pad, pad))

    # Extract the alpha mask of the subject.
    alpha = padded.split()[-1]

    # Dilate the mask by `width` pixels to build the stroke region.
    # MaxFilter kernel size must be odd.
    kernel = width * 2 + 1
    dilated = alpha.filter(ImageFilter.MaxFilter(kernel if kernel <= 19 else 19))
    # For wider strokes apply the filter repeatedly.
    if kernel > 19:
        passes = kernel // 19
        for _ in range(passes):
            dilated = dilated.filter(ImageFilter.MaxFilter(19))

    # Smooth the edge a little.
    dilated = dilated.filter(ImageFilter.GaussianBlur(0.6))

    # Build the colored stroke layer using the dilated mask.
    stroke_layer = Image.new("RGBA", padded.size, _hex_to_rgba(color))
    stroke_layer.putalpha(dilated)

    # Composite: stroke underneath, original subject on top.
    result = Image.alpha_composite(stroke_layer, padded)

    out = io.BytesIO()
    result.save(out, format="PNG")
    return out.getvalue()

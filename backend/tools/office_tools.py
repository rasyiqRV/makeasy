"""Conversions that rely on external binaries: LibreOffice and Ghostscript."""
import os
import shutil
import subprocess
import tempfile
import uuid

SOFFICE = shutil.which("soffice") or shutil.which("libreoffice")
GHOSTSCRIPT = shutil.which("gs")


def office_to_pdf(data: bytes, filename: str) -> bytes:
    """Convert a Word/PowerPoint/Excel/ODF document to PDF using LibreOffice."""
    if not SOFFICE:
        raise RuntimeError("LibreOffice (soffice) tidak ditemukan di server.")

    ext = os.path.splitext(filename)[1] or ".docx"
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, f"input{ext}")
        with open(src, "wb") as f:
            f.write(data)

        # Use an isolated user profile so concurrent conversions don't clash.
        profile = os.path.join(tmp, f"profile-{uuid.uuid4().hex}")
        cmd = [
            SOFFICE,
            "--headless",
            "--norestore",
            f"-env:UserInstallation=file://{profile}",
            "--convert-to", "pdf",
            "--outdir", tmp,
            src,
        ]
        proc = subprocess.run(cmd, capture_output=True, timeout=120)
        if proc.returncode != 0:
            raise RuntimeError(
                f"Konversi gagal: {proc.stderr.decode(errors='ignore')[:300]}"
            )

        out_path = os.path.join(tmp, "input.pdf")
        if not os.path.exists(out_path):
            raise RuntimeError("File PDF hasil konversi tidak ditemukan.")
        with open(out_path, "rb") as f:
            return f.read()


def pdf_to_pdfa(data: bytes) -> bytes:
    """Convert a PDF to PDF/A-2b using Ghostscript for long-term archiving."""
    if not GHOSTSCRIPT:
        raise RuntimeError("Ghostscript (gs) tidak ditemukan di server.")

    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "input.pdf")
        out = os.path.join(tmp, "output.pdf")
        with open(src, "wb") as f:
            f.write(data)

        cmd = [
            GHOSTSCRIPT,
            "-dPDFA=2",
            "-dBATCH",
            "-dNOPAUSE",
            "-dNOOUTERSAVE",
            "-sColorConversionStrategy=UseDeviceIndependentColor",
            "-sDEVICE=pdfwrite",
            "-dPDFACompatibilityPolicy=1",
            f"-sOutputFile={out}",
            src,
        ]
        proc = subprocess.run(cmd, capture_output=True, timeout=120)
        if not os.path.exists(out):
            raise RuntimeError(
                f"Konversi PDF/A gagal: {proc.stderr.decode(errors='ignore')[:300]}"
            )
        with open(out, "rb") as f:
            return f.read()

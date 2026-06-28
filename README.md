# DocuFlow

Aplikasi web alat dokumen — backend **Python (FastAPI)** dan frontend **React (Vite)**.
Terinspirasi iLovePDF tapi dengan brand, tema, dan tata letak sendiri. Semua proses
berjalan di server lokal kamu, file tidak dikirim ke pihak ketiga.

## Fitur (21+ alat)

### Atur PDF
- **Gabung PDF**, **Pisah PDF** (rentang halaman), **Kompres PDF**
- **Organisir PDF** — susun ulang & hapus halaman
- **Repair PDF** — perbaiki file rusak

### Konversi ke PDF
- **Word ke PDF**, **PowerPoint ke PDF**, **Excel ke PDF** (via LibreOffice)
- **JPG ke PDF**, **HTML ke PDF**, **Scan ke PDF** (efek hasil scan)

### Konversi dari PDF
- **PDF ke JPG** (ZIP gambar)
- **PDF ke PDF/A** (arsip jangka panjang, via Ghostscript)
- **OCR PDF** — PDF hasil scan jadi teks yang bisa dicari (RapidOCR / ONNX)

### Edit PDF
- **Putar PDF**, **Nomor Halaman**, **Watermark** (teks diagonal berwarna)
- **Edit PDF** (tambah teks), **Tanda Tangan PDF** (stempel gambar)
- **Crop PDF** — pangkas margin tiap sisi (persen atau poin)
- **PDF Forms** — deteksi field otomatis, isi, dan ratakan (flatten)

### Keamanan PDF
- **Proteksi PDF** (AES-256), **Buka Kunci PDF**
- **Redaksi PDF** — hapus permanen teks sensitif (konten benar-benar dihapus)

### AI & Teks
- **Ringkas PDF** — ringkasan ekstraktif otomatis (offline)
- **Terjemah PDF** — terjemahkan dokumen/teks ke banyak bahasa

### Atur PDF (tambahan)
- **Bandingkan PDF** — diff dua versi dokumen, perubahan disorot (hijau/merah)

### Studio Foto
- **Hapus Background** otomatis (rembg / U2-Net)
- **Background Berwarna** — ganti latar dengan warna solid (merah, biru, dll)
- **Stroke Garis Tepi** — outline berwarna, warna & ketebalan bebas, preview langsung

### Alat Gambar (gaya iLoveIMG)
- **Kompres Gambar**, **Ubah Ukuran**, **Crop Gambar**, **Putar Gambar**
- **Konversi Gambar** (JPG/PNG/WEBP/GIF/BMP/TIFF)
- **Photo Editor** (kecerahan, kontras, saturasi, ketajaman, filter)
- **Upscale Gambar** (Lanczos + unsharp), **Watermark Gambar**
- **Pembuat Meme**, **HTML ke Gambar**, **Blur Wajah** (OpenCV)
- **Background Berwarna** — hapus latar lalu isi warna solid

Semua hasil bisa diunduh langsung dari browser.

## Dependensi sistem
- **LibreOffice** (`soffice`) — untuk Word/PowerPoint/Excel ke PDF
- **Ghostscript** (`gs`) — untuk PDF/A
- Selebihnya lewat pip (lihat `backend/requirements.txt`)

> Model AI untuk hapus-background (~176 MB) dan OCR diunduh otomatis saat pertama
> kali dipakai, lalu berjalan offline.

## Menjalankan

### Cara cepat (dua server sekaligus)
```bash
./start.sh
```

### Manual

Backend (port 8000):
```bash
cd backend
python3 -m virtualenv venv          # atau: python3 -m venv venv
./venv/bin/pip install -r requirements.txt
./venv/bin/uvicorn main:app --reload --port 8000
```

Frontend (port 5173):
```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173. Vite mem-proxy `/api/*` ke backend di port 8000.

### Build produksi frontend
```bash
cd frontend && npm run build      # hasil di frontend/dist
```

## Struktur
```
webpdftoword/
├── backend/
│   ├── main.py                 # endpoint FastAPI
│   ├── tools/
│   │   ├── pdf_tools.py        # gabung, pisah, watermark, nomor, dll
│   │   ├── image_tools.py      # hapus background + stroke
│   │   ├── office_tools.py     # LibreOffice & Ghostscript
│   │   └── ocr_tools.py        # OCR (RapidOCR + lapisan teks)
│   └── requirements.txt
└── frontend/
    └── src/
        ├── tools.js            # katalog alat (config-driven)
        ├── pages/              # Home, ToolPage, PhotoStudio
        └── components/         # Navbar, Icon
```

## Catatan
- CORS dibuka penuh untuk pengembangan lokal — perketat sebelum produksi.
- Belum ada autentikasi; jangan ekspos langsung ke internet tanpa pengamanan.
- **Terjemah PDF** mengirim teks ke layanan terjemahan daring (Google Translate via
  `deep-translator`), jadi fitur ini butuh koneksi internet. Fitur lain berjalan lokal.
- **Ringkas PDF** memakai metode ekstraktif (memilih kalimat terpenting), bukan
  model generatif — berjalan sepenuhnya offline.

// Tool catalog grouped by category. PDF tools are config-driven so a single
// page component can render and run all of them.

export const CATEGORIES = [
  { id: 'organize', label: 'Atur PDF' },
  { id: 'convert-to', label: 'Konversi ke PDF' },
  { id: 'convert-from', label: 'Konversi dari PDF' },
  { id: 'edit', label: 'Edit PDF' },
  { id: 'security', label: 'Keamanan PDF' },
  { id: 'ai', label: 'AI & Teks' },
  { id: 'image', label: 'Alat Gambar' },
  { id: 'photo', label: 'Studio Foto' },
]

export const TOOLS = [
  // -------- Atur PDF --------
  {
    id: 'merge', title: 'Gabung PDF', category: 'organize', icon: 'merge', color: '#4f46e5',
    desc: 'Gabungkan beberapa PDF menjadi satu file sesuai urutan yang kamu mau.',
    endpoint: '/api/pdf/merge', multiple: true, accept: 'application/pdf',
    fileField: 'files', minFiles: 2, fields: [],
  },
  {
    id: 'split', title: 'Pisah PDF', category: 'organize', icon: 'split', color: '#0ea5e9',
    desc: 'Pisahkan halaman PDF menjadi beberapa file terpisah.',
    endpoint: '/api/pdf/split', accept: 'application/pdf', fileField: 'file',
    fields: [{ name: 'ranges', label: 'Rentang halaman (mis. 1-3,5,7-9). Kosongkan = tiap halaman.', type: 'text', default: '' }],
  },
  {
    id: 'compress', title: 'Kompres PDF', category: 'organize', icon: 'compress', color: '#06b6d4',
    desc: 'Kurangi ukuran file PDF dengan tetap menjaga kualitas terbaik.',
    endpoint: '/api/pdf/compress', accept: 'application/pdf', fileField: 'file', fields: [],
  },
  {
    id: 'organize', title: 'Organisir PDF', category: 'organize', icon: 'organize', color: '#8b5cf6',
    desc: 'Susun ulang dan hapus halaman. Tentukan urutan akhir yang kamu inginkan.',
    endpoint: '/api/pdf/organize', accept: 'application/pdf', fileField: 'file',
    fields: [{ name: 'order', label: 'Urutan halaman akhir (mis. 3,1,2). Halaman yang tidak ditulis akan dihapus.', type: 'text', default: '' }],
  },
  {
    id: 'repair', title: 'Repair PDF', category: 'organize', icon: 'repair', color: '#14b8a6',
    desc: 'Perbaiki PDF yang rusak dan pulihkan data sebisa mungkin.',
    endpoint: '/api/pdf/repair', accept: 'application/pdf', fileField: 'file', fields: [],
  },
  {
    id: 'compare', title: 'Bandingkan PDF', category: 'organize', icon: 'compare', color: '#0284c7',
    desc: 'Bandingkan dua versi dokumen dan lihat perubahannya yang disorot.',
    endpoint: '/api/pdf/compare', multiple: true, accept: 'application/pdf',
    fileField: 'files', minFiles: 2, fields: [],
  },

  // -------- Konversi ke PDF --------
  {
    id: 'word', title: 'Word ke PDF', category: 'convert-to', icon: 'word', color: '#2563eb',
    desc: 'Ubah dokumen DOC dan DOCX menjadi PDF yang rapi.',
    endpoint: '/api/pdf/office', accept: '.doc,.docx,.odt,.rtf,.txt', fileField: 'file', fields: [],
  },
  {
    id: 'ppt', title: 'PowerPoint ke PDF', category: 'convert-to', icon: 'ppt', color: '#ea580c',
    desc: 'Ubah slide PPT dan PPTX menjadi PDF dengan mudah.',
    endpoint: '/api/pdf/office', accept: '.ppt,.pptx,.odp', fileField: 'file', fields: [],
  },
  {
    id: 'excel', title: 'Excel ke PDF', category: 'convert-to', icon: 'excel', color: '#16a34a',
    desc: 'Ubah spreadsheet XLS dan XLSX menjadi PDF.',
    endpoint: '/api/pdf/office', accept: '.xls,.xlsx,.ods,.csv', fileField: 'file', fields: [],
  },
  {
    id: 'from-jpg', title: 'JPG ke PDF', category: 'convert-to', icon: 'image', color: '#f59e0b',
    desc: 'Gabungkan beberapa gambar menjadi satu file PDF.',
    endpoint: '/api/pdf/from-jpg', multiple: true, accept: 'image/*', fileField: 'files', minFiles: 1, fields: [],
  },
  {
    id: 'html', title: 'HTML ke PDF', category: 'convert-to', icon: 'html', color: '#db2777',
    desc: 'Tempel markup HTML dan ubah menjadi dokumen PDF.',
    endpoint: '/api/pdf/html', noFile: true,
    fields: [{ name: 'html', label: 'Kode HTML', type: 'textarea', default: '<h1>Judul</h1>\n<p>Tulis konten <b>HTML</b> di sini.</p>', required: true }],
  },
  {
    id: 'scan', title: 'Scan ke PDF', category: 'convert-to', icon: 'scan', color: '#0d9488',
    desc: 'Ubah foto dokumen menjadi PDF dengan efek hasil scan.',
    endpoint: '/api/pdf/scan', multiple: true, accept: 'image/*', fileField: 'files', minFiles: 1,
    fields: [{ name: 'mode', label: 'Mode', type: 'select', default: 'grayscale', options: [
      { value: 'color', label: 'Warna' },
      { value: 'grayscale', label: 'Hitam-putih (abu)' },
      { value: 'bw', label: 'Kontras tinggi (B/W)' },
    ] }],
  },

  // -------- Konversi dari PDF --------
  {
    id: 'to-jpg', title: 'PDF ke JPG', category: 'convert-from', icon: 'image', color: '#f59e0b',
    desc: 'Ubah setiap halaman PDF menjadi gambar JPG berkualitas tinggi.',
    endpoint: '/api/pdf/to-jpg', accept: 'application/pdf', fileField: 'file', outName: 'images.zip',
    fields: [{ name: 'dpi', label: 'Resolusi (DPI)', type: 'select', default: '150', options: [
      { value: '100', label: '100 (kecil)' }, { value: '150', label: '150 (normal)' }, { value: '300', label: '300 (tajam)' },
    ] }],
  },
  {
    id: 'pdfa', title: 'PDF ke PDF/A', category: 'convert-from', icon: 'pdfa', color: '#7c3aed',
    desc: 'Ubah PDF ke format PDF/A standar untuk arsip jangka panjang.',
    endpoint: '/api/pdf/to-pdfa', accept: 'application/pdf', fileField: 'file', fields: [],
  },
  {
    id: 'ocr', title: 'OCR PDF', category: 'convert-from', icon: 'ocr', color: '#0891b2',
    desc: 'Ubah PDF hasil scan menjadi PDF yang teksnya bisa dicari dan disalin.',
    endpoint: '/api/pdf/ocr', accept: 'application/pdf', fileField: 'file', fields: [],
  },

  // -------- Edit PDF --------
  {
    id: 'rotate', title: 'Putar PDF', category: 'edit', icon: 'rotate', color: '#6366f1',
    desc: 'Putar semua halaman PDF sesuai sudut yang kamu pilih.',
    endpoint: '/api/pdf/rotate', accept: 'application/pdf', fileField: 'file',
    fields: [{ name: 'angle', label: 'Sudut putar', type: 'select', default: '90', options: [
      { value: '90', label: '90° searah jarum jam' }, { value: '180', label: '180°' }, { value: '270', label: '90° berlawanan' },
    ] }],
  },
  {
    id: 'page-numbers', title: 'Nomor Halaman', category: 'edit', icon: 'hash', color: '#9333ea',
    desc: 'Tambahkan nomor halaman dengan posisi dan format yang fleksibel.',
    endpoint: '/api/pdf/page-numbers', accept: 'application/pdf', fileField: 'file',
    fields: [
      { name: 'position', label: 'Posisi', type: 'select', default: 'bottom-center', options: [
        { value: 'bottom-center', label: 'Bawah tengah' }, { value: 'bottom-right', label: 'Bawah kanan' },
        { value: 'bottom-left', label: 'Bawah kiri' }, { value: 'top-center', label: 'Atas tengah' },
        { value: 'top-right', label: 'Atas kanan' }, { value: 'top-left', label: 'Atas kiri' },
      ] },
      { name: 'fmt', label: 'Format', type: 'select', default: 'n_of_total', options: [
        { value: 'n_of_total', label: '1 / N' }, { value: 'page_n', label: 'Page 1' }, { value: 'number', label: '1' },
      ] },
      { name: 'start', label: 'Mulai dari nomor', type: 'number', default: '1' },
      { name: 'fontsize', label: 'Ukuran font', type: 'number', default: '12' },
    ],
  },
  {
    id: 'watermark', title: 'Watermark', category: 'edit', icon: 'watermark', color: '#c026d3',
    desc: 'Beri cap teks diagonal di seluruh halaman dengan warna pilihanmu.',
    endpoint: '/api/pdf/watermark', accept: 'application/pdf', fileField: 'file',
    fields: [
      { name: 'text', label: 'Teks watermark', type: 'text', default: 'RAHASIA', required: true },
      { name: 'color', label: 'Warna', type: 'color', default: '#ff0000' },
      { name: 'opacity', label: 'Transparansi (0.05 - 1)', type: 'number', default: '0.3' },
      { name: 'fontsize', label: 'Ukuran font', type: 'number', default: '48' },
      { name: 'rotate', label: 'Rotasi (derajat)', type: 'number', default: '45' },
    ],
  },
  {
    id: 'edit', title: 'Edit PDF', category: 'edit', icon: 'edit', color: '#7c3aed',
    desc: 'Tambahkan teks ke halaman PDF di posisi yang kamu tentukan.',
    endpoint: '/api/pdf/edit', accept: 'application/pdf', fileField: 'file',
    fields: [
      { name: 'text', label: 'Teks', type: 'text', default: '', required: true },
      { name: 'page', label: 'Halaman ke-', type: 'number', default: '1' },
      { name: 'x_pct', label: 'Posisi X (% dari kiri)', type: 'number', default: '10' },
      { name: 'y_pct', label: 'Posisi Y (% dari atas)', type: 'number', default: '10' },
      { name: 'fontsize', label: 'Ukuran font', type: 'number', default: '18' },
      { name: 'color', label: 'Warna', type: 'color', default: '#000000' },
    ],
  },
  {
    id: 'sign', title: 'Tanda Tangan PDF', category: 'edit', icon: 'sign', color: '#4338ca',
    desc: 'Bubuhkan gambar tanda tangan atau stempel ke dalam PDF.',
    endpoint: '/api/pdf/sign', accept: 'application/pdf', fileField: 'file',
    secondFile: { field: 'signature', label: 'Gambar tanda tangan (PNG transparan disarankan)', accept: 'image/*' },
    fields: [
      { name: 'page', label: 'Halaman ke-', type: 'number', default: '1' },
      { name: 'x_pct', label: 'Posisi X (% dari kiri)', type: 'number', default: '60' },
      { name: 'y_pct', label: 'Posisi Y (% dari atas)', type: 'number', default: '80' },
      { name: 'width_pct', label: 'Lebar (% halaman)', type: 'number', default: '25' },
    ],
  },
  {
    id: 'crop', title: 'Crop PDF', category: 'edit', icon: 'crop', color: '#a855f7',
    desc: 'Pangkas margin halaman PDF dari setiap sisi sesuai kebutuhan.',
    endpoint: '/api/pdf/crop', accept: 'application/pdf', fileField: 'file',
    fields: [
      { name: 'unit', label: 'Satuan', type: 'select', default: 'pct', options: [
        { value: 'pct', label: 'Persen (%)' }, { value: 'pt', label: 'Poin (pt)' },
      ] },
      { name: 'top', label: 'Margin atas', type: 'number', default: '5' },
      { name: 'right', label: 'Margin kanan', type: 'number', default: '5' },
      { name: 'bottom', label: 'Margin bawah', type: 'number', default: '5' },
      { name: 'left', label: 'Margin kiri', type: 'number', default: '5' },
    ],
  },
  {
    id: 'forms', title: 'PDF Forms', category: 'edit', icon: 'forms', color: '#6d28d9',
    desc: 'Deteksi field formulir otomatis lalu isi dan ratakan (flatten) PDF.',
    route: '/forms',
  },

  // -------- Keamanan --------
  {
    id: 'protect', title: 'Proteksi PDF', category: 'security', icon: 'lock', color: '#1e293b',
    desc: 'Kunci PDF dengan kata sandi enkripsi AES-256.',
    endpoint: '/api/pdf/protect', accept: 'application/pdf', fileField: 'file',
    fields: [{ name: 'password', label: 'Kata sandi', type: 'password', default: '', required: true }],
  },
  {
    id: 'unlock', title: 'Buka Kunci PDF', category: 'security', icon: 'unlock', color: '#0f766e',
    desc: 'Hapus kata sandi dari PDF yang terkunci.',
    endpoint: '/api/pdf/unlock', accept: 'application/pdf', fileField: 'file',
    fields: [{ name: 'password', label: 'Kata sandi saat ini', type: 'password', default: '', required: true }],
  },
  {
    id: 'redact', title: 'Redaksi PDF', category: 'security', icon: 'redact', color: '#334155',
    desc: 'Hapus permanen teks sensitif dengan menutupnya secara menyeluruh.',
    endpoint: '/api/pdf/redact', accept: 'application/pdf', fileField: 'file',
    fields: [{ name: 'terms', label: 'Kata/frasa yang diredaksi (pisahkan dengan koma)', type: 'text', default: '', required: true }],
  },

  // -------- AI & Teks --------
  {
    id: 'summarize', title: 'Ringkas PDF', category: 'ai', icon: 'ai', color: '#7c3aed',
    desc: 'Hasilkan ringkasan singkat dari dokumen atau teks secara otomatis.',
    route: '/summarize',
  },
  {
    id: 'translate', title: 'Terjemah PDF', category: 'ai', icon: 'translate', color: '#9333ea',
    desc: 'Terjemahkan dokumen atau teks ke berbagai bahasa.',
    route: '/translate',
  },

  // -------- Alat Gambar (iLoveIMG-style) --------
  {
    id: 'img-compress', title: 'Kompres Gambar', category: 'image', icon: 'compress', color: '#16a34a',
    desc: 'Perkecil ukuran JPG, PNG, WEBP, atau GIF dengan kualitas tetap baik.',
    endpoint: '/api/img/compress', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'quality', label: 'Kualitas', type: 'range', min: 10, max: 100, step: 1, default: '70' },
      { name: 'fmt', label: 'Format hasil', type: 'select', default: 'jpg', options: [
        { value: 'jpg', label: 'JPG' }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WEBP' } ] },
    ],
  },
  {
    id: 'img-resize', title: 'Ubah Ukuran', category: 'image', icon: 'resize', color: '#0ea5e9',
    desc: 'Ubah dimensi gambar lewat piksel atau persentase.',
    endpoint: '/api/img/resize', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'percent', label: 'Skala persen (0 = pakai piksel di bawah)', type: 'number', default: '50' },
      { name: 'width', label: 'Lebar (px, 0 = otomatis)', type: 'number', default: '0' },
      { name: 'height', label: 'Tinggi (px, 0 = otomatis)', type: 'number', default: '0' },
      { name: 'keep_aspect', label: 'Jaga rasio aspek', type: 'checkbox', default: 'true' },
    ],
  },
  {
    id: 'img-crop', title: 'Crop Gambar', category: 'image', icon: 'crop', color: '#06b6d4',
    desc: 'Pangkas gambar pada area tertentu (x, y, lebar, tinggi).',
    endpoint: '/api/img/crop', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'x', label: 'X (px dari kiri)', type: 'number', default: '0' },
      { name: 'y', label: 'Y (px dari atas)', type: 'number', default: '0' },
      { name: 'width', label: 'Lebar (px, 0 = sampai tepi)', type: 'number', default: '0' },
      { name: 'height', label: 'Tinggi (px, 0 = sampai tepi)', type: 'number', default: '0' },
    ],
  },
  {
    id: 'img-convert', title: 'Konversi Gambar', category: 'image', icon: 'convert', color: '#f59e0b',
    desc: 'Ubah format gambar: ke/dari JPG, PNG, WEBP, GIF, BMP, TIFF.',
    endpoint: '/api/img/convert', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'target', label: 'Format tujuan', type: 'select', default: 'png', options: [
        { value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WEBP' },
        { value: 'gif', label: 'GIF' }, { value: 'bmp', label: 'BMP' }, { value: 'tiff', label: 'TIFF' } ] },
      { name: 'quality', label: 'Kualitas (untuk JPG/WEBP)', type: 'range', min: 10, max: 100, step: 1, default: '90' },
    ],
  },
  {
    id: 'img-edit', title: 'Photo Editor', category: 'image', icon: 'edit', color: '#db2777',
    desc: 'Atur kecerahan, kontras, saturasi, ketajaman, dan filter.',
    endpoint: '/api/img/edit', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'brightness', label: 'Kecerahan', type: 'range', min: 0.2, max: 2, step: 0.05, default: '1' },
      { name: 'contrast', label: 'Kontras', type: 'range', min: 0.2, max: 2, step: 0.05, default: '1' },
      { name: 'saturation', label: 'Saturasi', type: 'range', min: 0, max: 2, step: 0.05, default: '1' },
      { name: 'sharpness', label: 'Ketajaman', type: 'range', min: 0, max: 3, step: 0.05, default: '1' },
      { name: 'filter_name', label: 'Filter', type: 'select', default: 'none', options: [
        { value: 'none', label: 'Tanpa filter' }, { value: 'grayscale', label: 'Hitam-putih' },
        { value: 'sepia', label: 'Sepia' }, { value: 'sharpen', label: 'Pertajam' },
        { value: 'blur', label: 'Blur' }, { value: 'invert', label: 'Negatif' } ] },
    ],
  },
  {
    id: 'img-upscale', title: 'Upscale Gambar', category: 'image', icon: 'upscale', color: '#10b981',
    desc: 'Perbesar resolusi gambar dengan penajaman (Lanczos + unsharp).',
    endpoint: '/api/img/upscale', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'scale', label: 'Faktor perbesar', type: 'select', default: '2', options: [
        { value: '2', label: '2x' }, { value: '3', label: '3x' }, { value: '4', label: '4x' } ] },
    ],
  },
  {
    id: 'img-watermark', title: 'Watermark Gambar', category: 'image', icon: 'watermark', color: '#c026d3',
    desc: 'Cap teks ke gambar dengan warna, posisi, dan transparansi pilihan.',
    endpoint: '/api/img/watermark', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'text', label: 'Teks watermark', type: 'text', default: 'MakEasy', required: true },
      { name: 'color', label: 'Warna', type: 'color', default: '#ffffff' },
      { name: 'opacity', label: 'Transparansi', type: 'range', min: 0.05, max: 1, step: 0.05, default: '0.5' },
      { name: 'position', label: 'Posisi', type: 'select', default: 'bottom-right', options: [
        { value: 'bottom-right', label: 'Bawah kanan' }, { value: 'bottom-left', label: 'Bawah kiri' },
        { value: 'top-right', label: 'Atas kanan' }, { value: 'top-left', label: 'Atas kiri' },
        { value: 'center', label: 'Tengah' } ] },
      { name: 'tiled', label: 'Ulangi memenuhi gambar (tiled)', type: 'checkbox', default: 'false' },
    ],
  },
  {
    id: 'img-meme', title: 'Pembuat Meme', category: 'image', icon: 'meme', color: '#8b5cf6',
    desc: 'Tambah teks atas & bawah gaya meme klasik dengan outline.',
    endpoint: '/api/img/meme', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'top', label: 'Teks atas', type: 'text', default: '' },
      { name: 'bottom', label: 'Teks bawah', type: 'text', default: '' },
    ],
  },
  {
    id: 'img-rotate', title: 'Putar Gambar', category: 'image', icon: 'rotate', color: '#6366f1',
    desc: 'Putar gambar pada sudut berapa pun.',
    endpoint: '/api/img/rotate', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'angle', label: 'Sudut (derajat, searah jarum jam)', type: 'number', default: '90' },
    ],
  },
  {
    id: 'img-html', title: 'HTML ke Gambar', category: 'image', icon: 'html', color: '#ec4899',
    desc: 'Render markup HTML menjadi gambar PNG.',
    endpoint: '/api/img/html', noFile: true,
    fields: [{ name: 'html', label: 'Kode HTML', type: 'textarea', default: '<h1>Halo</h1>\n<p>HTML jadi gambar.</p>', required: true }],
  },
  {
    id: 'img-blur-face', title: 'Blur Wajah', category: 'image', icon: 'blur', color: '#3b82f6',
    desc: 'Deteksi wajah otomatis dan buramkan untuk menjaga privasi.',
    endpoint: '/api/img/blur-face', accept: 'image/*', fileField: 'file',
    fields: [{ name: 'strength', label: 'Kekuatan blur', type: 'range', min: 11, max: 99, step: 2, default: '35' }],
  },
  {
    id: 'img-bg-color', title: 'Background Berwarna', category: 'image', icon: 'palette', color: '#ef4444',
    desc: 'Hapus background lalu ganti dengan warna solid (merah, biru, dll).',
    endpoint: '/api/img/background-color', accept: 'image/*', fileField: 'file',
    fields: [
      { name: 'color', label: 'Warna background', type: 'color', default: '#ff0000' },
      { name: 'remove_first', label: 'Hapus background dulu (otomatis)', type: 'checkbox', default: 'true' },
    ],
  },

  // -------- Photo Studio --------
  {
    id: 'photo-studio', title: 'Studio Foto', category: 'photo', icon: 'magic', color: '#e11d48',
    desc: 'Hapus background, ganti dengan warna, dan tambah stroke garis tepi.',
    route: '/photo-studio', fields: [],
  },
]

export function getTool(id) {
  return TOOLS.find((t) => t.id === id)
}

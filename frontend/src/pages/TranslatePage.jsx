import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { postForm, postJson, downloadBlob } from '../api.js'
import Icon from '../components/Icon.jsx'

const LANGS = [
  { code: 'auto', label: 'Deteksi otomatis' },
  { code: 'en', label: 'Inggris' },
  { code: 'id', label: 'Indonesia' },
  { code: 'es', label: 'Spanyol' },
  { code: 'fr', label: 'Prancis' },
  { code: 'de', label: 'Jerman' },
  { code: 'ja', label: 'Jepang' },
  { code: 'ko', label: 'Korea' },
  { code: 'zh-CN', label: 'Mandarin' },
  { code: 'ar', label: 'Arab' },
  { code: 'ru', label: 'Rusia' },
  { code: 'pt', label: 'Portugis' },
  { code: 'hi', label: 'Hindi' },
]

export default function TranslatePage() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [source, setSource] = useState('auto')
  const [target, setTarget] = useState('en')
  const [layout, setLayout] = useState('keep')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [textResult, setTextResult] = useState('')
  const [pdfResult, setPdfResult] = useState(null)

  const canRun = (file || text.trim()) && !busy

  async function run() {
    setBusy(true)
    setError('')
    setTextResult('')
    setPdfResult(null)
    try {
      const fd = new FormData()
      fd.append('source', source)
      fd.append('target', target)
      if (file) {
        fd.append('file', file)
        fd.append('layout', layout)
        const { blob, filename } = await postForm('/api/text/translate', fd)
        setPdfResult({ blob, filename })
      } else {
        fd.append('text', text)
        const data = await postJson('/api/text/translate', fd)
        setTextResult(data.translated)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container tool-page">
      <Link to="/" className="back-link">← Semua alat</Link>
      <div className="tool-head">
        <span className="tool-icon lg" style={{ background: 'linear-gradient(135deg,#9333ea,#7c3aed)' }}>
          <Icon name="translate" size={30} color="#fff" />
        </span>
        <div>
          <h1>Terjemah PDF & Teks</h1>
          <p>Terjemahkan dokumen atau teks ke berbagai bahasa.</p>
        </div>
      </div>

      <div className="tool-card-panel">
        <div className="lang-row">
          <label className="field">
            <span>Dari</span>
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
          <div className="lang-arrow">→</div>
          <label className="field">
            <span>Ke</span>
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              {LANGS.filter((l) => l.code !== 'auto').map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
        </div>

        <div className="dropzone small" style={{ marginTop: 18 }} onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); setFile(e.dataTransfer.files[0]); setText('') }}>
          <input ref={inputRef} type="file" hidden accept="application/pdf"
            onChange={(e) => { setFile(e.target.files[0]); setText('') }} />
          <p className="dz-sub">{file ? `📄 ${file.name} → hasil berupa PDF` : 'Pilih PDF (hasil PDF), atau ketik teks di bawah'}</p>
        </div>

        {file && (
          <div className="output-mode">
            <span className="field-label">Format keluaran PDF</span>
            <div className="mode-options">
              <button type="button" className={`mode-card ${layout === 'keep' ? 'active' : ''}`}
                onClick={() => setLayout('keep')}>
                <strong>Pertahankan tata letak</strong>
                <span>Posisi, gambar, dan tata letak asli dijaga; teks diganti terjemahan.</span>
              </button>
              <button type="button" className={`mode-card ${layout === 'text' ? 'active' : ''}`}
                onClick={() => setLayout('text')}>
                <strong>Hanya teks</strong>
                <span>Susun ulang jadi dokumen teks bersih tanpa tata letak asli.</span>
              </button>
            </div>
          </div>
        )}

        <label className="field" style={{ marginTop: 18 }}>
          <span>Atau tempel teks</span>
          <textarea rows={5} value={text} placeholder="Tempel teks untuk diterjemahkan…"
            onChange={(e) => { setText(e.target.value); setFile(null) }} />
        </label>

        {error && <div className="alert error">{error}</div>}

        <button className="btn-primary" disabled={!canRun} onClick={run}>
          {busy ? 'Menerjemahkan…' : 'Terjemahkan'}
        </button>
        <p className="hint">Terjemahan diproses lewat layanan terjemahan daring (teks dikirim ke server Google Translate).</p>

        {textResult && (
          <div className="summary-result">
            <p className="summary-text">{textResult}</p>
            <div className="result-row">
              <button className="btn-ghost" onClick={() => navigator.clipboard.writeText(textResult)}>Salin</button>
              <button className="btn-ghost" onClick={() =>
                downloadBlob(new Blob([textResult], { type: 'text/plain' }), 'terjemahan.txt')}>Unduh .txt</button>
            </div>
          </div>
        )}

        {pdfResult && (
          <div className="result" style={{ boxShadow: 'none', border: 'none', padding: '24px 0' }}>
            <div className="result-check">✓</div>
            <h2>Selesai diterjemahkan!</h2>
            <button className="btn-primary" onClick={() => downloadBlob(pdfResult.blob, pdfResult.filename)}>
              ⬇ Unduh {pdfResult.filename}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

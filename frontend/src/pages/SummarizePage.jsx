import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { postJson, downloadBlob } from '../api.js'
import Icon from '../components/Icon.jsx'

export default function SummarizePage() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [sentences, setSentences] = useState(5)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const canRun = (file || text.trim()) && !busy

  async function run() {
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const fd = new FormData()
      if (file) fd.append('file', file)
      else fd.append('text', text)
      fd.append('sentences', sentences)
      const data = await postJson('/api/text/summarize', fd)
      setResult(data)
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
        <span className="tool-icon lg" style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
          <Icon name="ai" size={30} color="#fff" />
        </span>
        <div>
          <h1>Ringkas PDF & Teks</h1>
          <p>Ekstrak inti dokumen menjadi ringkasan singkat secara otomatis.</p>
        </div>
      </div>

      <div className="tool-card-panel">
        <div className="dropzone small" onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); setFile(e.dataTransfer.files[0]); setText('') }}>
          <input ref={inputRef} type="file" hidden accept="application/pdf"
            onChange={(e) => { setFile(e.target.files[0]); setText('') }} />
          <p className="dz-sub">{file ? `📄 ${file.name} (klik untuk ganti)` : 'Pilih PDF, atau ketik teks di bawah'}</p>
        </div>

        <label className="field" style={{ marginTop: 18 }}>
          <span>Atau tempel teks</span>
          <textarea rows={6} value={text} placeholder="Tempel artikel atau paragraf di sini…"
            onChange={(e) => { setText(e.target.value); setFile(null) }} />
        </label>

        <label className="field" style={{ marginTop: 16 }}>
          <span>Panjang ringkasan: {sentences} kalimat</span>
          <input type="range" min="1" max="12" value={sentences}
            onChange={(e) => setSentences(Number(e.target.value))} />
        </label>

        {error && <div className="alert error">{error}</div>}

        <button className="btn-primary" disabled={!canRun} onClick={run}>
          {busy ? 'Meringkas…' : 'Ringkas sekarang'}
        </button>

        {result && (
          <div className="summary-result">
            <div className="summary-meta">
              {result.original_words} kata → <b>{result.summary_words} kata</b>
            </div>
            <p className="summary-text">{result.summary}</p>
            <div className="result-row">
              <button className="btn-ghost" onClick={() => navigator.clipboard.writeText(result.summary)}>
                Salin
              </button>
              <button className="btn-ghost" onClick={() =>
                downloadBlob(new Blob([result.summary], { type: 'text/plain' }), 'ringkasan.txt')}>
                Unduh .txt
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { postForm, postJson, downloadBlob } from '../api.js'
import Icon from '../components/Icon.jsx'

export default function FormsPage() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [fields, setFields] = useState(null)
  const [values, setValues] = useState({})
  const [flatten, setFlatten] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function detect(f) {
    setFile(f)
    setError('')
    setResult(null)
    setBusy(true)
    try {
      const fd = new FormData()
      fd.append('file', f)
      const { fields } = await postJson('/api/pdf/forms/detect', fd)
      setFields(fields)
      const init = {}
      fields.forEach((fl) => (init[fl.name] = fl.value || ''))
      setValues(init)
    } catch (err) {
      setError(err.message)
      setFields([])
    } finally {
      setBusy(false)
    }
  }

  async function fill() {
    setBusy(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('values', JSON.stringify(values))
      fd.append('flatten', flatten)
      const { blob, filename } = await postForm('/api/pdf/forms/fill', fd)
      setResult({ blob, filename })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function set(name, v) {
    setValues((prev) => ({ ...prev, [name]: v }))
  }

  return (
    <div className="container tool-page">
      <Link to="/" className="back-link">← Semua alat</Link>
      <div className="tool-head">
        <span className="tool-icon lg" style={{ background: '#6d28d9' }}>
          <Icon name="forms" size={30} color="#fff" />
        </span>
        <div>
          <h1>PDF Forms</h1>
          <p>Deteksi field formulir otomatis, isi nilainya, lalu unduh PDF terisi.</p>
        </div>
      </div>

      <div className="tool-card-panel">
        {!file && (
          <div className="dropzone" onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); detect(e.dataTransfer.files[0]) }}>
            <input ref={inputRef} type="file" hidden accept="application/pdf"
              onChange={(e) => e.target.files[0] && detect(e.target.files[0])} />
            <div className="dz-plus">+</div>
            <p className="dz-title">Pilih PDF berformulir</p>
            <p className="dz-sub">Field akan terdeteksi otomatis</p>
          </div>
        )}

        {busy && !fields && <p className="hint">Mendeteksi field…</p>}

        {fields && fields.length === 0 && !busy && (
          <div className="alert error" style={{ marginTop: 0 }}>
            Tidak ada field formulir interaktif yang ditemukan di PDF ini.
          </div>
        )}

        {fields && fields.length > 0 && !result && (
          <>
            <p className="muted" style={{ marginTop: 0 }}>{fields.length} field ditemukan di {file.name}.</p>
            <div className="fields">
              {fields.map((f) => (
                <label key={f.name} className="field">
                  <span>{f.name} <em style={{ color: '#9aa0b4', fontWeight: 400 }}>({f.type}, hal {f.page})</em></span>
                  {f.type === 'checkbox' ? (
                    <span className="checkbox">
                      <input type="checkbox" checked={['true', 'on', 'yes', 'checked'].includes(String(values[f.name]).toLowerCase())}
                        onChange={(e) => set(f.name, e.target.checked ? 'true' : 'false')} />
                      <span>Centang</span>
                    </span>
                  ) : f.options && f.options.length ? (
                    <select value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                      <option value="">— pilih —</option>
                      {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
                  )}
                </label>
              ))}
            </div>
            <label className="checkbox">
              <input type="checkbox" checked={flatten} onChange={(e) => setFlatten(e.target.checked)} />
              <span>Ratakan (flatten) — field jadi permanen, tidak bisa diedit lagi</span>
            </label>
            {error && <div className="alert error">{error}</div>}
            <button className="btn-primary" disabled={busy} onClick={fill}>
              {busy ? 'Memproses…' : 'Isi & unduh PDF'}
            </button>
          </>
        )}

        {error && !fields && <div className="alert error">{error}</div>}

        {result && (
          <div className="result" style={{ boxShadow: 'none', border: 'none', padding: '20px 0' }}>
            <div className="result-check">✓</div>
            <h2>Form terisi!</h2>
            <button className="btn-primary" onClick={() => downloadBlob(result.blob, result.filename)}>
              ⬇ Unduh {result.filename}
            </button>
            <button className="btn-ghost" onClick={() => { setFile(null); setFields(null); setResult(null) }}>
              Proses file lain
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { postForm, downloadBlob } from '../api.js'
import Icon from '../components/Icon.jsx'

const PRESET_COLORS = ['#ffffff', '#000000', '#e5322d', '#36b37e', '#0052cc', '#ffab00', '#6554c0', '#ff66c4']

export default function PhotoStudio() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [originalUrl, setOriginalUrl] = useState(null)
  const [result, setResult] = useState(null) // { blob, url, filename }
  const [color, setColor] = useState('#ffffff')
  const [width, setWidth] = useState(14)
  const [removeBgFirst, setRemoveBgFirst] = useState(true)
  const [bgColor, setBgColor] = useState('#ff0000')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  function pick(list) {
    const f = list?.[0]
    if (!f) return
    setFile(f)
    setOriginalUrl(URL.createObjectURL(f))
    setResult(null)
    setError('')
  }

  async function run(endpoint, extra = {}) {
    if (!file) return
    setBusy(endpoint)
    setError('')
    const fd = new FormData()
    fd.append('file', file)
    Object.entries(extra).forEach(([k, v]) => fd.append(k, v))
    try {
      const { blob, filename } = await postForm(endpoint, fd)
      setResult({ blob, url: URL.createObjectURL(blob), filename })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const previewUrl = result?.url || originalUrl

  return (
    <div className="container studio">
      <Link to="/" className="back-link">← Semua alat</Link>
      <div className="tool-head">
        <span className="tool-icon lg" style={{ background: 'linear-gradient(135deg,#e11d48,#be123c)' }}>
          <Icon name="magic" size={30} color="#fff" />
        </span>
        <div>
          <h1>Studio Foto</h1>
          <p>Hapus background otomatis dan tambahkan stroke garis tepi dengan berbagai warna.</p>
        </div>
      </div>

      {!file && (
        <div className="dropzone" onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files) }}>
          <input ref={inputRef} type="file" hidden accept="image/*"
            onChange={(e) => pick(e.target.files)} />
          <p className="dz-title">Pilih foto atau seret ke sini</p>
          <p className="dz-sub">PNG, JPG, atau WEBP</p>
        </div>
      )}

      {file && (
        <div className="studio-grid">
          <div className="preview-pane">
            <div className="checker">
              {previewUrl && <img src={previewUrl} alt="preview" />}
            </div>
            <div className="preview-actions">
              <button className="btn-ghost" onClick={() => inputRef.current?.click()}>
                Ganti foto
              </button>
              <input ref={inputRef} type="file" hidden accept="image/*"
                onChange={(e) => pick(e.target.files)} />
              {result && (
                <button className="btn-ghost" onClick={() => setResult(null)}>
                  Lihat asli
                </button>
              )}
            </div>
          </div>

          <div className="controls-pane">
            <div className="control-group">
              <h3>1. Hapus Background</h3>
              <p className="muted">Hilangkan latar belakang foto secara otomatis.</p>
              <button className="btn-primary" disabled={!!busy}
                onClick={() => run('/api/image/remove-bg')}>
                {busy === '/api/image/remove-bg' ? 'Memproses…' : 'Hapus Background'}
              </button>
            </div>

            <div className="control-group">
              <h3>2. Stroke Garis Tepi</h3>
              <p className="muted">Tambahkan outline berwarna di sekeliling objek.</p>

              <label className="field">
                <span>Warna stroke</span>
                <div className="color-row">
                  {PRESET_COLORS.map((c) => (
                    <button key={c} className={`swatch ${color === c ? 'active' : ''}`}
                      style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />
                  ))}
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                </div>
              </label>

              <label className="field">
                <span>Ketebalan: {width}px</span>
                <input type="range" min="2" max="60" value={width}
                  onChange={(e) => setWidth(Number(e.target.value))} />
              </label>

              <label className="checkbox">
                <input type="checkbox" checked={removeBgFirst}
                  onChange={(e) => setRemoveBgFirst(e.target.checked)} />
                <span>Hapus background dulu (disarankan)</span>
              </label>

              <button className="btn-primary" disabled={!!busy}
                onClick={() => run('/api/image/stroke', {
                  color, width, remove_bg: removeBgFirst,
                })}>
                {busy === '/api/image/stroke' ? 'Memproses…' : 'Terapkan Stroke'}
              </button>
            </div>

            <div className="control-group">
              <h3>3. Background Berwarna</h3>
              <p className="muted">Ganti latar dengan warna solid seperti merah atau biru.</p>

              <label className="field">
                <span>Warna background</span>
                <div className="color-row">
                  {['#ff0000', '#0052cc', '#16a34a', '#ffab00', '#000000', '#ffffff', '#ff66c4', '#06b6d4'].map((c) => (
                    <button key={c} className={`swatch ${bgColor === c ? 'active' : ''}`}
                      style={{ background: c }} onClick={() => setBgColor(c)} aria-label={c} />
                  ))}
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
                </div>
              </label>

              <button className="btn-primary" disabled={!!busy}
                onClick={() => run('/api/img/background-color', { color: bgColor, remove_first: true })}>
                {busy === '/api/img/background-color' ? 'Memproses…' : 'Terapkan Background'}
              </button>
            </div>

            {error && <div className="alert error">{error}</div>}

            {result && (
              <button className="btn-download"
                onClick={() => downloadBlob(result.blob, result.filename)}>
                ⬇ Unduh hasil ({result.filename})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

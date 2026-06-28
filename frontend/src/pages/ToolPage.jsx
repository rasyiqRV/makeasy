import { useState, useRef, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getTool } from '../tools.js'
import { postForm, downloadBlob } from '../api.js'
import Icon from '../components/Icon.jsx'

export default function ToolPage() {
  const { id } = useParams()
  const tool = getTool(id)
  const inputRef = useRef(null)
  const secondRef = useRef(null)
  const [files, setFiles] = useState([])
  const [secondFile, setSecondFile] = useState(null)
  const [values, setValues] = useState(() => {
    const init = {}
    tool?.fields.forEach((f) => (init[f.name] = f.default))
    return init
  })
  const [status, setStatus] = useState('idle') // idle | working | done | error
  const [message, setMessage] = useState('')
  const [result, setResult] = useState(null)

  const canSubmit = useMemo(() => {
    if (!tool) return false
    if (!tool.noFile) {
      if (!files.length) return false
      if (tool.minFiles && files.length < tool.minFiles) return false
    }
    if (tool.secondFile && !secondFile) return false
    for (const f of tool.fields || []) {
      if (f.required && !String(values[f.name] ?? '').trim()) return false
    }
    return true
  }, [files, secondFile, values, tool])

  if (!tool) {
    return (
      <div className="container tool-page">
        <h2>Alat tidak ditemukan</h2>
        <Link to="/" className="btn-ghost">Kembali ke beranda</Link>
      </div>
    )
  }

  function addFiles(list) {
    const incoming = Array.from(list)
    if (tool.multiple) setFiles((prev) => [...prev, ...incoming])
    else setFiles(incoming.slice(0, 1))
    setStatus('idle')
    setResult(null)
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  function move(index, dir) {
    setFiles((prev) => {
      const next = [...prev]
      const target = index + dir
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function submit() {
    setStatus('working')
    setMessage('')
    const fd = new FormData()
    if (!tool.noFile) {
      if (tool.multiple) files.forEach((f) => fd.append(tool.fileField, f))
      else fd.append(tool.fileField, files[0])
    }
    if (tool.secondFile && secondFile) fd.append(tool.secondFile.field, secondFile)
    tool.fields.forEach((f) => fd.append(f.name, values[f.name]))

    try {
      const { blob, filename } = await postForm(tool.endpoint, fd)
      setResult({ blob, filename: filename || tool.outName || 'download' })
      setStatus('done')
    } catch (err) {
      setMessage(err.message)
      setStatus('error')
    }
  }

  function reset() {
    setFiles([])
    setSecondFile(null)
    setStatus('idle')
    setResult(null)
  }

  function renderField(f) {
    const set = (v) => setValues((prev) => ({ ...prev, [f.name]: v }))
    if (f.type === 'select') {
      return (
        <select value={values[f.name]} onChange={(e) => set(e.target.value)}>
          {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )
    }
    if (f.type === 'textarea') {
      return <textarea rows={8} value={values[f.name]} onChange={(e) => set(e.target.value)} />
    }
    if (f.type === 'color') {
      return (
        <span className="color-field">
          <input type="color" value={values[f.name]} onChange={(e) => set(e.target.value)} />
          <code>{values[f.name]}</code>
        </span>
      )
    }
    if (f.type === 'checkbox') {
      const checked = String(values[f.name]) === 'true'
      return (
        <span className="checkbox">
          <input type="checkbox" checked={checked}
            onChange={(e) => set(e.target.checked ? 'true' : 'false')} />
          <span>{checked ? 'Aktif' : 'Nonaktif'}</span>
        </span>
      )
    }
    if (f.type === 'range') {
      return (
        <input type="range" min={f.min} max={f.max} step={f.step || 1}
          value={values[f.name]} onChange={(e) => set(e.target.value)} />
      )
    }
    return (
      <input type={f.type} value={values[f.name]} onChange={(e) => set(e.target.value)} />
    )
  }

  return (
    <div className="container tool-page">
      <Link to="/" className="back-link">← Semua alat</Link>
      <div className="tool-head">
        <span className="tool-icon lg" style={{ background: tool.color }}>
          <Icon name={tool.icon} size={30} color="#fff" />
        </span>
        <div>
          <h1>{tool.title}</h1>
          <p>{tool.desc}</p>
        </div>
      </div>

      {status !== 'done' && (
        <div className="tool-card-panel">
          {!tool.noFile && (
            <>
              <div className="dropzone" onClick={() => inputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files) }}>
                <input ref={inputRef} type="file" hidden multiple={tool.multiple}
                  accept={tool.accept} onChange={(e) => addFiles(e.target.files)} />
                <div className="dz-plus">+</div>
                <p className="dz-title">Pilih file atau seret ke sini</p>
                <p className="dz-sub">
                  {tool.multiple ? 'Bisa beberapa file sekaligus' : 'Pilih satu file'}
                </p>
              </div>

              {files.length > 0 && (
                <ul className="file-list">
                  {files.map((f, i) => (
                    <li key={i}>
                      <span className="file-name">{f.name}</span>
                      <span className="file-actions">
                        {tool.multiple && (
                          <>
                            <button onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                            <button onClick={() => move(i, 1)} disabled={i === files.length - 1}>↓</button>
                          </>
                        )}
                        <button className="danger" onClick={() => removeFile(i)}>✕</button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {tool.secondFile && (
            <div className="second-file">
              <label className="field-label">{tool.secondFile.label}</label>
              <div className="dropzone small" onClick={() => secondRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); setSecondFile(e.dataTransfer.files[0]) }}>
                <input ref={secondRef} type="file" hidden accept={tool.secondFile.accept}
                  onChange={(e) => setSecondFile(e.target.files[0])} />
                <p className="dz-sub">{secondFile ? secondFile.name : 'Pilih gambar tanda tangan'}</p>
              </div>
            </div>
          )}

          {tool.fields.length > 0 && (
            <div className="fields">
              {tool.fields.map((f) => (
                <label key={f.name} className="field">
                  <span>{f.label}{f.type === 'range' ? `: ${values[f.name]}` : ''}</span>
                  {renderField(f)}
                </label>
              ))}
            </div>
          )}

          {status === 'error' && <div className="alert error">{message}</div>}

          <button className="btn-primary" disabled={!canSubmit || status === 'working'} onClick={submit}>
            {status === 'working' ? 'Memproses…' : `${tool.title} sekarang`}
          </button>
          {tool.minFiles > 1 && files.length < tool.minFiles && (
            <p className="hint">Butuh minimal {tool.minFiles} file.</p>
          )}
          {(tool.id === 'word' || tool.id === 'ppt' || tool.id === 'excel') && (
            <p className="hint">Konversi memakai LibreOffice di server.</p>
          )}
          {tool.id === 'ocr' && (
            <p className="hint">OCR mengunduh model bahasa pada pemakaian pertama, lalu berjalan offline.</p>
          )}
        </div>
      )}

      {status === 'done' && result && (
        <div className="result">
          <div className="result-check">✓</div>
          <h2>Berhasil diproses!</h2>
          <p>File kamu sudah siap diunduh.</p>
          <button className="btn-primary" onClick={() => downloadBlob(result.blob, result.filename)}>
            ⬇ Unduh {result.filename}
          </button>
          <button className="btn-ghost" onClick={reset}>Proses file lain</button>
        </div>
      )}
    </div>
  )
}

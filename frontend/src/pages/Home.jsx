import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { TOOLS, CATEGORIES } from '../tools.js'
import Icon from '../components/Icon.jsx'

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeCat, setActiveCat] = useState('all')

  function open(tool) {
    navigate(tool.route || `/tool/${tool.id}`)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TOOLS.filter((t) => {
      if (activeCat !== 'all' && t.category !== activeCat) return false
      if (!q) return true
      return t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q)
    })
  }, [query, activeCat])

  const grouped = useMemo(() => {
    return CATEGORIES.map((c) => ({
      ...c,
      tools: filtered.filter((t) => t.category === c.id),
    })).filter((g) => g.tools.length > 0)
  }, [filtered])

  return (
    <>
      <section className="hero">
        <div className="hero-glow" />
        <div className="container hero-inner">
          <span className="hero-badge">21+ alat dokumen dalam satu tempat</span>
          <h1>Kelola PDF & foto kamu, <span className="grad-text">tanpa ribet</span>.</h1>
          <p>
            Gabung, konversi, edit, amankan PDF, plus hapus background foto dan tambah
            stroke garis tepi berwarna. Cepat, privat, dan jalan di mesinmu sendiri.
          </p>
          <div className="search-box">
            <Icon name="organize" size={18} color="#9aa0b4" />
            <input
              placeholder="Cari alat… (mis. gabung, watermark, OCR)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="container">
        <div className="cat-pills">
          <button className={activeCat === 'all' ? 'pill active' : 'pill'} onClick={() => setActiveCat('all')}>
            Semua
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={activeCat === c.id ? 'pill active' : 'pill'} onClick={() => setActiveCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        {grouped.length === 0 && (
          <p className="empty">Tidak ada alat yang cocok dengan "{query}".</p>
        )}

        {grouped.map((group) => (
          <section key={group.id} className="tool-group">
            <h2 className="group-title">{group.label}</h2>
            <div className="tools-grid">
              {group.tools.map((tool) => (
                <button key={tool.id} className="tool-card" onClick={() => open(tool)}
                  style={{ '--accent': tool.color }}>
                  <span className="tool-icon" style={{ background: tool.color }}>
                    <Icon name={tool.icon} size={24} color="#fff" />
                  </span>
                  <span className="tool-title">{tool.title}</span>
                  <span className="tool-desc">{tool.desc}</span>
                  <span className="tool-cta">Buka alat →</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}

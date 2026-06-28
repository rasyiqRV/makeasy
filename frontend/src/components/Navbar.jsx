import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M5 3h9l5 5v13H5V3z" fill="#fff" opacity=".9" />
              <path d="M14 3l5 5h-5V3z" fill="#c7d2fe" />
              <path d="M8 13h8M8 16h6" stroke="#4f46e5" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-name">Docu<span className="brand-accent">Flow</span></span>
        </Link>
        <nav className="nav-links">
          <Link to="/tool/merge">Gabung</Link>
          <Link to="/tool/word">Word ke PDF</Link>
          <Link to="/tool/watermark">Watermark</Link>
          <Link to="/tool/ocr">OCR</Link>
          <Link to="/photo-studio" className="nav-cta">Studio Foto</Link>
        </nav>
      </div>
    </header>
  )
}

import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import ToolPage from './pages/ToolPage.jsx'
import PhotoStudio from './pages/PhotoStudio.jsx'
import FormsPage from './pages/FormsPage.jsx'
import SummarizePage from './pages/SummarizePage.jsx'
import TranslatePage from './pages/TranslatePage.jsx'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tool/:id" element={<ToolPage />} />
          <Route path="/photo-studio" element={<PhotoStudio />} />
          <Route path="/forms" element={<FormsPage />} />
          <Route path="/summarize" element={<SummarizePage />} />
          <Route path="/translate" element={<TranslatePage />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">
          <p>DocuFlow — alat PDF & foto. Backend FastAPI + frontend React. Semua proses berjalan di server lokal kamu.</p>
        </div>
      </footer>
    </div>
  )
}

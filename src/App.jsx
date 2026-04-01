import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import DailyPage from './pages/DailyPage'
import RangePage from './pages/RangePage'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<DailyPage />} />
          <Route path="/range" element={<RangePage />} />
        </Routes>
      </main>
    </div>
  )
}
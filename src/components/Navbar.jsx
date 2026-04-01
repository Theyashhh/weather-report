import { NavLink } from 'react-router-dom'
import { Cloud, BarChart2 } from 'lucide-react'

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-sky-500 text-white'
        : 'text-slate-400 hover:text-white hover:bg-slate-700'
    }`

  return (
    <nav className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-sky-400 text-lg">
          <Cloud size={22} />
          AtmoSphere
        </div>
        <div className="flex gap-2">
          <NavLink to="/" end className={linkClass}>
            <Cloud size={16} />
            <span className="hidden sm:inline">Daily</span>
          </NavLink>
          <NavLink to="/range" className={linkClass}>
            <BarChart2 size={16} />
            <span className="hidden sm:inline">2-Year Range</span>
          </NavLink>
        </div>
      </div>
    </nav>
  )
}
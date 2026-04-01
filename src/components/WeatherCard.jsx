export default function WeatherCard({ icon, label, value, unit, sub, color = 'text-sky-400' }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col gap-1 hover:border-sky-500/50 transition-colors">
      <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider mb-1">
        <span className={color}>{icon}</span>
        {label}
      </div>
      <div className={`text-2xl font-bold ${color}`}>
        {value}
        {unit && <span className="text-sm font-normal text-slate-400 ml-1">{unit}</span>}
      </div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  )
}
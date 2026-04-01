import { format } from 'date-fns'

export default function DatePicker({ label, value, onChange, min, max }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-slate-400 uppercase tracking-wider">{label}</label>
      <input
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        className="bg-slate-700 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm
                   focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 cursor-pointer"
      />
    </div>
  )
}
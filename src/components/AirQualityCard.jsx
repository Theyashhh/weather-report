function AQIBadge({ value, label }) {
  const color =
    value < 25 ? 'text-green-400' :
    value < 50 ? 'text-yellow-400' :
    value < 75 ? 'text-orange-400' : 'text-red-400'

  return (
    <div className="bg-slate-900 rounded-lg p-3 flex flex-col gap-1">
      <span className="text-xs text-slate-400 uppercase tracking-wider">{label}</span>
      <span className={`text-xl font-bold ${color}`}>{value != null ? value.toFixed(1) : '—'}</span>
      <span className="text-xs text-slate-500">µg/m³</span>
    </div>
  )
}

export default function AirQualityCard({ airData }) {
  if (!airData) return null

  // Take noon value (index 12) as representative
  const h = airData.hourly
  const idx = 12

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 col-span-full">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
        🌫️ Air Quality (Midday)
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        <AQIBadge label="PM10"  value={h.pm10?.[idx]} />
        <AQIBadge label="PM2.5" value={h.pm2_5?.[idx]} />
        <AQIBadge label="CO"    value={h.carbon_monoxide?.[idx]} />
        <AQIBadge label="CO₂"   value={h.carbon_dioxide?.[idx]} />
        <AQIBadge label="NO₂"   value={h.nitrogen_dioxide?.[idx]} />
        <AQIBadge label="SO₂"   value={h.sulphur_dioxide?.[idx]} />
      </div>
    </div>
  )
}
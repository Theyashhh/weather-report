import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import {
  Thermometer, Wind, Sun, Sunrise, Sunset,
  Activity, CloudRain, CalendarDays,
} from 'lucide-react'
import { useLocation, useDayWeather } from '../hooks/useWeather'
import WeatherCard from '../components/WeatherCard'
import AirQualityCard from '../components/AirQualityCard'
import HourlyCharts from '../components/HourlyChart'
import DatePicker from '../components/DatePicker'
import Loader from '../components/Loader'

export default function DailyPage() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const [selectedDate, setSelectedDate] = useState(today)

  const { location } = useLocation()

  // Pass selectedDate as a plain string — no Date object conversion here
  const { data, airData, loading, error } = useDayWeather(location, selectedDate)

  if (!location) return <Loader text="Getting your location…" />
  if (loading) return <Loader />
  if (error) return <div className="text-center py-20 text-red-400">⚠ {error}</div>

  const d = data?.daily
  const cw = data?.current_weather

  const fmtTime = (iso) => {
    if (!iso) return '—'
    return iso.includes('T') ? iso.split('T')[1].slice(0, 5) : iso
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-sky-400">Daily Weather</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            📍 {location.lat.toFixed(3)}, {location.lon.toFixed(3)}
          </p>
        </div>
        <DatePicker
          label="Select Date"
          value={selectedDate}
          onChange={setSelectedDate}
          max={today}
        />
      </div>

      {/* Current Temp Banner */}
      {cw && (
        <div className="bg-gradient-to-r from-sky-900/60 to-slate-800 border border-sky-700/40 rounded-2xl p-5 flex items-center gap-4">
          <div className="text-5xl font-black text-sky-300">{cw.temperature}°C</div>
          <div>
            <div className="text-slate-300 font-semibold">Current Temperature</div>
            <div className="text-slate-400 text-sm">
              Wind {cw.windspeed} km/h · {format(parseISO(selectedDate), 'EEEE, dd MMM yyyy')}
            </div>
          </div>
        </div>
      )}

      {/* Daily Summary Cards */}
      {d && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <WeatherCard icon={<Thermometer size={16} />} label="Max Temp"      value={d.temperature_2m_max?.[0]}              unit="°C" color="text-red-400" />
          <WeatherCard icon={<Thermometer size={16} />} label="Min Temp"      value={d.temperature_2m_min?.[0]}              unit="°C" color="text-blue-400" />
          <WeatherCard icon={<CloudRain   size={16} />} label="Precipitation" value={d.precipitation_sum?.[0]}               unit="mm" color="text-cyan-400" />
          <WeatherCard icon={<Sunrise     size={16} />} label="Sunrise"       value={fmtTime(d.sunrise?.[0])}                        color="text-yellow-400" />
          <WeatherCard icon={<Sunset      size={16} />} label="Sunset"        value={fmtTime(d.sunset?.[0])}                         color="text-orange-400" />
          <WeatherCard icon={<Wind        size={16} />} label="Max Wind"      value={d.windspeed_10m_max?.[0]}               unit="km/h" color="text-teal-400" />
          <WeatherCard icon={<Sun         size={16} />} label="UV Index"      value={d.uv_index_max?.[0]}                            color="text-pink-400" />
          <WeatherCard icon={<Activity    size={16} />} label="Precip. Prob." value={d.precipitation_probability_max?.[0]}   unit="%" color="text-purple-400" />
        </div>
      )}

      {/* Air Quality */}
      <AirQualityCard airData={airData} />

      {/* Hourly Charts */}
      <div>
        <h2 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
          <CalendarDays size={18} className="text-sky-400" />
          Hourly Breakdown
        </h2>
        <HourlyCharts weatherData={data} airData={airData} />
      </div>
    </div>
  )
}
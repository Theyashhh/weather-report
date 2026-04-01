import { useState } from 'react'
import { format, subYears, differenceInDays } from 'date-fns'
import { BarChart2 } from 'lucide-react'
import { fetchRangeWeather, fetchRangeAirQuality } from '../utils/api'
import { useLocation } from '../hooks/useWeather'
import DatePicker from '../components/DatePicker'
import DateRangeCharts from '../components/DateRangeChart'
import Loader from '../components/Loader'

export default function RangePage() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const defaultEnd = format(new Date(), 'yyyy-MM-dd')
  const defaultStart = format(subYears(new Date(), 1), 'yyyy-MM-dd')

  const [startDate, setStartDate] = useState(defaultStart)
  const [endDate, setEndDate] = useState(defaultEnd)
  const [weatherData, setWeatherData] = useState(null)
  const [airData, setAirData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [fetched, setFetched] = useState(false)

  const { location } = useLocation()

  const handleFetch = async () => {
    if (!location || !startDate || !endDate) return

    const diff = differenceInDays(new Date(endDate), new Date(startDate))
    if (diff > 730) {
      setError('Date range cannot exceed 2 years.')
      return
    }
    if (diff < 1) {
      setError('End date must be after start date.')
      return
    }

    setLoading(true)
    setError(null)
    setFetched(false)

    try {
      const [w, a] = await Promise.all([
        fetchRangeWeather(location.lat, location.lon, startDate, endDate),
        fetchRangeAirQuality(location.lat, location.lon, startDate, endDate),
      ])
      setWeatherData(w)
      setAirData(a)
      setFetched(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!location) return <Loader text="Getting your location…" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-sky-400 flex items-center gap-2">
          <BarChart2 size={24} /> 2-Year Range Analysis
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Select a date range up to 2 years. Recent data uses forecast, older data uses archive.
        </p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row gap-4 items-end flex-wrap">
          <DatePicker
            label="Start Date"
            value={startDate}
            onChange={(v) => { setStartDate(v); setError(null) }}
            max={endDate}
          />
          <DatePicker
            label="End Date"
            value={endDate}
            onChange={(v) => { setEndDate(v); setError(null) }}
            min={startDate}
            max={today}
          />
          <button
            onClick={handleFetch}
            disabled={loading}
            className="px-6 py-2 bg-sky-500 hover:bg-sky-400 disabled:opacity-50
                       disabled:cursor-not-allowed text-white font-semibold rounded-lg
                       text-sm transition-colors whitespace-nowrap"
          >
            {loading ? 'Loading…' : 'Load Data'}
          </button>
        </div>
        {error && <p className="text-red-400 text-sm mt-3">⚠ {error}</p>}
      </div>

      {loading && <Loader text="Fetching historical data…" />}

      {fetched && !loading && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-200">
              {startDate} → {endDate}
            </h2>
            <span className="text-xs text-slate-500 bg-slate-800 border border-slate-700 px-2 py-1 rounded">
              {weatherData?.daily?.time?.length} days
            </span>
          </div>
          <DateRangeCharts weatherData={weatherData} airData={airData} />
        </div>
      )}

      {!fetched && !loading && (
        <div className="text-center py-20 text-slate-500">
          <BarChart2 size={40} className="mx-auto mb-3 opacity-30" />
          <p>Select a date range and click <strong>Load Data</strong> to begin.</p>
        </div>
      )}
    </div>
  )
}
const BASE = 'https://api.open-meteo.com/v1'
const AIR_BASE = 'https://air-quality-api.open-meteo.com/v1'

const DAILY_FIELDS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'temperature_2m_mean',
  'sunrise',
  'sunset',
  'precipitation_sum',
  'windspeed_10m_max',
  'winddirection_10m_dominant',
].join(',')

// Returns YYYY-MM-DD string for N days ago
function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

// Add N days to a date string
function addDays(dateStr, n) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

// ── DAILY PAGE ──────────────────────────────────────────────

export async function fetchDayWeather(lat, lon, date) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'sunrise',
      'sunset',
      'windspeed_10m_max',
      'uv_index_max',
      'precipitation_probability_max',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relativehumidity_2m',
      'precipitation',
      'visibility',
      'windspeed_10m',
      'apparent_temperature',
    ].join(','),
    current_weather: true,
    timezone: 'auto',
    start_date: date,
    end_date: date,
  })

  const res = await fetch(`${BASE}/forecast?${params}`)
  if (!res.ok) throw new Error('Weather fetch failed')
  return res.json()
}

export async function fetchAirQuality(lat, lon, date) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: [
      'pm10',
      'pm2_5',
      'carbon_monoxide',
      'carbon_dioxide',
      'nitrogen_dioxide',
      'sulphur_dioxide',
    ].join(','),
    timezone: 'auto',
    start_date: date,
    end_date: date,
  })

  const res = await fetch(`${AIR_BASE}/air-quality?${params}`)
  if (!res.ok) throw new Error('Air quality fetch failed')
  return res.json()
}

// ── RANGE PAGE ───────────────────────────────────────────────
// Strategy:
//   - /forecast covers last ~3 months + 16 days future  → use for anything recent
//   - /archive covers historical but has 5-10 day lag   → use only for data > 3 months ago
//   - Split point: 90 days ago (safe boundary)

const FORECAST_LOOKBACK_DAYS = 90  // forecast API covers past ~3 months

async function fetchArchiveChunk(lat, lon, startDate, endDate) {
  const params = new URLSearchParams({
    latitude: lat, longitude: lon,
    daily: DAILY_FIELDS,
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
  })
  const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?${params}`)
  if (!res.ok) throw new Error('Archive fetch failed')
  return res.json()
}

async function fetchForecastChunk(lat, lon, startDate, endDate) {
  const today = new Date().toISOString().split('T')[0]
  const safeEnd = endDate > today ? today : endDate
  const params = new URLSearchParams({
    latitude: lat, longitude: lon,
    daily: DAILY_FIELDS,
    timezone: 'auto',
    start_date: startDate,
    end_date: safeEnd,
  })
  const res = await fetch(`${BASE}/forecast?${params}`)
  if (!res.ok) throw new Error('Forecast fetch failed')
  return res.json()
}

function mergeDaily(a, b) {
  if (!a) return b
  if (!b) return a
  const merged = { ...a }
  merged.daily = { ...a.daily }
  Object.keys(a.daily).forEach((k) => {
    merged.daily[k] = [...(a.daily[k] || []), ...(b.daily[k] || [])]
  })
  return merged
}

export async function fetchRangeWeather(lat, lon, startDate, endDate) {
  // Boundary: anything older than FORECAST_LOOKBACK_DAYS → archive
  //           anything within last FORECAST_LOOKBACK_DAYS → forecast
  const forecastStartBoundary = daysAgo(FORECAST_LOOKBACK_DAYS)
  const today = new Date().toISOString().split('T')[0]
  const safeEnd = endDate > today ? today : endDate

  const needsArchive = startDate < forecastStartBoundary
  const needsForecast = safeEnd >= forecastStartBoundary

  let archiveData = null
  let forecastData = null

  if (needsArchive && needsForecast) {
    // Split: archive for old part, forecast for recent part
    const archiveEnd = daysAgo(FORECAST_LOOKBACK_DAYS + 1) // one day before forecast window
    ;[archiveData, forecastData] = await Promise.all([
      fetchArchiveChunk(lat, lon, startDate, archiveEnd),
      fetchForecastChunk(lat, lon, forecastStartBoundary, safeEnd),
    ])
  } else if (needsArchive) {
    // Entire range is old — archive only
    archiveData = await fetchArchiveChunk(lat, lon, startDate, safeEnd)
  } else {
    // Entire range is recent — forecast only
    forecastData = await fetchForecastChunk(lat, lon, startDate, safeEnd)
  }

  return mergeDaily(archiveData, forecastData)
}

export async function fetchRangeAirQuality(lat, lon, startDate, endDate) {
  const today = new Date().toISOString().split('T')[0]
  const safeEnd = endDate >= today ? daysAgo(1) : endDate

  if (startDate >= safeEnd) return null

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: ['pm10', 'pm2_5'].join(','),
    timezone: 'auto',
    start_date: startDate,
    end_date: safeEnd,
  })

  try {
    const res = await fetch(`${AIR_BASE}/air-quality?${params}`)
    if (!res.ok) return null

    const json = await res.json()
    const times = json.hourly.time
    const pm10h = json.hourly.pm10
    const pm25h = json.hourly.pm2_5

    // Aggregate hourly → daily average
    const dailyTimes = []
    const dailyPm10 = []
    const dailyPm25 = []

    for (let i = 0; i < times.length; i += 24) {
      const date = times[i].split('T')[0]
      const s10 = pm10h.slice(i, i + 24).filter((v) => v != null)
      const s25 = pm25h.slice(i, i + 24).filter((v) => v != null)
      dailyTimes.push(date)
      dailyPm10.push(s10.length ? s10.reduce((a, b) => a + b, 0) / s10.length : null)
      dailyPm25.push(s25.length ? s25.reduce((a, b) => a + b, 0) / s25.length : null)
    }

    return { daily: { time: dailyTimes, pm10: dailyPm10, pm2_5: dailyPm25 } }
  } catch {
    return null
  }
}
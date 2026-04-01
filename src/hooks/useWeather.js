import { useState, useEffect, useRef } from 'react'
import { format } from 'date-fns'
import { fetchDayWeather, fetchAirQuality } from '../utils/api'

export function useLocation() {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState(null)
  const called = useRef(false)

  useEffect(() => {
    if (called.current) return
    called.current = true

    if (!navigator.geolocation) {
      setLocation({ lat: 28.6139, lon: 77.209 })
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setLocation({ lat: 28.6139, lon: 77.209 })
    )
  }, [])

  return { location, error }
}

export function useDayWeather(location, dateStr) {
  // dateStr must be a string like "2024-03-31" — NOT a Date object
  const [data, setData] = useState(null)
  const [airData, setAirData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Track last fetched combo to avoid duplicate calls
  const lastFetched = useRef('')

  useEffect(() => {
    if (!location || !dateStr) return

    const key = `${location.lat},${location.lon},${dateStr}`
    if (lastFetched.current === key) return
    lastFetched.current = key

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [weather, air] = await Promise.all([
          fetchDayWeather(location.lat, location.lon, dateStr),
          fetchAirQuality(location.lat, location.lon, dateStr),
        ])
        setData(weather)
        setAirData(air)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [location, dateStr]) // dateStr is a string — stable, no infinite loop

  return { data, airData, loading, error }
}
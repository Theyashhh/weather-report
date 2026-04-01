import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import zoomPlugin from 'chartjs-plugin-zoom'
import { Line, Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale,
  PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, Filler,
  zoomPlugin
)

const baseOptions = (title, extraPlugins = {}) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    title: {
      display: true,
      text: title,
      color: '#94a3b8',
      font: { size: 13 },
    },
    legend: {
      display: true,
      position: 'top',
      labels: {
        color: '#e2e8f0',
        boxWidth: 12,
        font: { size: 12 },
        padding: 15,
      },
    },
    tooltip: {
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      borderWidth: 1,
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      callbacks: {
        label: function (context) {
          const label = context.dataset.label || ''
          const value = context.raw

          if (label.includes('°C')) return `${label}: ${value} °C`
          if (label.includes('mm')) return `${label}: ${value} mm`
          if (label.includes('km/h')) return `${label}: ${value} km/h`
          if (label.includes('µg')) return `${label}: ${value} µg/m³`
          if (label.includes('hr')) return `${label}: ${value} hrs`

          return `${label}: ${value}`
        },
      },
    },
    zoom: {
      pan: { enabled: true, mode: 'x' },
      zoom: {
        wheel: { enabled: true },
        pinch: { enabled: true },
        mode: 'x',
      },
    },
    ...extraPlugins,
  },
  scales: {
    x: {
      title: {
        display: true,
        text: 'Date',
        color: '#94a3b8',
      },
      ticks: {
        color: '#64748b',
        maxRotation: 45,
        autoSkip: true,
        maxTicksLimit: 20,
      },
      grid: { color: '#1e293b' },
    },
    y: {
      title: {
        display: true,
        text: 'Value',
        color: '#94a3b8',
      },
      ticks: { color: '#64748b' },
      grid: { color: '#1e293b' },
    },
  },
})

  function ChartWrapper({ children, hint, legendItems }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
      
      {/* ✅ ADD THIS BLOCK */}
      {legendItems && (
        <div className="flex flex-wrap gap-4 mb-2 text-xs">
          {legendItems.map((item, i) => (
            <div key={i} className="flex items-center gap-1 text-slate-300">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-slate-400">
          {hint || 'Hover for details • Scroll to zoom • Drag to pan'}
        </span>
      </div>

      <div className="chart-scroll-container">
        <div
          style={{
            minWidth:
              Math.max(
                600,
                16 * (children?.props?.data?.labels?.length || 30)
              ) + 'px',
            height: '250px',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

// Convert "HH:MM" sunrise/sunset to decimal hours
function timeToDecimal(t) {
  if (!t) return null
  const parts = t.split('T')[1]?.split(':') || t.split(':')
  return parseFloat(parts[0]) + parseFloat(parts[1]) / 60
}

export default function DateRangeCharts({ weatherData, airData }) {
  if (!weatherData) return null

  const d = weatherData.daily

  const every = d.time.length > 365 ? 14 : 7
  const labels = d.time.map((t, i) => (i % every === 0 ? t : ''))

  const line = (label, data, color) => ({
    label,
    data,
    borderColor: color,
    backgroundColor: color + '18',
    fill: true,
    tension: 0.3,
    pointRadius: 0,
    borderWidth: 1.5,
  })

  const bar = (label, data, color) => ({
    label,
    data,
    backgroundColor: color + '99',
    borderColor: color,
    borderWidth: 1,
    borderRadius: 2,
  })

  return (
    <div className="grid grid-cols-1 gap-5">

      {/* Temperature */}
      <ChartWrapper
  legendItems={[
    { label: 'Max Temp (°C)', color: '#f87171' },
    { label: 'Mean Temp (°C)', color: '#38bdf8' },
    { label: 'Min Temp (°C)', color: '#818cf8' },
  ]}
>
        <Line
          data={{
            labels,
            datasets: [
              line('Max °C', d.temperature_2m_max, '#f87171'),
              line('Mean °C', d.temperature_2m_mean, '#38bdf8'),
              line('Min °C', d.temperature_2m_min, '#818cf8'),
            ],
          }}
          options={baseOptions('🌡 Temperature (°C) — Max / Mean / Min')}
        />
      </ChartWrapper>

      {/* Sunrise & Sunset */}
      <ChartWrapper
  legendItems={[
    { label: 'Sunrise (hrs)', color: '#fbbf24' },
    { label: 'Sunset (hrs)', color: '#f97316' },
  ]}
>
        <Line
          data={{
            labels,
            datasets: [
              line('Sunrise (hr)', d.sunrise?.map(timeToDecimal), '#fbbf24'),
              line('Sunset (hr)', d.sunset?.map(timeToDecimal), '#f97316'),
            ],
          }}
          options={{
  ...baseOptions('🌅 Daily Sunrise & Sunset Time (in hours)'),
  scales: {
    y: {
      min: 0,
      max: 24,
      ticks: { color: '#64748b' },
      grid: { color: '#1e293b' },
    },
  },
}}
        />
      </ChartWrapper>

      {/* Precipitation */}
      <ChartWrapper>
        <Bar
          data={{
            labels,
            datasets: [
              bar('Precipitation (mm)', d.precipitation_sum, '#34d399'),
            ],
          }}
          options={baseOptions('🌧 Precipitation Sum (mm)')}
        />
      </ChartWrapper>

      {/* Wind */}
      <ChartWrapper
  legendItems={[
    { label: 'Wind Speed (km/h)', color: '#facc15' },
    { label: 'Wind Direction (°)', color: '#60a5fa' },
  ]}
>
        <Line
          data={{
            labels,
            datasets: [
              line('Max Wind (km/h)', d.windspeed_10m_max, '#facc15'),
              line('Direction (°)', d.winddirection_10m_dominant, '#60a5fa'),
            ],
          }}
          options={baseOptions('💨 Wind Speed & Direction')}
        />
      </ChartWrapper>

      {/* Air Quality */}
      {airData?.daily && (
        <ChartWrapper
  legendItems={[
    { label: 'PM10', color: '#f87171' },
    { label: 'PM2.5', color: '#c084fc' },
  ]}
>
          <Line
            data={{
              labels,
              datasets: [
                line('PM10 (µg/m³)', airData.daily.pm10, '#f87171'),
                line('PM2.5 (µg/m³)', airData.daily.pm2_5, '#c084fc'),
              ],
            }}
            options={baseOptions('🌫 Air Quality (PM10 & PM2.5)')}
          />
        </ChartWrapper>
      )}
    </div>
  )
}
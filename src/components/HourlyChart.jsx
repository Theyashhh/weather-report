import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale,
  PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, Filler
)

const baseOptions = (title) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: {
      display: true,
      text: title,
      color: '#94a3b8',
      font: { size: 13 },
    },
    tooltip: {
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      borderWidth: 1,
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
    },
  },
  scales: {
    x: {
      ticks: { color: '#64748b', maxRotation: 0, autoSkip: true, maxTicksLimit: 12 },
      grid: { color: '#1e293b' },
    },
    y: {
      ticks: { color: '#64748b' },
      grid: { color: '#1e293b' },
    },
  },
})

function ChartWrapper({ children }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
      <div className="chart-scroll-container">
        <div style={{ minWidth: '600px', height: '220px' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default function HourlyCharts({ weatherData, airData }) {
  if (!weatherData) return null

  const h = weatherData.hourly
  // Filter to 24 labels for the selected date
  const labels = h.time.slice(0, 24).map((t) => t.slice(11, 16))

  const lineDataset = (label, data, color) => ({
    label,
    data: data?.slice(0, 24),
    borderColor: color,
    backgroundColor: color + '20',
    fill: true,
    tension: 0.4,
    pointRadius: 2,
  })

  const barDataset = (label, data, color) => ({
    label,
    data: data?.slice(0, 24),
    backgroundColor: color + 'aa',
    borderColor: color,
    borderWidth: 1,
    borderRadius: 4,
  })

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Temperature */}
      <ChartWrapper>
        <Line
          data={{ labels, datasets: [lineDataset('Temperature °C', h.temperature_2m, '#38bdf8')] }}
          options={baseOptions('🌡 Temperature (°C)')}
        />
      </ChartWrapper>

      {/* Humidity */}
      <ChartWrapper>
        <Line
          data={{ labels, datasets: [lineDataset('Humidity %', h.relativehumidity_2m, '#818cf8')] }}
          options={baseOptions('💧 Relative Humidity (%)')}
        />
      </ChartWrapper>

      {/* Precipitation */}
      <ChartWrapper>
        <Bar
          data={{ labels, datasets: [barDataset('Precipitation mm', h.precipitation, '#34d399')] }}
          options={baseOptions('🌧 Precipitation (mm)')}
        />
      </ChartWrapper>

      {/* Visibility */}
      <ChartWrapper>
        <Line
          data={{ labels, datasets: [lineDataset('Visibility m', h.visibility, '#fb923c')] }}
          options={baseOptions('👁 Visibility (m)')}
        />
      </ChartWrapper>

      {/* Wind Speed */}
      <ChartWrapper>
        <Line
          data={{ labels, datasets: [lineDataset('Wind Speed km/h', h.windspeed_10m, '#facc15')] }}
          options={baseOptions('💨 Wind Speed 10m (km/h)')}
        />
      </ChartWrapper>

      {/* PM10 + PM2.5 */}
      {airData && (
        <ChartWrapper>
          <Line
            data={{
              labels,
              datasets: [
                lineDataset('PM10', airData.hourly.pm10?.slice(0, 24), '#f87171'),
                {
                  label: 'PM2.5',
                  data: airData.hourly.pm2_5?.slice(0, 24),
                  borderColor: '#c084fc',
                  backgroundColor: '#c084fc20',
                  fill: true,
                  tension: 0.4,
                  pointRadius: 2,
                },
              ],
            }}
            options={{
              ...baseOptions('🌫 PM10 & PM2.5 (µg/m³)'),
              plugins: {
                ...baseOptions('🌫 PM10 & PM2.5 (µg/m³)').plugins,
                legend: { display: true, labels: { color: '#94a3b8', boxWidth: 12 } },
              },
            }}
          />
        </ChartWrapper>
      )}
    </div>
  )
}
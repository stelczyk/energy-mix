import { useEffect, useState, type FormEvent } from 'react'
import { getChargingWindow, getForecast, type ChargingWindow, type ForecastPoint } from '../shared/api'
import { ForecastChart } from './ForecastChart'
import type { BookingPrefill } from '../reservations/ReservationForm'
import { formatUkTime, ukDateTime } from '../shared/time'

const HOURS = [1, 2, 3, 4, 5, 6]

// window start (UTC) -> UK date + time for the booking form; hours from the window itself
function toPrefill(window: ChargingWindow): BookingPrefill {
  const [date, time] = ukDateTime(Date.parse(window.start)).split('T')
  return { date, time, hours: (Date.parse(window.end) - Date.parse(window.start)) / 3_600_000 }
}

export function ChargingWindowForm({ onBook }: { onBook?: (prefill: BookingPrefill) => void }) {
  const [hours, setHours] = useState(3)
  const [result, setResult] = useState<ChargingWindow | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [forecast, setForecast] = useState<ForecastPoint[]>([])

  useEffect(() => {
    // chart is an extra - if it fails, the form still works, so the error is ignored on purpose
    getForecast()
      .then(setForecast)
      .catch(() => {})
  }, [])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault() // no full page reload on submit
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await getChargingWindow(hours))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="charging-window">
      <h2>Best time to charge</h2>
      <p className="note">Searches the forecast for tomorrow and the day after.</p>
      <form onSubmit={handleSubmit}>
        <label>
          Charging time
          <select value={hours} onChange={(e) => setHours(Number(e.target.value))}>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h} h
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Find cleanest window'}
        </button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {result && (
        <>
          <p className="result">
            {formatUkTime(result.start)} – {formatUkTime(result.end)} (UK time)
            <br />
            Average clean energy: <strong>{result.cleanPercentage}%</strong>
          </p>
          {onBook && (
            <button type="button" className="button-primary" onClick={() => onBook(toPrefill(result))}>
              Book this window
            </button>
          )}
        </>
      )}
      {forecast.length > 0 && <ForecastChart points={forecast} highlight={result} />}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { getDailyMix, type DailyMix } from './shared/api'
import { ChargingWindowForm } from './energy/ChargingWindowForm'
import { EnergyMixChart } from './energy/EnergyMixChart'
import type { BookingPrefill } from './reservations/ReservationForm'
import { ReservationsSection } from './reservations/ReservationsSection'
import { ThemeSelect } from './theme/ThemeSelect'

export default function App() {
  const [days, setDays] = useState<DailyMix[]>([])
  const [error, setError] = useState<string | null>(null)
  const [prefill, setPrefill] = useState<BookingPrefill | null>(null)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    // free Render backend sleeps when idle - the first request can take ~1 min
    const timer = setTimeout(() => setSlow(true), 3000)
    getDailyMix()
      .then(setDays)
      .catch((e: Error) => setError(e.message))
      .finally(() => {
        clearTimeout(timer)
        setSlow(false)
      })
    return () => clearTimeout(timer)
  }, [])

  function handleBookWindow(next: BookingPrefill) {
    setPrefill(next)
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <main>
      <header className="app-header">
        <h1>UK Energy Mix</h1>
        <ThemeSelect />
      </header>
      {slow && (
        <p role="status" className="notice">
          Waking up the server (free hosting) – this can take up to a minute…
        </p>
      )}
      {error && <p role="alert" className="error">{error}</p>}
      <section className="days">
        {days.map((day) => (
          <EnergyMixChart key={day.date} day={day} />
        ))}
      </section>
      <ChargingWindowForm onBook={handleBookWindow} />
      <ReservationsSection prefill={prefill} />
    </main>
  )
}

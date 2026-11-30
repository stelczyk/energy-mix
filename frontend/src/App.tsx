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

  useEffect(() => {
    getDailyMix().then(setDays).catch((e: Error) => setError(e.message))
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

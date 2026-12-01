import { useId, useState, type FormEvent } from 'react'
import { createReservation, type Charger } from '../shared/api'
import { DayCalendar } from './DayCalendar'
import { HALF_HOURS, addDays, toMinutes, todayInUk } from '../shared/time'

const HOURS = [1, 2, 3, 4, 5, 6]

export interface BookingPrefill {
  date: string
  time: string
  hours: number
}

interface Props {
  chargers: Charger[]
  version: number
  initial?: BookingPrefill
  onBooked: () => void
}

export function ReservationForm({ chargers, version, initial, onBooked }: Props) {
  const [chargerId, setChargerId] = useState(chargers[0].id)
  const [date, setDate] = useState(initial?.date ?? todayInUk())
  const [time, setTime] = useState(initial?.time ?? '')
  const [hours, setHours] = useState(initial?.hours ?? 1)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const dateId = useId()

  const endMinutes = toMinutes(time) + hours * 60
  // the calendar shows one day - say where a window crossing midnight ends
  const endsNextDay = time !== '' && endMinutes >= 24 * 60
  const endTime = HALF_HOURS[(endMinutes / 30) % 48]

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await createReservation({ chargerId, startTime: `${date}T${time}:00`, hours })
      setTime('') // the booked range is now "mine" - keeping it selected would show a conflict
      onBooked()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="reservation-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label>
          Charger
          <select value={chargerId} onChange={(e) => setChargerId(Number(e.target.value))}>
            {chargers.map((charger) => (
              <option key={charger.id} value={charger.id}>
                {charger.name} – {charger.location}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row">
        <div className="date-picker">
          <label htmlFor={dateId}>Date</label>
          <button
            type="button"
            aria-label="Previous day"
            disabled={date <= todayInUk()}
            onClick={() => setDate(addDays(date, -1))}
          >
            ‹
          </button>
          <input
            id={dateId}
            type="date"
            required
            min={todayInUk()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button type="button" aria-label="Next day" onClick={() => setDate(addDays(date, 1))}>
            ›
          </button>
        </div>
        <label>
          Start (UK time)
          <select required value={time} onChange={(e) => setTime(e.target.value)}>
            <option value="">Pick time</option>
            {HALF_HOURS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Duration
          <select value={hours} onChange={(e) => setHours(Number(e.target.value))}>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h} h
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={saving}>
          {saving ? 'Booking…' : 'Book'}
        </button>
      </div>
      <DayCalendar chargerId={chargerId} date={date} version={version} selected={time} hours={hours} onSelect={setTime} />
      {endsNextDay && <p className="notice">Continues until {endTime} the next day</p>}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </form>
  )
}

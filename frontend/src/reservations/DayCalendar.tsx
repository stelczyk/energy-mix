import { useEffect, useState } from 'react'
import { getOccupiedSlots, type OccupiedSlot } from '../shared/api'
import { HALF_HOURS, toMinutes, ukDateTime } from '../shared/time'

const HALF_HOUR_MS = 30 * 60 * 1000

// which half-hours of the given UK day are taken - "14:30" -> 'mine' | 'booked'
// ponytail: grid always has 48 half-hours, so on the 2 DST-change nights one hour shows imperfectly
function takenHalfHours(slots: OccupiedSlot[], date: string) {
  const taken = new Map<string, 'mine' | 'booked'>()
  for (const slot of slots) {
    for (let ms = Date.parse(slot.startTime); ms < Date.parse(slot.endTime); ms += HALF_HOUR_MS) {
      const [day, time] = ukDateTime(ms).split('T')
      if (day === date) taken.set(time, slot.mine ? 'mine' : 'booked')
    }
  }
  return taken
}

interface Props {
  chargerId: number
  date: string
  version: number
  selected: string
  hours: number
  onSelect: (time: string) => void
}

export function DayCalendar({ chargerId, date, version, selected, hours, onSelect }: Props) {
  const [slots, setSlots] = useState<OccupiedSlot[]>([])
  const [error, setError] = useState<string | null>(null)
  // read the clock with the data, not on every render - past slots refresh together with bookings
  const [now, setNow] = useState(() => ukDateTime(Date.now()))

  useEffect(() => {
    getOccupiedSlots(chargerId, date)
      .then((data) => {
        setSlots(data)
        setNow(ukDateTime(Date.now()))
      })
      .catch((e: Error) => setError(e.message))
  }, [chargerId, date, version])

  const taken = takenHalfHours(slots, date)
  const selectedStart = toMinutes(selected)
  // ponytail: a window crossing midnight is highlighted only up to 23:30 of this day
  const isSelected = (time: string) =>
    selected !== '' && toMinutes(time) >= selectedStart && toMinutes(time) < selectedStart + hours * 60
  // past wins - matches "My reservations", which lists only upcoming bookings
  const stateOf = (time: string) => (`${date}T${time}` < now ? 'past' : (taken.get(time) ?? 'free'))
  // warn before "Book" instead of waiting for 409 from the backend
  const conflict = HALF_HOURS.some((time) => isSelected(time) && stateOf(time) !== 'free')

  return (
    <div className="availability">
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="day-calendar">
        {HALF_HOURS.map((time) => {
          const state = stateOf(time)
          return (
            <button
              key={time}
              type="button"
              disabled={state !== 'free'}
              className={`slot slot-${state}${isSelected(time) ? ' slot-selected' : ''}`}
              aria-label={`${time} ${state}`}
              onClick={() => onSelect(time)}
            >
              {time}
            </button>
          )
        })}
      </div>
      {conflict && (
        <p role="status" className="error">
          This charger is not available for the whole selected time - try another charger or time.
        </p>
      )}
    </div>
  )
}

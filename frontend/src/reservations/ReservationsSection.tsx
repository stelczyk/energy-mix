import { useEffect, useState } from 'react'
import { cancelReservation, getChargers, getMyReservations, type Charger, type Reservation } from '../shared/api'
import { downloadIcs } from './ics'
import { ReservationForm, type BookingPrefill } from './ReservationForm'
import { formatUkTime } from '../shared/time'

export function ReservationsSection({ prefill }: { prefill: BookingPrefill | null }) {
  const [chargers, setChargers] = useState<Charger[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const loadReservations = () =>
    getMyReservations()
      .then(setReservations)
      .catch((e: Error) => setError(e.message))

  // reload own list and the calendar after booking or cancelling
  const refresh = () => {
    loadReservations()
    setVersion((v) => v + 1)
  }

  useEffect(() => {
    getChargers()
      .then(setChargers)
      .catch((e: Error) => setError(e.message))
    loadReservations()
  }, [])

  const locationOf = (chargerId: number) => chargers.find((charger) => charger.id === chargerId)?.location ?? ''

  async function handleCancel(reservation: Reservation) {
    if (!window.confirm(`Cancel booking at ${reservation.chargerName}?`)) return
    try {
      await cancelReservation(reservation.id)
      refresh()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section className="reservations" id="book">
      <h2>Book a charger</h2>
      {chargers.length > 0 && (
        // new key remounts the form, so a prefill from "Book this window" resets its fields
        <ReservationForm
          key={JSON.stringify(prefill)}
          chargers={chargers}
          version={version}
          initial={prefill ?? undefined}
          onBooked={refresh}
        />
      )}
      <h3>My reservations (UK time)</h3>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {reservations.length === 0 ? (
        <p className="note">No upcoming reservations.</p>
      ) : (
        <ul className="reservation-list">
          {reservations.map((reservation) => (
            <li key={reservation.id}>
              <span>
                <strong>{reservation.chargerName}</strong>: {formatUkTime(reservation.startTime)} –{' '}
                {formatUkTime(reservation.endTime)}
              </span>
              <span className="reservation-actions">
                <button type="button" onClick={() => downloadIcs(reservation, locationOf(reservation.chargerId))}>
                  Add to calendar
                </button>
                <button type="button" className="button-danger" onClick={() => handleCancel(reservation)}>
                  Cancel
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

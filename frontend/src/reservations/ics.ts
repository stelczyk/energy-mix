import type { Reservation } from '../shared/api'

// 2026-11-30T03:30:00Z -> 20261130T033000Z (iCalendar UTC format)
const toIcsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '')

// commas, semicolons and backslashes have special meaning in iCalendar text
const escape = (text: string) => text.replace(/([\\,;])/g, '\\$1')

export function toIcs(reservation: Reservation, location: string) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//energy-mix//EN',
    'BEGIN:VEVENT',
    `UID:reservation-${reservation.id}@energy-mix`,
    `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
    `DTSTART:${toIcsDate(reservation.startTime)}`,
    `DTEND:${toIcsDate(reservation.endTime)}`,
    `SUMMARY:${escape(`EV charging – ${reservation.chargerName}`)}`,
    `LOCATION:${escape(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n') // the standard requires CRLF line endings
}

export function downloadIcs(reservation: Reservation, location: string) {
  const url = URL.createObjectURL(new Blob([toIcs(reservation, location)], { type: 'text/calendar' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `charging-${reservation.id}.ics`
  link.click()
  URL.revokeObjectURL(url)
}

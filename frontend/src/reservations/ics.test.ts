import { describe, expect, it } from 'vitest'
import { toIcs } from './ics'

const RESERVATION = {
  id: 7,
  chargerId: 1,
  chargerName: "King's Cross Hub",
  startTime: '2026-11-30T03:30:00Z',
  endTime: '2026-11-30T06:30:00Z',
}

describe('toIcs', () => {
  it('builds a valid event in UTC with escaped location', () => {
    const ics = toIcs(RESERVATION, 'London, Pancras Road')

    expect(ics).toContain('DTSTART:20261130T033000Z')
    expect(ics).toContain('DTEND:20261130T063000Z')
    expect(ics).toContain(String.raw`LOCATION:London\, Pancras Road`)
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR')
  })
})

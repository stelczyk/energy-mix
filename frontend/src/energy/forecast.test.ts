import { describe, expect, it } from 'vitest'
import { toChartData } from './forecast'

describe('toChartData', () => {
  it('breaks the line where a half-hour is missing', () => {
    const data = toChartData([
      { from: '2099-01-01T10:00:00Z', cleanPercentage: 50 },
      { from: '2099-01-01T10:30:00Z', cleanPercentage: 60 },
      { from: '2099-01-01T11:30:00Z', cleanPercentage: 70 }, // 11:00 missing
    ])

    expect(data.map((point) => point.clean)).toEqual([50, 60, null, 70])
    expect(data[2].time).toBe(Date.parse('2099-01-01T11:00:00Z'))
  })
})

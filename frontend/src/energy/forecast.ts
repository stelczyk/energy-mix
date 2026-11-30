import type { ForecastPoint } from '../shared/api'

const HALF_HOUR_MS = 30 * 60 * 1000

// points for Recharts; a null value where the API skipped a half-hour, so the line breaks instead of
// drawing a straight bridge over missing data
export function toChartData(points: ForecastPoint[]) {
  const data: { time: number; clean: number | null }[] = []
  for (const point of points) {
    const time = Date.parse(point.from)
    const previous = data.at(-1)
    if (previous && time - previous.time > HALF_HOUR_MS) {
      data.push({ time: previous.time + HALF_HOUR_MS, clean: null })
    }
    data.push({ time, clean: point.cleanPercentage })
  }
  return data
}

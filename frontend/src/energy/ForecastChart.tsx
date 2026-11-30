import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ChargingWindow, ForecastPoint } from '../shared/api'
import { formatUkTick, formatUkTime } from '../shared/time'
import { toChartData } from './forecast'

interface Props {
  points: ForecastPoint[]
  highlight: ChargingWindow | null
}

interface TooltipProps {
  active?: boolean
  payload?: { value?: number }[]
  label?: number
}

// own tooltip - Recharts' default one has inline white background that breaks the dark theme
function ForecastTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="forecast-tooltip">
      {formatUkTime(new Date(Number(label)).toISOString())}
      <strong>{payload[0].value}% clean</strong>
    </div>
  )
}

export function ForecastChart({ points, highlight }: Props) {
  return (
    <figure className="forecast">
      <figcaption>Clean energy forecast from now (UK time)</figcaption>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={toChartData(points)}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} className="forecast-grid" />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={formatUkTick}
            minTickGap={40}
          />
          <YAxis domain={[0, 100]} unit="%" width={45} />
          <Tooltip content={<ForecastTooltip />} />
          {highlight && (
            <ReferenceArea
              x1={Date.parse(highlight.start)}
              x2={Date.parse(highlight.end)}
              className="forecast-window"
            />
          )}
          <Line
            dataKey="clean"
            type="monotone"
            dot={false}
            activeDot={{ className: 'forecast-dot', r: 4 }}
            strokeWidth={2}
            className="forecast-line"
          />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  )
}

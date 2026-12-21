import { useEffect, useId, useRef, useState } from 'react'
import type { ProjectionPoint } from '../../lib/arithmetic'

const height = 270
const moneyTick = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})
const moneyAmount = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })

function describePoint(label: string, { balance, target }: ProjectionPoint) {
  return `${label}: balance ${moneyAmount.format(balance)}, target ${moneyAmount.format(target)}.`
}

export function BalanceChart({ points, fundedMonth, afterFall, allSavings, sample, sampleFall, sampleSavings }: {
  points: ProjectionPoint[]; fundedMonth: number | null; afterFall?: ProjectionPoint[]; allSavings?: ProjectionPoint[]
  sample: boolean; sampleFall: boolean; sampleSavings: boolean
}) {
  const id = useId()
  const ref = useRef<SVGSVGElement>(null)
  const [width, setWidth] = useState(600)

  useEffect(() => {
    const chart = ref.current
    if (!chart || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(chart)
    return () => observer.disconnect()
  }, [])

  const start = points[0]
  const end = points.at(-1)
  const endMonth = end?.month ?? 0
  const topValue = Math.max(0, ...[...points, ...afterFall ?? [], ...allSavings ?? []].map(point => Math.max(point.balance, point.target)))
  const xStart = 61
  const xEnd = width - 18
  const yStart = 18
  const yEnd = height - 50
  const x = (month: number) => xStart + month / Math.max(endMonth, 1) * (xEnd - xStart)
  const y = (amount: number) => yEnd - amount / (topValue || 1) * (yEnd - yStart)
  const line = (series: 'balance' | 'target', data = points) => data.map(point => `${x(point.month)},${y(point[series])}`).join(' ')
  const yearStep = Math.max(1, Math.ceil(endMonth / 12 / (width < 400 ? 3 : 5)))
  const years = Array.from({ length: Math.floor(endMonth / 12 / yearStep) + 1 }, (_, index) => index * yearStep)
  const dollarTicks = topValue ? [0, .25, .5, .75, 1].map(ratio => ratio * topValue) : [0]
  const crossing = fundedMonth === null ? undefined : points[fundedMonth]
  const fallEnd = afterFall?.at(-1)
  const savingsEnd = allSavings?.at(-1)
  const description = [
    'The solid line shows the projected savings balance. The dashed line shows the funding target after price rises.',
    'The vertical axis is in US dollars and the horizontal axis is in years.',
    start && describePoint('Starting values', start),
    crossing ? describePoint(`Funding month ${crossing.month}`, crossing) : 'The target is not reached in this projection.',
    end && describePoint(`Final values at month ${end.month}`, end),
    sample && 'Typical projection: Sample, not checked.',
    fallEnd && `Final balance after a fall: ${moneyAmount.format(fallEnd.balance)}.${sampleFall ? ' Sample, not checked.' : ''}`,
    savingsEnd && `Final balance all in savings: ${moneyAmount.format(savingsEnd.balance)}.${sampleSavings ? ' Sample, not checked.' : ''}`,
  ].filter(Boolean).join(' ')

  return (
    <figure className="plan-chart">
      <figcaption>
        <h3>Balance against target</h3>
        <ul className="plan-legend">
          <li><i aria-hidden="true" />Your mix, typical{sample && ' (Sample, not checked)'}</li>
          {afterFall && <li className="legend-fall"><i aria-hidden="true" />Your mix, after a fall{sampleFall && ' (Sample, not checked)'}</li>}
          {allSavings && <li className="legend-savings"><i aria-hidden="true" />All in savings{sampleSavings && ' (Sample, not checked)'}</li>}
          <li className="legend-target"><i aria-hidden="true" />What you need</li>
        </ul>
      </figcaption>
      <svg
        ref={ref}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
      >
        <title id={`${id}-title`}>Balance against target</title>
        <desc id={`${id}-description`}>{description}</desc>
        {dollarTicks.map(amount => (
          <g key={amount}>
            <line className="plan-grid-line" x1={xStart} x2={xEnd} y1={y(amount)} y2={y(amount)} />
            <text textAnchor="end" dominantBaseline="middle" x={xStart - 8} y={y(amount)}>{moneyTick.format(amount)}</text>
          </g>
        ))}
        {years.map(year => (
          <text key={year} textAnchor="middle" x={x(year * 12)} y={yEnd + 18}>{year}</text>
        ))}
        <text textAnchor="middle" x={(xStart + xEnd) / 2} y={height - 8}>Years from now</text>
        {crossing && (
          <line className="plan-crossing" x1={x(crossing.month)} x2={x(crossing.month)} y1={y(crossing.balance)} y2={yEnd} />
        )}
        <polyline className="plan-target" points={line('target')} />
        {allSavings && <polyline className="plan-balance plan-savings-line" points={line('balance', allSavings)} />}
        <polyline className="plan-balance" points={line('balance')} />
        {afterFall && <polyline className="plan-balance plan-fall-line" points={line('balance', afterFall)} />}
        {crossing && <circle className="plan-crossing-dot" cx={x(crossing.month)} cy={y(crossing.balance)} r={4} />}
      </svg>
    </figure>
  )
}

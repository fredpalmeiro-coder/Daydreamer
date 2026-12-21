// @vitest-environment node
import { renderToBuffer } from '@react-pdf/renderer'
import { expect, test } from 'vitest'
import { businesses } from '../data/sample'
import { availableJourneySections, makeJourneyReport } from '../lib/journey-report'
import { JourneyPdf } from './JourneyPdf'

test('builds a PDF from the full business journey and a summary-only PDF', async () => {
  const report = makeJourneyReport({
    path: 'business', location: 'elsewhere', placeName: 'Lisbon', samplePlace: 'Lisbon', companion: 'alone',
    sampleBusiness: 'Online store', ...businesses['Online store'], savings: 12000, monthlyContribution: 1000,
    annualInflationPct: 3, mix: 'Mostly index funds', concern: 'money',
  }, new Date(2026, 0, 5))!

  expect(report.summary[0]).toMatchObject({ text: '$38,000', detail: '14 months at $2,000 per month + $10,000 in one-off costs.', source: 'Sample, not checked' })
  expect(report.chart?.fundedMonth).toBe(25)
  expect(availableJourneySections(report)).toEqual(['chart', 'living', 'business', 'visa', 'method', 'step'])

  const full = (await renderToBuffer(<JourneyPdf report={report} selected={availableJourneySections(report)} />)).toString('latin1')
  const summary = (await renderToBuffer(<JourneyPdf report={report} selected={[]} />)).toString('latin1')
  expect(full.startsWith('%PDF-')).toBe(true)
  expect(full.match(/\/Type \/Page\b/g)).toHaveLength(2)
  expect(summary.match(/\/Type \/Page\b/g)).toHaveLength(1)
})

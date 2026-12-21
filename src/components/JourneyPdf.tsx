import { Document, Line, Page, pdf, Polyline, StyleSheet, Svg, Text, Tspan, View } from '@react-pdf/renderer'
import { sampleLabel } from '../data/sample'
import { journeyDisclaimer, journeySections } from '../lib/journey-report'
import type { JourneyReport, JourneySection, ReportLine } from '../lib/journey-report'

const ink = '#252033'
const muted = '#544f63'
const accent = '#514493'
const border = '#ddd6e7'

const styles = StyleSheet.create({
  page: { backgroundColor: '#fffdf9', color: ink, fontFamily: 'Helvetica', fontSize: 10, padding: 39, paddingBottom: 51 },
  brand: { color: accent, fontSize: 10, fontFamily: 'Helvetica-Bold', letterSpacing: 1.1, marginBottom: 7 },
  title: { fontSize: 28, fontFamily: 'Times-Bold', marginBottom: 4 },
  subtitle: { fontSize: 13, color: muted, marginBottom: 6 },
  note: { color: muted, fontSize: 9, lineHeight: 1.35, marginBottom: 11 },
  summary: { border: `1 solid ${border}`, padding: 12, backgroundColor: '#f4effa', marginBottom: 4 },
  summaryValue: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginTop: 2 },
  source: { fontSize: 8, color: accent, marginTop: 2 },
  section: { marginTop: 13 },
  sectionTitle: { fontSize: 16, fontFamily: 'Times-Bold', marginBottom: 5 },
  row: { marginBottom: 4 },
  bold: { fontFamily: 'Helvetica-Bold' },
  legend: { color: muted, fontSize: 9, marginBottom: 3 },
  tick: { fontSize: 8 },
  footer: { position: 'absolute', bottom: 29, left: 39, right: 39, fontSize: 8, color: muted, borderTop: `1 solid ${border}`, paddingTop: 6 },
})

const compactMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 })

function PdfChart({ chart }: { chart: NonNullable<JourneyReport['chart']> }) {
  const maxMonth = chart.points.at(-1)?.month || 1
  const maxAmount = Math.max(0, ...chart.points.map(point => Math.max(point.balance, point.target)))
  const x = (month: number) => 64 + 434 * month / maxMonth
  const y = (amount: number) => 130 - 114 * amount / (maxAmount || 1)
  const series = (key: 'balance' | 'target') => chart.points.map(point => `${x(point.month)},${y(point[key])}`).join(' ')
  return (
    <View wrap={false}>
      <Text style={styles.legend}>Solid: projected balance   ·   Dashed: funding target{chart.sample ? `   ·   ${sampleLabel}` : ''}</Text>
      <Svg width="100%" height={159} viewBox="0 0 513 159">
        {(maxAmount > 0 ? [0, maxAmount / 2, maxAmount] : [0]).map(amount => (
          <Line key={amount} x1={64} x2={498} y1={y(amount)} y2={y(amount)} stroke={border} />
        ))}
        {(maxAmount > 0 ? [0, maxAmount / 2, maxAmount] : [0]).map(amount => (
          <Text key={amount} x={57} y={y(amount) + 3} textAnchor="end" fill={muted} style={styles.tick}>
            <Tspan>{compactMoney.format(amount)}</Tspan>
          </Text>
        ))}
        <Polyline points={series('target')} fill="none" stroke={muted} strokeWidth={1.5} strokeDasharray="4 4" />
        <Polyline points={series('balance')} fill="none" stroke={accent} strokeWidth={2} />
        <Text x={64} y={147} fill={muted} style={styles.tick}><Tspan>Now</Tspan></Text>
        <Text x={498} y={147} textAnchor="end" fill={muted} style={styles.tick}><Tspan>{`${maxMonth} months from now`}</Tspan></Text>
      </Svg>
    </View>
  )
}

function PdfLine({ line, summary = false }: { line: ReportLine; summary?: boolean }) {
  return (
    <View style={styles.row} wrap={false}>
      {summary ? <>
        <Text style={styles.bold}>{line.label}</Text>
        <Text style={styles.summaryValue}>{line.text}</Text>
        {line.detail && <Text>{line.detail}</Text>}
        {line.source && <Text style={styles.source}>{line.source}</Text>}
      </> : (
        <Text>
          {line.label && <Text style={styles.bold}>{line.label}: </Text>}{line.text}
          {line.source && <Text style={styles.source}>{`  ·  ${line.source}`}</Text>}
        </Text>
      )}
    </View>
  )
}

export function JourneyPdf({ report, selected }: { report: JourneyReport; selected: JourneySection[] }) {
  const overview = selected.filter(section => section === 'chart' || section === 'living')
  const details = selected.filter(section => section !== 'chart' && section !== 'living')
  const sections = (keys: JourneySection[]) => keys.map(section => (
    <View key={section} style={styles.section}>
      <Text style={styles.sectionTitle} minPresenceAhead={section === 'chart' ? 169 : 37}>{journeySections[section]}</Text>
      {section === 'chart' && report.chart ? <PdfChart chart={report.chart} /> :
        report.sections[section]?.map((line, index) => <PdfLine key={index} line={line} />)}
    </View>
  ))
  const footer = <Text style={styles.footer} fixed render={({ pageNumber, totalPages }) => `Daydreamer  ·  Your journey                                                ${pageNumber} / ${totalPages}`} />

  return (
    <Document title="Your Daydreamer journey" author="Daydreamer" language="en-US">
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>DAYDREAMER</Text>
        <Text style={styles.title}>Your journey</Text>
        <Text style={styles.subtitle}>{report.title}</Text>
        <Text style={styles.note}>Generated {report.date}. {journeyDisclaimer}</Text>
        <View style={styles.summary} wrap={false}>
          {report.summary.map((line, index) => <PdfLine key={index} line={line} summary />)}
        </View>
        {sections(overview)}
        {footer}
      </Page>
      {details.length > 0 && (
        <Page size="A4" style={styles.page}>
          <Text style={styles.brand}>DAYDREAMER · YOUR JOURNEY</Text>
          {sections(details)}
          {footer}
        </Page>
      )}
    </Document>
  )
}

export async function downloadJourneyPdf(report: JourneyReport, selected: JourneySection[]) {
  const blob = await pdf(<JourneyPdf report={report} selected={selected} />).toBlob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'daydreamer-plan.pdf'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

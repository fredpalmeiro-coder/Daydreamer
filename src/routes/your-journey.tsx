import { Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Arrow } from '../components/icons'
import { BalanceChart } from '../components/money-plan/BalanceChart'
import { availableJourneySections, journeyDisclaimer, journeySections, makeJourneyReport } from '../lib/journey-report'
import type { JourneySection, ReportLine } from '../lib/journey-report'
import { usePlan } from '../lib/plan-store'
import './your-journey.css'

function PreviewLine({ line }: { line: ReportLine }) {
  return (
    <p className="journey-line">
      {line.label && <strong>{line.label}: </strong>}{line.text}
      {line.source && <small className="figure-source">{line.source}</small>}
    </p>
  )
}

export function YourJourney() {
  const { plan } = usePlan()
  const [today] = useState(() => new Date())
  const [excluded, setExcluded] = useState<JourneySection[]>([])
  const [download, setDownload] = useState<'idle' | 'working' | 'error'>('idle')
  const report = useMemo(() => makeJourneyReport(plan, today), [plan, today])
  const available = report ? availableJourneySections(report) : []
  const selected = available.filter(section => !excluded.includes(section))

  async function savePdf() {
    if (!report || download === 'working') return
    setDownload('working')
    try {
      const { downloadJourneyPdf } = await import('../components/JourneyPdf')
      await downloadJourneyPdf(report, selected)
      setDownload('idle')
    } catch {
      setDownload('error')
    }
  }

  return (
    <div className="journey-page">
      <header className="journey-hero">
        <p className="eyebrow">The plan you pictured</p>
        <h1>Your <em>journey</em></h1>
        {report && <p className="journey-title">{report.title}</p>}
        <p className="scenario-note">{journeyDisclaimer}</p>
      </header>
      {!report ? (
        <section className="journey-panel journey-empty">
          <h2>Start with the dream</h2>
          <p>You could tell us what you’re picturing first. Your answers give this journey a place to start.</p>
          <Link className="button-primary" to="/dream">Tell us the dream <Arrow /></Link>
        </section>
      ) : (
        <>
          <dl className="journey-summary">
            {report.summary.map(line => (
              <div className="journey-panel" key={line.label}>
                <dt>{line.label}</dt>
                <dd>{line.text}</dd>
                {line.detail && <dd className="journey-detail">{line.detail}</dd>}
                {line.source && <dd className="figure-source">{line.source}</dd>}
              </div>
            ))}
          </dl>
          {!report.chart && <Link className="journey-edit" to="/my-money-plan">Add your money plan figures to see a date and chart</Link>}
          <div className="journey-layout">
            <section className="journey-panel journey-controls" aria-labelledby="journey-controls-title">
              <h2 id="journey-controls-title">Customize your PDF</h2>
              <p className="journey-muted">Your summary is always included. Choose which details to take with you.</p>
              <div className="journey-checks" role="group" aria-labelledby="journey-controls-title">
                {available.map(section => (
                  <label key={section}>
                    <input type="checkbox" checked={selected.includes(section)}
                      onChange={() => setExcluded(previous => previous.includes(section) ? previous.filter(key => key !== section) : [...previous, section])} />
                    {journeySections[section]}
                  </label>
                ))}
              </div>
              <button className="button-primary" type="button" disabled={download === 'working'} onClick={savePdf}>
                {download === 'working' ? 'Preparing PDF…' : 'Download PDF'} <Arrow />
              </button>
              {download === 'error' && <p role="alert">We couldn’t create the PDF. You could try downloading it again.</p>}
              {report.chart && <Link className="journey-edit" to="/my-money-plan">Edit your money plan</Link>}
            </section>
            <section className="journey-panel journey-preview" aria-labelledby="journey-preview-title">
              <header>
                <p className="eyebrow">Inside your PDF</p>
                <h2 id="journey-preview-title">Preview</h2>
              </header>
              {selected.length === 0 && <p className="journey-muted">Your PDF will only include the summary above.</p>}
              {selected.map(section => section === 'chart' && report.chart ? (
                <BalanceChart key={section} points={report.chart.points} fundedMonth={report.chart.fundedMonth} sample={report.chart.sample}
                  sampleFall={false} sampleSavings={false} />
              ) : (
                <section className="journey-preview-section" key={section}>
                  <h3>{journeySections[section]}</h3>
                  {report.sections[section]?.map((line, index) => <PreviewLine key={index} line={line} />)}
                </section>
              ))}
            </section>
          </div>
        </>
      )}
    </div>
  )
}

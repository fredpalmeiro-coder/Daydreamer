import { assets, places, sampleLabel, sampleSource } from '../data/sample'
import type { BusinessField } from '../data/sample'
import { normalizeMix } from './arithmetic'
import type { ProjectionPoint } from './arithmetic'
import { fundingUsesSample, getDreamFunding, getHousehold, getPlaceCosts, livingCostIsSample } from './dream-funding'
import { concerns, paths } from './dream-options'
import { formatMoney } from './format-money'
import { assetKeys, getAssetReturn, getFall, getMix, getMoneyScenarios } from './money-scenarios'
import type { PlanState } from './plan-state'

export const journeyDisclaimer = 'These are scenarios, not predictions or advice. Returns are before tax and fees.'
export const journeySections = {
  chart: 'Balance against target',
  living: 'A month of that life',
  business: 'The business',
  visa: 'Visa requirements',
  method: 'How we worked it out',
  step: 'A small first step',
} as const
export type JourneySection = keyof typeof journeySections
export const journeySectionKeys = Object.keys(journeySections) as JourneySection[]

export type ReportLine = { label?: string; text: string; source?: string; detail?: string }
export type JourneyReport = {
  title: string
  date: string
  summary: ReportLine[]
  chart?: { points: ProjectionPoint[]; fundedMonth: number | null; sample: boolean }
  sections: Partial<Record<JourneySection, ReportLine[]>>
}

const dateStamp = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })
const calendar = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 })
const provenance = (sample: boolean) => sample ? sampleLabel : 'Your figures'
const money = (value: number | undefined) => value === undefined ? 'Not entered' : formatMoney(value)
const enteredPercent = (value: number | undefined) => value === undefined ? 'Not entered' : `${value}%`

export function makeJourneyReport(plan: PlanState, today: Date): JourneyReport | undefined {
  const dream = getDreamFunding(plan)
  if (!dream || !plan.path) return

  const projection = getMoneyScenarios(plan, dream)
  const place = plan.location === 'elsewhere' ? plan.placeName?.trim() : undefined
  const samplePlace = plan.location === 'elsewhere' ? plan.samplePlace : undefined
  const businessSource = (field: BusinessField) => provenance(!!plan.sampleBusiness && !plan.editedBusiness?.[field])
  const targetSource = provenance(fundingUsesSample(plan))
  const costSource = provenance(livingCostIsSample(plan))
  const projectionSource = projection ? provenance(projection.sample) : undefined
  const mixName = plan.mix === 'custom' ? 'Custom mix' : plan.mix ?? 'Single return'
  const month = projection?.month
  const date = month == null ? undefined : new Date(today.getFullYear(), today.getMonth() + month, 1)
  const when = month === undefined ? 'Add your money plan figures to see a date.' :
    month === null ? 'Not reached within 50 years with these figures.' :
      month === 0 ? 'You have enough to go now.' :
        `In ${month} ${month === 1 ? 'month' : 'months'} · ${calendar.format(date!)}`
  const breakdown = `${dream.months} months at ${money(dream.gap)} per month + ${money(dream.costs)} in one-off costs.`

  const summary: ReportLine[] = [
    { label: 'What you need today', text: money(dream.needed), source: targetSource, detail: plan.otherIncome ?
      `${breakdown} The monthly amount is what’s left after ${money(plan.otherIncome)} in other monthly income.` : breakdown },
    { label: 'When you could go', text: when, source: projectionSource, detail: projection ? `${mixName} · typical returns` : undefined },
    { label: 'What you add each month', text: money(plan.monthlyContribution), source: plan.monthlyContribution === undefined ? undefined : 'Your figures' },
  ]

  const sections: JourneyReport['sections'] = {}
  const costs = samplePlace ? getPlaceCosts(plan) : undefined
  sections.living = [
    { label: samplePlace ? `${plan.costLevel ?? 'Typical'} · ${samplePlace}` : place ?? 'Where you live now',
      text: `${money(dream.monthlyCost)}/month`, source: costSource },
    ...(costs?.map(({ label, value, sample }) => ({ label, text: money(value ?? undefined), source: provenance(sample) })) ?? []),
  ]
  let household: ReportLine | undefined
  if (costs) {
    const { adults, children } = getHousehold(plan)
    household = {
      label: 'Household',
      text: `${adults} ${adults === 1 ? 'adult' : 'adults'}, ${children} ${children === 1 ? 'child' : 'children'}`,
      source: provenance(plan.companion === 'family' && (plan.householdAdults === undefined || plan.householdChildren === undefined)),
    }
    sections.living.push(household, { text: 'Itemized costs are for one adult. The total is adjusted for your household.' })
  }
  if (plan.path === 'business') {
    sections.business = [
      { label: 'Opening cost', text: money(dream.costs), source: businessSource('openingCost') },
      { label: 'Months before it pays you', text: String(dream.months), source: businessSource('businessMonths') },
      { label: 'Monthly owner pay, low end', text: money(plan.ownerPayLow), source: plan.ownerPayLow === undefined ? undefined : businessSource('ownerPayLow') },
      { label: 'Monthly owner pay, high end', text: money(plan.ownerPayHigh), source: plan.ownerPayHigh === undefined ? undefined : businessSource('ownerPayHigh') },
      ...(projection?.after?.length ? projection.after.map(({ label, result, sample }) => ({
        label,
        text: [
          result.runsOut === null ? 'Money lasts through month 600.' : `Money runs out in month ${result.runsOut}.`,
          result.incomeCovers === null ? 'Income does not cover spending within 50 years.' : `Income first covers spending in month ${result.incomeCovers}.`,
          `Lowest balance: ${money(result.lowestBalance)} (month ${result.lowestMonth}).`,
        ].join(' '),
        source: provenance(projection.sample || sample),
      })) : [{ text: 'After-you-go results need a funding date and both ends of your owner-pay range.' }]),
    ]
  }
  if (plan.location === 'elsewhere') {
    sections.visa = samplePlace ? [{ text: places[samplePlace].visa, source: sampleLabel }, { text: sampleSource }] :
      [{ text: 'No visa information for this place yet.' }]
  }
  if (plan.concern) sections.step = [{ text: concerns[plan.concern].firstStep }]

  const weights = getMix(plan)
  const mix = weights ? normalizeMix(weights) : undefined
  const fall = getFall(plan)
  sections.method = [
    { label: 'Savings today', text: money(plan.savings), source: plan.savings === undefined ? undefined : 'Your figures' },
    { label: 'Monthly contribution', text: money(plan.monthlyContribution), source: plan.monthlyContribution === undefined ? undefined : 'Your figures' },
    { label: 'Monthly living cost', text: money(dream.monthlyCost), source: costSource },
    ...(household ? [household] : []),
    { label: 'Other monthly income', text: plan.otherIncome === undefined ? 'None counted' : money(plan.otherIncome),
      source: plan.otherIncome === undefined ? undefined : 'Your figures' },
    { label: 'Months to fund', text: String(dream.months), source: plan.path === 'business' ? businessSource('businessMonths') : undefined },
    { label: 'One-off costs', text: money(dream.costs), source: plan.path === 'business' ? businessSource('openingCost') : undefined },
    { label: 'Annual price rises', text: enteredPercent(plan.annualInflationPct), source: plan.annualInflationPct === undefined ? undefined : 'Your figures' },
    { label: 'Investment approach', text: mixName,
      source: plan.mix === 'custom' ? 'Your figures' : plan.mix && plan.mix !== 'No investment' ? sampleLabel : undefined },
    ...(plan.mix === undefined ? [{ label: 'Expected annual return', text: enteredPercent(plan.annualReturnPct),
      source: plan.annualReturnPct === undefined ? undefined : 'Your figures' }] :
      plan.mix === 'No investment' ? [{ label: 'Expected return', text: 'No growth on cash in this scenario.' }] :
        assetKeys.flatMap(asset => {
          const enteredWeight = plan.customMix?.[asset]
          const annualReturn = getAssetReturn(plan, asset)
          return [
            { label: `${assets[asset]} mix`, text: mix ? percent.format(mix[asset]) : enteredPercent(enteredWeight),
              source: mix || enteredWeight !== undefined ? provenance(plan.mix !== 'custom') : undefined },
            { label: `${assets[asset]} annual return`, text: enteredPercent(annualReturn),
              source: annualReturn === undefined ? undefined : provenance(plan.returnEdits?.[asset] === undefined) },
          ]
        })),
    ...(plan.mix === undefined ? [] : [{ label: 'Index-fund fall', text: enteredPercent(fall),
      source: fall === undefined ? undefined : provenance(plan.marketFallPct === undefined) }]),
    { label: 'Monthly shortfall', text: 'Take other monthly income away from living costs, with a floor of zero. The target does not count future owner pay.' },
    { label: 'Funding needed', text: 'Multiply the monthly shortfall by the months to fund and add one-off costs.' },
    { label: 'Growth and inflation', text: 'Convert annual rates to monthly rates. If using a mix, weight each asset’s monthly return by its share. Each month, grow the balance first, add the contribution, and raise the target with prices.' },
    { label: 'Funding date', text: 'Find the first month, up to 50 years, when the balance meets the target.' },
    { label: 'Market fall', text: plan.mix === undefined ? 'Not applied without an asset mix.' :
      'At the typical funding month, the stress scenario reduces the balance by the index share times the fall percentage, then continues projecting.' },
  ]

  return {
    title: `${paths[plan.path]}${place ? ` in ${place}` : ''}`,
    date: dateStamp.format(today), summary, sections,
    chart: projection && { points: projection.points, fundedMonth: projection.month, sample: projection.sample },
  }
}

export function availableJourneySections(report: JourneyReport) {
  return journeySectionKeys.filter(section => section === 'chart' ? !!report.chart : !!report.sections[section])
}

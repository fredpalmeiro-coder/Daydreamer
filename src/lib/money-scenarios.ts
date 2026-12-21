import { assets, mixes, sampleFall, sampleReturns } from '../data/sample'
import type { PresetMix } from '../data/sample'
import {
  blendedMonthlyRate, fundingMonth, fundingMonthAfterFall, MAX_PROJECTION_MONTHS, middlePay,
  monthlyRateFor, normalizeMix, projectAfterFall, projectAfterGoing, projectBalances,
} from './arithmetic'
import type { Assets } from './arithmetic'
import { fundingUsesSample, getDreamFunding } from './dream-funding'
import type { PlanState } from './plan-state'

type DreamFunding = NonNullable<ReturnType<typeof getDreamFunding>>

export const assetKeys = Object.keys(assets) as (keyof Assets)[]
export const presetKeys = Object.keys(mixes) as PresetMix[]

export function getMix(plan: PlanState) {
  if (plan.mix === 'custom') {
    const { savings, bonds, index } = plan.customMix ?? {}
    if (savings === undefined || bonds === undefined || index === undefined || savings + bonds + index === 0) return
    return { savings, bonds, index }
  }
  return plan.mix === undefined ? mixes['No investment'] : mixes[plan.mix]
}

export function getAssetReturn(plan: PlanState, asset: keyof Assets) {
  const edited = plan.returnEdits?.[asset]
  return edited === undefined ? sampleReturns[asset] : edited ?? undefined
}

function rateFor(plan: PlanState, weights: Assets) {
  const returns = assetKeys.map(key => getAssetReturn(plan, key))
  if (assetKeys.some((key, index) => weights[key] > 0 && returns[index] === undefined)) return
  const [savings, bonds, index] = returns
  return blendedMonthlyRate(weights, { savings: (savings ?? 0) / 100, bonds: (bonds ?? 0) / 100, index: (index ?? 0) / 100 })
}

export function getFall(plan: PlanState) {
  return plan.marketFallPct === undefined ? sampleFall : plan.marketFallPct ?? undefined
}

function afterGoing(plan: PlanState, dream: DreamFunding, balance: number, waitingMonths: number, monthlyRate: number, annualInflation: number) {
  const common = {
    balance, waitingMonths, monthlyRate, annualInflation,
    openingCost: dream.costs, spending: dream.monthlyCost, otherIncome: plan.otherIncome ?? 0,
  }
  if (plan.path !== 'business') return [{ label: 'With the income you entered', sample: false, result: projectAfterGoing(common) }]
  const { ownerPayLow, ownerPayHigh } = plan
  if (ownerPayLow === undefined || ownerPayHigh === undefined || ownerPayHigh < ownerPayLow) return []
  const pay = [
    { label: 'Low owner pay', amount: ownerPayLow, sample: !plan.editedBusiness?.ownerPayLow },
    { label: 'Middle owner pay', amount: middlePay(ownerPayLow, ownerPayHigh), sample: !plan.editedBusiness?.ownerPayLow || !plan.editedBusiness?.ownerPayHigh },
    { label: 'High owner pay', amount: ownerPayHigh, sample: !plan.editedBusiness?.ownerPayHigh },
  ]
  return pay.map(({ label, amount, sample }) => ({
    label, sample: !!plan.sampleBusiness && sample, result: projectAfterGoing({ ...common, ownerPay: amount, payMonths: dream.months }),
  }))
}

export function getMoneyScenarios(plan: PlanState, dream: DreamFunding) {
  const { savings, monthlyContribution, annualReturnPct, annualInflationPct } = plan
  const weights = getMix(plan)
  if (savings === undefined || monthlyContribution === undefined || annualInflationPct === undefined || !weights) return
  const monthlyRate = plan.mix === undefined
    ? annualReturnPct === undefined ? undefined : monthlyRateFor(annualReturnPct / 100)
    : rateFor(plan, weights)
  if (monthlyRate === undefined) return
  const indexShare = normalizeMix(weights).index
  const fallPct = getFall(plan)
  const fall = fallPct === undefined ? undefined : fallPct / 100
  const mixFall = plan.mix === undefined ? undefined : fall
  const inputs = { savings, monthlyContribution, annualReturn: 0, monthlyRate, annualInflation: annualInflationPct / 100, target: dream.needed }
  const month = fundingMonth(inputs)
  const stressedMonth = mixFall === undefined ? undefined : fundingMonthAfterFall(inputs, month, indexShare, mixFall)
  const savingsRate = rateFor(plan, mixes['All in savings'])
  const lastCrossing = Math.max(month ?? MAX_PROJECTION_MONTHS, stressedMonth ?? (stressedMonth === null ? MAX_PROJECTION_MONTHS : 0))
  const duration = Math.min(MAX_PROJECTION_MONTHS, Math.max(12, Math.ceil(lastCrossing * 1.25)))
  const points = projectBalances(inputs, duration)
  const crossing = month === null ? undefined : points[month]
  const sample = fundingUsesSample(plan) || (plan.mix !== undefined && plan.mix !== 'No investment' &&
    (plan.mix !== 'custom' || assetKeys.some(asset => weights[asset] > 0 && plan.returnEdits?.[asset] === undefined)))

  return {
    month, points, sample, fallPct,
    caution: month !== null && month < 60 && indexShare > 0,
    afterFall: mixFall === undefined ? undefined : projectAfterFall(inputs, month, indexShare, mixFall, duration),
    allSavings: savingsRate === undefined ? undefined : projectBalances({ ...inputs, monthlyRate: savingsRate }, duration),
    rows: [...presetKeys.map(name => ({ name, weights: mixes[name], selected: name === plan.mix })), {
      name: plan.mix === 'custom' ? 'Custom mix' : 'Single return',
      weights, selected: plan.mix === undefined || plan.mix === 'custom',
    }].filter(row => row.name !== 'Single return' && row.name !== 'Custom mix' || row.selected).map(row => {
      const hasMix = row.name !== 'Single return'
      const rate = row.selected ? monthlyRate : rateFor(plan, row.weights)
      const normal = rate === undefined ? undefined : fundingMonth({ ...inputs, monthlyRate: rate })
      return {
        ...row, normal, hasMix,
        stressed: !hasMix || fall === undefined || normal === undefined ? undefined :
          fundingMonthAfterFall({ ...inputs, monthlyRate: rate }, normal, normalizeMix(row.weights).index, fall),
        sample: fundingUsesSample(plan) || (row.name !== 'No investment' && row.name !== 'Single return' &&
          (row.name !== 'Custom mix' || assetKeys.some(asset => row.weights[asset] > 0 && plan.returnEdits?.[asset] === undefined))),
      }
    }),
    after: crossing ? afterGoing(plan, dream, crossing.balance, crossing.month, monthlyRate, inputs.annualInflation) : undefined,
  }
}

export type MoneyScenarios = NonNullable<ReturnType<typeof getMoneyScenarios>>

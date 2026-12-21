import { costLines, places, sampleFamily } from '../data/sample'
import { fundingNeeded, householdCost, monthsToFund, shortfall } from './arithmetic'
import type { PlanState } from './plan-state'

export function getDreamFunding(plan: PlanState) {
  const { path, location, businessMonths, openingCost } = plan
  const monthlyCost = getLivingCost(plan)
  if (!path || !location || monthlyCost === undefined) return
  if (path === 'business' && (businessMonths === undefined || openingCost === undefined)) return

  const months = monthsToFund(path, businessMonths)
  const costs = path === 'business' ? (openingCost ?? 0) : 0
  const gap = shortfall(monthlyCost, plan.otherIncome ?? 0)

  return { months, costs, gap, monthlyCost, needed: fundingNeeded(costs, gap, months) }
}

export function getPlaceCosts(plan: PlanState) {
  if (!plan.samplePlace) return
  const level = plan.costLevel ?? 'Typical'
  const edits = plan.costEdits?.[level]
  return costLines.map((label, index) => ({
    label,
    value: edits?.[label] === undefined ? places[plan.samplePlace!].costs[level][index] : edits[label],
    sample: edits?.[label] === undefined,
  }))
}

export function getHousehold(plan: PlanState) {
  if (plan.companion !== 'family') return { adults: plan.companion === 'partner' ? 2 : 1, children: 0 }
  return {
    adults: plan.householdAdults === undefined ? sampleFamily.adults : plan.householdAdults,
    children: plan.householdChildren === undefined ? sampleFamily.children : plan.householdChildren,
  }
}

export function getLivingCost(plan: PlanState) {
  if (plan.location !== 'elsewhere') return plan.monthlySpending
  const costs = getPlaceCosts(plan)
  if (!costs) return plan.placeMonthlyCost
  const values = costs.map(cost => cost.value).filter((value): value is number => value !== null)
  const { adults, children } = getHousehold(plan)
  if (values.length === costs.length && adults !== null && children !== null) return householdCost(values, adults, children)
}

export function livingCostIsSample(plan: PlanState) {
  return plan.location === 'elsewhere' && !!plan.samplePlace && (
    !!getPlaceCosts(plan)?.some(cost => cost.sample) ||
    (plan.companion === 'family' && (plan.householdAdults === undefined || plan.householdChildren === undefined))
  )
}

export function fundingUsesSample(plan: PlanState) {
  return livingCostIsSample(plan) || (plan.path === 'business' && !!plan.sampleBusiness &&
    (!plan.editedBusiness?.openingCost || !plan.editedBusiness?.businessMonths))
}

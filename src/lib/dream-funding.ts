import { fundingNeeded, monthsToFund, shortfall } from './arithmetic'
import type { PlanState } from './plan-state'

export function getDreamFunding(plan: PlanState) {
  const { path, location, businessMonths, openingCost } = plan
  const monthlyCost = location === 'elsewhere' ? plan.placeMonthlyCost : plan.monthlySpending
  if (!path || !location || monthlyCost === undefined) return
  if (path === 'business' && (businessMonths === undefined || openingCost === undefined)) return

  const months = monthsToFund(path, businessMonths)
  const costs = path === 'business' ? (openingCost ?? 0) : 0
  const gap = shortfall(monthlyCost, 0)

  return { months, costs, gap, needed: fundingNeeded(costs, gap, months) }
}

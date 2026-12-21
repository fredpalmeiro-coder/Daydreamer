import type { FundingPath } from './arithmetic'
import type { Companion, Concern, Timing } from './dream-options'

export type PlanState = {
  path?: FundingPath
  businessMonths?: number
  openingCost?: number
  location?: 'stay' | 'elsewhere'
  placeName?: string
  placeMonthlyCost?: number
  companion?: Companion
  timing?: Timing
  concern?: Concern
  savings?: number
  monthlySpending?: number
  monthsUntil?: number
  monthlyContribution?: number
  annualReturnPct?: number
  annualInflationPct?: number
}

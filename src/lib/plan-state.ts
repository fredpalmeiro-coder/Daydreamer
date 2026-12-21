import type { Assets, FundingPath } from './arithmetic'
import type { Companion, Concern, Timing } from './dream-options'
import type { BusinessField, CostLevel, CostLine, PresetMix, SampleBusiness, SamplePlace } from '../data/sample'

export type PlanState = {
  path?: FundingPath
  businessMonths?: number
  openingCost?: number
  ownerPayLow?: number
  ownerPayHigh?: number
  sampleBusiness?: SampleBusiness
  editedBusiness?: Partial<Record<BusinessField, true>>
  location?: 'stay' | 'elsewhere'
  placeName?: string
  placeMonthlyCost?: number
  samplePlace?: SamplePlace
  costLevel?: CostLevel
  costEdits?: Partial<Record<CostLevel, Partial<Record<CostLine, number | null>>>>
  householdAdults?: number | null
  householdChildren?: number | null
  companion?: Companion
  timing?: Timing
  concern?: Concern
  savings?: number
  monthlySpending?: number
  monthsUntil?: number
  monthlyContribution?: number
  annualReturnPct?: number
  annualInflationPct?: number
  otherIncome?: number
  mix?: PresetMix | 'custom'
  customMix?: Partial<Assets>
  returnEdits?: Partial<Record<keyof Assets, number | null>>
  marketFallPct?: number | null
}

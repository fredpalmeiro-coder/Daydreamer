export type FundingPath = 'business' | 'long-break' | 'stop-working'

export function monthsToFund(path: FundingPath, businessMonths?: number): number {
  switch (path) {
    case 'long-break':
      return 9
    case 'stop-working':
      return 312
    case 'business':
      if (businessMonths === undefined || !Number.isInteger(businessMonths) || businessMonths < 1 || businessMonths > 120) {
        throw new RangeError('Months before business pay must be a whole number from 1 to 120.')
      }
      return businessMonths
  }
}

export function shortfall(monthlyCost: number, otherMonthlyIncome: number): number {
  return Math.max(0, monthlyCost - otherMonthlyIncome)
}

export function fundingNeeded(oneOffCosts: number, monthlyShortfall: number, months: number): number {
  return oneOffCosts + monthlyShortfall * months
}

export function shareFunded(savings: number, needed: number): number {
  if (needed === 0) return 100

  const share = (savings / needed) * 100
  return Math.min(100, Math.round(share + Number.EPSILON * Math.abs(share)))
}

function subtractionRoundoff(a: number, b: number): number {
  return Number.EPSILON * Math.max(Math.abs(a), Math.abs(b))
}

export function monthsFunded(savings: number, oneOffCosts: number, monthlyShortfall: number, months: number): number {
  if (monthlyShortfall === 0) return months

  const remaining = savings - oneOffCosts
  const roundoff = subtractionRoundoff(savings, oneOffCosts)
  return Math.max(0, Math.floor((remaining + roundoff) / monthlyShortfall))
}

export function monthlyAmountForDate(needed: number, savings: number, monthsUntil: number): number | null {
  if (savings >= needed) return 0
  if (monthsUntil <= 0) return null

  const gap = needed - savings
  const roundoff = subtractionRoundoff(needed, savings)
  return Math.max(1, Math.ceil((gap - roundoff) / (monthsUntil * 10))) * 10
}

type FundingProjection = {
  savings: number
  monthlyContribution: number
  annualReturn: number
  annualInflation: number
  target: number
}

export function fundingMonth({
  savings,
  monthlyContribution,
  annualReturn,
  annualInflation,
  target,
}: FundingProjection): number | null {
  if (savings >= target) return 0

  const growthFactor = (1 + annualReturn) ** (1 / 12)
  const inflationFactor = (1 + annualInflation) ** (1 / 12)
  let balance = savings

  for (let month = 1; month <= 600; month++) {
    balance = balance * growthFactor + monthlyContribution
    if (balance >= target * inflationFactor ** month) return month
  }

  return null
}

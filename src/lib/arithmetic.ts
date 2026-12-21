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

function toCents(amount: number): number {
  return Math.round(amount * 100)
}

export function shortfall(monthlyCost: number, otherMonthlyIncome: number): number {
  return Math.max(0, toCents(monthlyCost) - toCents(otherMonthlyIncome)) / 100
}

export function fundingNeeded(oneOffCosts: number, monthlyShortfall: number, months: number): number {
  return (toCents(oneOffCosts) + toCents(monthlyShortfall) * months) / 100
}

export function shareFunded(savings: number, needed: number): number {
  const neededCents = toCents(needed)
  if (neededCents === 0) return 100

  const savingsCents = toCents(savings)
  return Math.min(100, Math.floor((200 * savingsCents + neededCents) / (2 * neededCents)))
}

export function monthsFunded(savings: number, oneOffCosts: number, monthlyShortfall: number, months: number): number {
  const remainingCents = toCents(savings) - toCents(oneOffCosts)
  if (remainingCents < 0) return 0

  const shortfallCents = toCents(monthlyShortfall)
  if (shortfallCents === 0) return months

  return Math.max(0, Math.floor(remainingCents / shortfallCents))
}

export function monthlyAmountForDate(needed: number, savings: number, monthsUntil: number): number | null {
  const gapCents = toCents(needed) - toCents(savings)
  if (gapCents <= 0) return 0
  if (monthsUntil <= 0) return null

  return Math.ceil(gapCents / (monthsUntil * 1_000)) * 10
}

type FundingProjection = {
  savings: number
  monthlyContribution: number
  annualReturn: number
  annualInflation: number
  target: number
}

export const MAX_PROJECTION_MONTHS = 600

export type ProjectionPoint = { month: number; balance: number; target: number }

function* projection({
  savings,
  monthlyContribution,
  annualReturn,
  annualInflation,
  target,
}: FundingProjection, months: number): Generator<ProjectionPoint> {
  const growthFactor = (1 + annualReturn) ** (1 / 12)
  const inflationFactor = (1 + annualInflation) ** (1 / 12)
  let balance = savings

  yield { month: 0, balance, target }
  for (let month = 1; month <= months; month++) {
    balance = balance * growthFactor + monthlyContribution
    yield { month, balance, target: target * inflationFactor ** month }
  }
}

export function projectBalances(inputs: FundingProjection, months: number): ProjectionPoint[] {
  return [...projection(inputs, months)]
}

export function fundingMonth(inputs: FundingProjection): number | null {
  for (const { month, balance, target } of projection(inputs, MAX_PROJECTION_MONTHS)) {
    if (toCents(balance) >= toCents(target)) return month
  }
  return null
}

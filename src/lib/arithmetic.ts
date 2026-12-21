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
  monthlyRate?: number
}

export const MAX_PROJECTION_MONTHS = 600

export type ProjectionPoint = { month: number; balance: number; target: number }

function* projection({
  savings,
  monthlyContribution,
  annualReturn,
  annualInflation,
  target,
  monthlyRate = monthlyRateFor(annualReturn),
}: FundingProjection, months: number, shock?: { month: number; loss: number }): Generator<ProjectionPoint> {
  const growthFactor = 1 + monthlyRate
  const inflationFactor = 1 + monthlyRateFor(annualInflation)
  let balance = savings
  for (let month = 0; month <= months; month++) {
    if (month > 0) balance = balance * growthFactor + monthlyContribution
    if (shock?.month === month) balance = toCents(balance * (1 - shock.loss)) / 100
    yield { month, balance, target: target * inflationFactor ** month }
  }
}

export function projectBalances(inputs: FundingProjection, months: number): ProjectionPoint[] {
  return [...projection(inputs, months)]
}

export function fundingMonth(inputs: FundingProjection): number | null {
  return firstFundingMonth(projection(inputs, MAX_PROJECTION_MONTHS))
}

function firstFundingMonth(points: Iterable<ProjectionPoint>): number | null {
  for (const { month, balance, target } of points) {
    if (toCents(balance) >= toCents(target)) return month
  }
  return null
}

export function monthlyRateFor(annualRate: number) {
  return (1 + annualRate) ** (1 / 12) - 1
}

export type Assets = { savings: number; bonds: number; index: number }

export function normalizeMix(weights: Assets): Assets {
  const total = weights.savings + weights.bonds + weights.index
  return total ? { savings: weights.savings / total, bonds: weights.bonds / total, index: weights.index / total } : weights
}

export function blendedMonthlyRate(weights: Assets, annualRates: Assets) {
  const mix = normalizeMix(weights)
  return mix.savings * monthlyRateFor(annualRates.savings)
    + mix.bonds * monthlyRateFor(annualRates.bonds)
    + mix.index * monthlyRateFor(annualRates.index)
}

export function projectAfterFall(inputs: FundingProjection, normalMonth: number | null, indexShare: number, fall: number, months = MAX_PROJECTION_MONTHS) {
  const shock = normalMonth === null ? undefined : { month: normalMonth, loss: indexShare * fall }
  return [...projection(inputs, months, shock)]
}

export function fundingMonthAfterFall(inputs: FundingProjection, normalMonth: number | null, indexShare: number, fall: number) {
  return firstFundingMonth(projectAfterFall(inputs, normalMonth, indexShare, fall))
}

export function householdCost(lines: number[], adults: number, children: number) {
  return Math.round(lines.reduce((total, amount) => total + toCents(amount), 0) * (1 + 0.5 * Math.max(0, adults - 1) + 0.35 * children)) / 100
}

export function middlePay(low: number, high: number) {
  return Math.round((toCents(low) + toCents(high)) / 2) / 100
}

export function projectAfterGoing({
  balance, openingCost, spending, otherIncome, ownerPay = 0, payMonths = 1, monthlyRate, annualInflation, waitingMonths,
}: {
  balance: number
  openingCost: number
  spending: number
  otherIncome: number
  ownerPay?: number
  payMonths?: number
  monthlyRate: number
  annualInflation: number
  waitingMonths: number
}) {
  const inflationFactor = 1 + monthlyRateFor(annualInflation)
  const available = toCents(balance) - toCents(openingCost * inflationFactor ** waitingMonths)
  let remaining = Math.max(0, available)
  let runsOut: number | null = available < 0 ? 0 : null
  let incomeCovers: number | null = null
  let lowest = remaining
  let lowestMonth = 0

  for (let month = 1; month <= MAX_PROJECTION_MONTHS; month++) {
    const prices = inflationFactor ** (waitingMonths + month)
    const income = toCents((otherIncome + ownerPay * Math.min(month / payMonths, 1)) * prices)
    const bills = toCents(spending * prices)
    if (incomeCovers === null && income >= bills) incomeCovers = month
    if (runsOut !== null) continue
    remaining = Math.round(remaining * (1 + monthlyRate)) + income - bills
    if (remaining <= 0 && income < bills) {
      runsOut = month
      remaining = 0
    }
    if (remaining < lowest) {
      lowest = remaining
      lowestMonth = month
    }
  }
  return { runsOut, incomeCovers, lowestBalance: lowest / 100, lowestMonth }
}

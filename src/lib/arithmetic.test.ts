import { describe, expect, test } from 'vitest'
import {
  fundingMonth,
  fundingNeeded,
  monthlyAmountForDate,
  monthsFunded,
  monthsToFund,
  projectBalances,
  shareFunded,
  shortfall,
} from './arithmetic'
import type { FundingPath } from './arithmetic'

function fundingSummary({
  path = 'long-break',
  businessMonths,
  savings,
  monthlyCost,
  monthlyIncome = 0,
  oneOffCosts = 0,
}: {
  path?: FundingPath
  businessMonths?: number
  savings: number
  monthlyCost: number
  monthlyIncome?: number
  oneOffCosts?: number
}) {
  const months = monthsToFund(path, businessMonths)
  const gap = shortfall(monthlyCost, monthlyIncome)
  const needed = fundingNeeded(oneOffCosts, gap, months)
  return { needed, share: shareFunded(savings, needed), months: monthsFunded(savings, oneOffCosts, gap, months) }
}

describe('funding summary', () => {
  test('A. Long break: savings already cover more than the break', () => {
    expect(fundingSummary({ savings: 50_000, monthlyCost: 3_000 }))
      .toEqual({ needed: 27_000, share: 100, months: 16 })
  })

  test('B. Long break: a funding gap and a date to work toward', () => {
    const summary = fundingSummary({ savings: 10_000, monthlyCost: 3_000, oneOffCosts: 2_000 })
    expect(summary).toEqual({ needed: 29_000, share: 34, months: 2 })
    expect(monthlyAmountForDate(summary.needed, 10_000, 12)).toBe(1_590)
  })

  test('C. Stop working: monthly income offsets costs', () => {
    expect(fundingSummary({ path: 'stop-working', savings: 200_000, monthlyCost: 4_000, monthlyIncome: 1_500 }))
      .toEqual({ needed: 780_000, share: 26, months: 80 })
  })

  test('D. Business: the funding share rounds up at a half percent', () => {
    expect(fundingSummary({ path: 'business', businessMonths: 12, savings: 30_000, monthlyCost: 5_000, oneOffCosts: 20_000 }))
      .toEqual({ needed: 80_000, share: 38, months: 2 })
  })

  test('E. Savings do not cover one-off costs', () => {
    expect(fundingSummary({ savings: 1_000, oneOffCosts: 2_000, monthlyCost: 3_000 }).months).toBe(0)
  })

  test('F. Income covers monthly cost and there are no one-off costs', () => {
    expect(fundingSummary({ savings: 0, monthlyCost: 3_000, monthlyIncome: 4_000 }))
      .toEqual({ needed: 0, share: 100, months: 9 })
  })

  test.each([
    [1_000, 0],
    [5_000, 9],
  ])('with no monthly shortfall, savings of %i fund %i months after one-off costs', (savings, months) => {
    expect(fundingSummary({ savings, oneOffCosts: 2_000, monthlyCost: 3_000, monthlyIncome: 4_000 }).months).toBe(months)
  })
})

test('business months include both edges of the permitted range', () => {
  expect(monthsToFund('business', 1)).toBe(1)
  expect(monthsToFund('business', 120)).toBe(120)
})

test.each([undefined, 0, 121, 1.5])('rejects invalid business months: %s', (months) => {
  expect(() => monthsToFund('business', months)).toThrow(RangeError)
})

test('does not change the rounding bucket with a decimal dollar amount', () => {
  expect(shareFunded(344.99, 1_000)).toBe(34)
  expect(monthsFunded(1.2, 0, 0.1, 9)).toBe(12)
  expect(monthlyAmountForDate(16.01, 6.01, 1)).toBe(10)
  expect(monthlyAmountForDate(100.01, 0, 10)).toBe(20)
})

test('funds the full break when savings exactly cover its decimal costs', () => {
  const savings = 27_001.80
  const monthlyShortfall = shortfall(3_000.30, 0.10)
  const needed = fundingNeeded(0, monthlyShortfall, 9)

  expect({ monthlyShortfall, needed, months: monthsFunded(savings, 0, monthlyShortfall, 9), monthly: monthlyAmountForDate(needed, savings, 12) })
    .toEqual({ monthlyShortfall: 3_000.20, needed: 27_001.80, months: 9, monthly: 0 })
})

test('returns no monthly amount for a past or current date unless already funded', () => {
  expect(monthlyAmountForDate(100, 25, 0)).toBeNull()
  expect(monthlyAmountForDate(100, 25, -1)).toBeNull()
  expect(monthlyAmountForDate(100, 110, 0)).toBe(0)
})

describe('funding month', () => {
  const noGrowth = { annualReturn: 0, annualInflation: 0 }

  test('G. Contributions alone reach the target in month 19', () => {
    expect(fundingMonth({ savings: 10_000, monthlyContribution: 1_000, target: 29_000, ...noGrowth })).toBe(19)
  })

  test('ten decimal deposits reach an exact dollar target in month 10', () => {
    expect(fundingMonth({ savings: 0, monthlyContribution: 200.10, target: 2_001, ...noGrowth })).toBe(10)
  })

  test('H. Savings already reach the target in month 0', () => {
    expect(fundingMonth({ savings: 30_000, monthlyContribution: 0, target: 29_000, ...noGrowth })).toBe(0)
  })

  test('I. A balance with no growth or contributions never reaches the target', () => {
    expect(fundingMonth({ savings: 0, monthlyContribution: 0, target: 1_000, ...noGrowth })).toBeNull()
  })

  test('J. A 6% return and 1% inflation reach the target in month 18', () => {
    expect(fundingMonth({ savings: 10_000, monthlyContribution: 1_000, annualReturn: 0.06, annualInflation: 0.01, target: 29_000 })).toBe(18)
  })

  test('K. A 6% return and 3% inflation reach the target in month 19', () => {
    expect(fundingMonth({ savings: 10_000, monthlyContribution: 1_000, annualReturn: 0.06, annualInflation: 0.03, target: 29_000 })).toBe(19)
  })

  test('includes month 600 but does not project beyond it', () => {
    const inputs = { savings: 0, monthlyContribution: 1, ...noGrowth }
    expect(fundingMonth({ ...inputs, target: 600 })).toBe(600)
    expect(fundingMonth({ ...inputs, target: 601 })).toBeNull()
  })
})

describe('balance projection', () => {
  test.each([
    ['G', 0, 0, 19],
    ['J', 0.06, 0.01, 18],
    ['K', 0.06, 0.03, 19],
  ])('shows the same first funded month as case %s', (_case, annualReturn, annualInflation, expected) => {
    const inputs = { savings: 10_000, monthlyContribution: 1_000, target: 29_000, annualReturn, annualInflation }
    const points = projectBalances(inputs, 24)

    expect(points).toHaveLength(25)
    expect(points[0]).toEqual({ month: 0, balance: 10_000, target: 29_000 })
    expect(points.find(({ balance, target }) => Math.round(balance * 100) >= Math.round(target * 100))?.month).toBe(expected)
    expect(fundingMonth(inputs)).toBe(expected)
  })

  test('applies growth and inflation before adding the contribution', () => {
    const [start, next] = projectBalances({
      savings: 1_000,
      monthlyContribution: 100,
      annualReturn: 1.01 ** 12 - 1,
      annualInflation: 1.02 ** 12 - 1,
      target: 2_000,
    }, 1)

    expect(start).toEqual({ month: 0, balance: 1_000, target: 2_000 })
    expect(next).toEqual({ month: 1, balance: 1_110, target: 2_040 })
  })
})

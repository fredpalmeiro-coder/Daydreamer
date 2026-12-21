import { expect, test } from 'vitest'
import { blendedMonthlyRate, fundingMonth, fundingMonthAfterFall, householdCost, middlePay, normalizeMix, projectAfterFall, projectAfterGoing } from './arithmetic'

test('normalizes the mix and blends the growth of the assets each month', () => {
  const weights = { savings: 25, bonds: 0, index: 25 }
  expect(normalizeMix(weights)).toEqual({ savings: .5, bonds: 0, index: .5 })
  expect(blendedMonthlyRate(weights, { savings: 0, bonds: 0, index: 1.01 ** 12 - 1 })).toBeCloseTo(.005, 12)
})

test('applies one fall at the normal funding month, then continues saving', () => {
  const inputs = { savings: 800, monthlyContribution: 100, target: 1000, annualReturn: 0, annualInflation: 0 }
  expect(fundingMonth(inputs)).toBe(2)
  expect(projectAfterFall(inputs, 2, .5, .4, 4).map(point => point.balance)).toEqual([800, 900, 800, 900, 1000])
  expect(fundingMonthAfterFall(inputs, 2, .5, .4)).toBe(4)
  expect(fundingMonthAfterFall({ ...inputs, savings: 1000 }, 0, .5, .4)).toBe(2)
})

test('projects opening costs, owner pay and spending after going', () => {
  const inputs = { balance: 600, openingCost: 100, spending: 250, otherIncome: 0, ownerPay: 300, payMonths: 2, monthlyRate: 0, annualInflation: 0, waitingMonths: 0 }
  expect(projectAfterGoing(inputs)).toEqual({ runsOut: null, incomeCovers: 2, lowestBalance: 400, lowestMonth: 1 })
  expect(projectAfterGoing({ ...inputs, ownerPay: 0 })).toEqual({ runsOut: 2, incomeCovers: null, lowestBalance: 0, lowestMonth: 2 })
})

test('uses cents for household totals and middle pay', () => {
  expect(householdCost([100.1, .1], 2, 1)).toBe(185.37)
  expect(middlePay(200, 200.01)).toBe(200.01)
})

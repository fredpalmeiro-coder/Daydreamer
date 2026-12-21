import type { FundingPath } from './arithmetic'

export const paths = {
  business: 'Run my own business',
  'long-break': 'Take a long break',
  'stop-working': 'Stop working for good',
} satisfies Record<FundingPath, string>

export const companions = {
  alone: 'Just me',
  partner: 'Me and a partner',
  family: 'My family, with kids',
}

export const timings = {
  withinYear: 'Within a year',
  oneToThree: 'one to three years',
  threeToFive: 'three to five years',
  noDate: 'no date yet',
}

export const concerns = {
  money: {
    label: 'Money',
    firstStep: 'You could write down what one ordinary month costs you, line by line, this week.',
  },
  fear: {
    label: 'fear it will not work',
    firstStep: 'You could talk to one person who has made a similar change and ask what surprised them.',
  },
  age: {
    label: 'feeling too old',
    firstStep: 'You could list three things you have learned at work that would still matter in the life you are picturing.',
  },
  unsure: {
    label: 'not sure what to do',
    firstStep: 'You could spend one weekend trying a small version of the life you are picturing.',
  },
}

export type Companion = keyof typeof companions
export type Timing = keyof typeof timings
export type Concern = keyof typeof concerns

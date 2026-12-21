export const sampleLabel = 'Sample, not checked'
export const sampleSource = 'Sample data — add a checked source'

export const costLevels = ['Frugal', 'Typical', 'Comfortable'] as const
export type CostLevel = typeof costLevels[number]
export const costLines = ['Housing', 'Groceries', 'Transport', 'Health and everyday costs'] as const
export type CostLine = typeof costLines[number]

export const places = {
  Lisbon: {
    costs: { Frugal: [850, 260, 45, 245], Typical: [1200, 340, 65, 395], Comfortable: [1700, 455, 120, 525] },
    visa: 'Example long-stay checklist: proof of income or savings, accommodation, and health cover. Check current rules for your passport and whether you can work.',
  },
  Valencia: {
    costs: { Frugal: [750, 220, 40, 210], Typical: [1000, 320, 55, 325], Comfortable: [1450, 445, 105, 500] },
    visa: 'Example residence checklist: financial means, health cover, and a route that allows any work you plan to do.',
  },
  'Mexico City': {
    costs: { Frugal: [560, 200, 45, 195], Typical: [880, 300, 75, 345], Comfortable: [1300, 430, 110, 510] },
    visa: 'Example temporary residence checklist: proof of financial means and a consular appointment. Check work permission separately.',
  },
  'Chiang Mai': {
    costs: { Frugal: [380, 185, 55, 180], Typical: [600, 270, 80, 300], Comfortable: [950, 380, 130, 440] },
    visa: 'Example longer-stay checklist: check which route fits your activities, what proof is needed, and how renewals work.',
  },
}
export type SamplePlace = keyof typeof places
export const sampleFamily = { adults: 2, children: 2 }

export const businesses = {
  'Online store': { openingCost: 10000, businessMonths: 14, ownerPayLow: 1500, ownerPayHigh: 4500 },
  Café: { openingCost: 35000, businessMonths: 18, ownerPayLow: 1200, ownerPayHigh: 5000 },
  Consultancy: { openingCost: 4000, businessMonths: 6, ownerPayLow: 1800, ownerPayHigh: 6200 },
}
export type SampleBusiness = keyof typeof businesses
export type BusinessField = keyof typeof businesses[SampleBusiness]

export const assets = { savings: 'Savings account', bonds: 'Bonds', index: 'Index funds' }
export const sampleReturns = { savings: 4, bonds: 4.8, index: 8 }
export const sampleFall = 35
export const mixes = {
  'No investment': { savings: 0, bonds: 0, index: 0 },
  'All in savings': { savings: 100, bonds: 0, index: 0 },
  Cautious: { savings: 50, bonds: 40, index: 10 },
  Balanced: { savings: 20, bonds: 35, index: 45 },
  'Mostly index funds': { savings: 10, bonds: 15, index: 75 },
}
export type PresetMix = keyof typeof mixes

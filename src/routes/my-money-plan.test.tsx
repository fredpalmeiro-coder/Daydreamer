import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createAppRouter } from '../router'

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function open(path: string) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }))
  render(<RouterProvider router={router} />)
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function enter(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function navigate(name: string) {
  const navigation = screen.getByRole('navigation', { name: 'Main navigation' })
  fireEvent.click(within(navigation).getByRole('link', { name }))
}

test('shows the exact disclaimer and asks for the dream when there is no target', async () => {
  open('/my-money-plan')
  const heading = await screen.findByRole('heading', { name: 'Plan the money' })
  expect(heading.nextElementSibling?.textContent).toBe('These are scenarios, not predictions or advice. Returns are before tax and fees.')
  expect(screen.getByRole('heading', { name: 'Start with the dream' })).toBeTruthy()
  const scenario = screen.getByRole('region', { name: 'Your funding scenario' })
  expect(within(scenario).getByRole('link', { name: 'Tell us the dream' }).getAttribute('href')).toBe('/dream')
  expect(screen.queryByRole('img', { name: 'Balance against target' })).toBeNull()
  for (const field of screen.getAllByRole('spinbutton')) expect(field).toHaveProperty('value', '')
})

test('compares labelled sample costs, portfolio mixes and owner pay without losing edits', async () => {
  open('/dream')
  await screen.findByRole('heading', { name: 'What would you do with your days?' })
  click('Run my own business')
  enter('Start with a sample business', 'Online store')
  expect(screen.getByRole('spinbutton', { name: 'Opening cost', description: 'Sample, not checked' })).toHaveProperty('value', '10000')
  click('Continue')
  click('Somewhere else')
  enter('Explore a sample place', 'Lisbon')
  click('Continue')
  click('Just me')
  click('Within a year')
  click('Money')
  enter('Savings available to spend', '12000')
  enter('Current monthly spending', '1800')
  click('See your scenario')
  expect(screen.getByText('$38,000')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Visa requirements' })).toBeTruthy()
  click('Frugal')
  expect(screen.getByText('$29,600')).toBeTruthy()
  fireEvent.click(screen.getByText('See what this includes'))
  enter('Housing', '900')
  expect(screen.getByRole('spinbutton', { name: 'Housing', description: 'Your figures' })).toHaveProperty('value', '900')
  click('Typical')
  expect(screen.getByText('$38,000')).toBeTruthy()
  click('Frugal')
  expect(screen.getByText('$30,300')).toBeTruthy()

  navigate('Plan the money')
  await screen.findByRole('heading', { name: 'Plan the money' })
  enter('Monthly contribution', '1000')
  enter('Expected annual price rises (%)', '0')
  click('Mostly index funds')
  const table = screen.getByRole('table', { name: 'When you could go, by where the money sits' })
  const row = within(table).getByRole('row', { name: /Mostly index funds \(yours\)/ })
  const [typical, fall] = within(row).getAllByRole('cell')
  expect(typical.textContent).not.toEqual(fall.textContent)
  expect(screen.getByRole('img', { description: /Final balance after a fall: .*Final balance all in savings:/ })).toBeTruthy()
  expect(screen.getByText('Low owner pay')).toBeTruthy()
  expect(screen.getByText('Middle owner pay')).toBeTruthy()
  expect(screen.getByText('High owner pay')).toBeTruthy()
  click('Custom mix')
  enter('Savings account mix (%)', '25')
  enter('Bonds mix (%)', '25')
  enter('Index funds mix (%)', '0')
  expect(screen.getByText('50% savings account · 50% bonds · 0% index funds')).toBeTruthy()
  expect(within(screen.getByRole('table')).getByRole('row', { name: /Custom mix \(yours\)/ })).toBeTruthy()
})

test('uses the dream target and shares savings in both directions', async () => {
  vi.setSystemTime(new Date(2026, 0, 31))
  open('/dream')
  await screen.findByRole('heading', { name: 'What would you do with your days?' })
  click('Run my own business')
  enter('Months before it pays you', '12')
  enter('Opening cost', '20000')
  click('Continue')
  click('Stay where I am')
  click('Just me')
  click('no date yet')
  click('Money')
  enter('Savings available to spend', '30000')
  enter('Current monthly spending', '5000')
  click('See your scenario')
  expect(screen.getByText('$80,000')).toBeTruthy()

  navigate('Plan the money')
  await screen.findByRole('heading', { name: 'Plan the money' })
  expect(screen.getByRole('spinbutton', { name: 'Savings' })).toHaveProperty('value', '30000')
  expect(screen.getByText('Fill in your figures to see a date and compare your balance with the target.')).toBeTruthy()
  enter('Monthly contribution', '1000')
  enter('Expected annual return (%)', '-100')
  expect(screen.getByText('Enter a percentage greater than −100% and no more than 100%.')).toBeTruthy()
  enter('Expected annual return (%)', '0')
  enter('Expected annual price rises (%)', '0')
  expect(screen.getByText('You could meet the target in 50 months.')).toBeTruthy()
  expect(screen.getByText('March 2030')).toBeTruthy()
  expect(screen.getByRole('img', { name: 'Balance against target' })).toBeTruthy()
  const table = screen.getByRole('table', { name: 'When you could go, by where the money sits' })
  const single = within(table).getByRole('row', { name: /Single return \(yours\)/ })
  expect(within(single).getByRole('cell', { name: 'Not applicable — no mix entered' })).toBeTruthy()
  expect(screen.queryByText(/Your mix, after a fall/)).toBeNull()
  expect(screen.queryByRole('img', { description: /Final balance after a fall:/ })).toBeNull()
  expect(screen.getByRole('img', {
    name: 'Balance against target',
    description: /Starting values: balance \$30,000, target \$80,000\. Funding month 50: balance \$80,000, target \$80,000\. Final values at month 63: balance \$93,000, target \$80,000\./,
  })).toBeTruthy()

  enter('Expected annual return (%)', '-10.5')
  enter('Monthly contribution', '0')
  expect(screen.getByText('Not reached within 50 years with these figures.')).toBeTruthy()
  expect(screen.getByRole('img', {
    name: 'Balance against target',
    description: /The target is not reached in this projection\./,
  })).toBeTruthy()
  enter('Savings', '80000')
  expect(screen.getByText('You could meet the target now.')).toBeTruthy()

  navigate('Tell us the dream')
  await screen.findByRole('heading', { name: 'What it could take' })
  expect(screen.getByRole('spinbutton', { name: 'Savings available to spend' })).toHaveProperty('value', '80000')
  expect(screen.getByText('100%')).toBeTruthy()
})

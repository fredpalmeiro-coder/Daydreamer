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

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
  vi.unstubAllGlobals()
})

async function openDream() {
  const router = createAppRouter(createMemoryHistory({ initialEntries: ['/dream'] }))
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { name: 'What would you do with your days?' })
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function enter(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function expectResult(label: string, value: string) {
  const tile = screen.getByText(label).parentElement
  if (!tile) throw new Error(`Missing result: ${label}`)
  expect(within(tile).getByText(value)).toBeTruthy()
  expect(within(tile).getByText('Your figures')).toBeTruthy()
}

test('a long break follows the six questions, keeps answers on Back, and uses edited figures', async () => {
  await openDream()
  expect(screen.getByText('Question 1 of 6')).toBeTruthy()
  click('Take a long break')
  expect(screen.getByRole('heading', { name: 'Where?' })).toBeTruthy()

  click('Somewhere else')
  enter('Place name', 'Lisbon')
  click('Continue')
  expect(screen.getByRole('alert').textContent).toBe('Enter what you think it could cost per month.')
  enter('What could it cost per month?', '3000')
  click('Continue')
  expect(screen.getByRole('heading', { name: 'Who is coming with you?' })).toBeTruthy()
  click('Back')
  expect(screen.getByRole('textbox', { name: 'Place name' })).toHaveProperty('value', 'Lisbon')
  expect(screen.getByRole('spinbutton', { name: 'What could it cost per month?' })).toHaveProperty('value', '3000')
  click('Continue')
  click('Me and a partner')
  expect(screen.getByRole('heading', { name: 'When would you like to go?' })).toBeTruthy()
  click('Within a year')
  expect(screen.getByText('You could take a long break in Lisbon, with your partner, within a year.')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'What is holding you back most?' })).toBeTruthy()
  click('Money')
  expect(screen.getByRole('heading', { name: 'Two numbers' })).toBeTruthy()
  expect(screen.getByText('Question 6 of 6')).toBeTruthy()
  enter('Savings available to spend', '10000')
  enter('Current monthly spending', '2500')
  click('See your scenario')
  expectResult('Funding needed', '$27,000')
  expectResult('Share funded', '37%')
  expectResult('Months funded', '3')
  expectResult('Monthly amount for your timing', '—')
  expect(screen.getByRole('spinbutton', { name: 'Months until you go' })).toHaveProperty('value', '')
  expect(screen.getByText('You could write down what one ordinary month costs you, line by line, this week.')).toBeTruthy()

  enter('Months until you go', '12')
  expectResult('Monthly amount for your timing', '$1,420')
  enter('What could it cost per month?', '3000.25')
  expectResult('Funding needed', '$27,002.25')
  enter('Savings available to spend', '30000')
  expectResult('Share funded', '100%')
  expectResult('Monthly amount for your timing', '$0')
  enter('Savings available to spend', '0')
  enter('Months until you go', '0')
  expectResult('Monthly amount for your timing', '—')
  expect(screen.getByText('Enter a future month to see a monthly amount.')).toBeTruthy()
})

test('a business adds a validated follow-up and reveals arithmetic case D', async () => {
  await openDream()
  click('Run my own business')
  expect(screen.getByText('Question 2 of 7')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'What would it take to open your business?' })).toBeTruthy()
  enter('Months before it pays you', '121')
  enter('Opening cost', '20000')
  click('Continue')
  expect(screen.getByRole('alert')).toBeTruthy()
  enter('Months before it pays you', '12')
  click('Continue')
  click('Stay where I am')
  click('Just me')
  click('no date yet')
  click('fear it will not work')
  enter('Savings available to spend', '30000')
  enter('Current monthly spending', '5000')
  click('See your scenario')
  expectResult('Funding needed', '$80,000')
  expectResult('Share funded', '38%')
  expectResult('Months funded', '2')
  expectResult('Monthly amount for your timing', '—')
  expect(screen.getByText('You could talk to one person who has made a similar change and ask what surprised them.')).toBeTruthy()
  enter('Opening cost', '15000')
  expectResult('Funding needed', '$75,000')
  click('Back')
  expect(screen.getByRole('spinbutton', { name: 'Current monthly spending' })).toHaveProperty('value', '5000')
})

test('the encouraging pause keeps the answer and then shows the next question', async () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })))
  await openDream()
  click('Take a long break')
  expect(screen.getByRole('status').textContent).toBe('That’s a place to start.')
  expect(screen.getByText('You could take a long break.')).toBeTruthy()
  await screen.findByRole('heading', { name: 'Where?' }, { timeout: 2_000 })
  click('Back')
  expect(screen.getByRole('button', { name: 'Take a long break' }).getAttribute('aria-pressed')).toBe('true')
})

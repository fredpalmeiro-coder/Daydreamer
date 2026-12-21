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
  render(<RouterProvider router={createAppRouter(createMemoryHistory({ initialEntries: [path] }))} />)
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const enter = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

test('offers a route back to the dream when no plan is available', async () => {
  open('/your-journey')
  await screen.findByRole('heading', { name: 'Your journey' })
  const main = screen.getByRole('main')
  expect(within(main).getByRole('link', { name: 'Tell us the dream' }).getAttribute('href')).toBe('/dream')
  expect(screen.queryByRole('button', { name: 'Download PDF' })).toBeNull()
})

test('shows the target and date from the plan and updates the PDF preview', async () => {
  vi.setSystemTime(new Date(2026, 0, 10))
  open('/dream')
  await screen.findByRole('heading', { name: 'What would you do with your days?' })
  click('Take a long break')
  click('Stay where I am')
  click('Just me')
  click('no date yet')
  click('Money')
  enter('Savings available to spend', '4000')
  enter('Current monthly spending', '1000')
  click('See your scenario')
  fireEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Plan the money' }))
  await screen.findByRole('heading', { name: 'Plan the money' })
  enter('Monthly contribution', '1000')
  enter('Expected annual price rises (%)', '0')
  click('No investment')
  fireEvent.click(screen.getByRole('link', { name: 'Start this journey' }))
  await screen.findByRole('heading', { name: 'Your journey' })

  expect(screen.getByText('$9,000')).toBeTruthy()
  expect(screen.getByText('9 months at $1,000 per month + $0 in one-off costs.')).toBeTruthy()
  expect(screen.getByText('In 5 months · June 2026')).toBeTruthy()
  const preview = screen.getByRole('region', { name: 'Preview' })
  const chartOption = screen.getByRole('checkbox', { name: 'Balance against target' })
  const methodOption = screen.getByRole('checkbox', { name: 'How we worked it out' })
  expect(within(preview).getByRole('img', { name: 'Balance against target' })).toBeTruthy()
  expect(within(preview).getByRole('heading', { name: 'How we worked it out' })).toBeTruthy()
  fireEvent.click(chartOption)
  fireEvent.click(methodOption)
  expect(within(preview).queryByRole('img', { name: 'Balance against target' })).toBeNull()
  expect(within(preview).queryByRole('heading', { name: 'How we worked it out' })).toBeNull()
  expect(screen.getByText('$9,000')).toBeTruthy()
  fireEvent.click(chartOption)
  expect(within(preview).getByRole('img', { name: 'Balance against target' })).toBeTruthy()
})

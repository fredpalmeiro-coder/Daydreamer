import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createAppRouter } from './router'

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  delete document.documentElement.dataset.theme
})

function renderApp(path = '/') {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }))
  render(<RouterProvider router={router} />)
}

test('navigates between all three placeholders within the same shell', async () => {
  renderApp()
  await screen.findByRole('heading', { name: 'Make room for a different life.' })
  const navigation = screen.getByRole('navigation', { name: 'Main navigation' })
  const footer = screen.getByRole('contentinfo')
  expect(within(navigation).getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page')

  fireEvent.click(within(navigation).getByRole('link', { name: 'Tell us the dream' }))
  await screen.findByRole('heading', { name: 'Tell us the dream.' })

  fireEvent.click(within(navigation).getByRole('link', { name: 'Plan the money' }))
  await screen.findByRole('heading', { name: 'Plan the money' })
  expect(screen.getByText('These are scenarios, not predictions or advice. Returns are before tax and fees.')).toBeTruthy()
  expect(within(navigation).getByRole('link', { name: 'Plan the money' }).getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('contentinfo')).toBe(footer)
})

test('can open the money placeholder directly and override the system theme', async () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
  renderApp('/my-money-plan')
  await screen.findByRole('heading', { name: 'Plan the money' })

  const toggle = screen.getByRole('button', { name: 'Toggle light and dark mode' })
  expect(document.documentElement.dataset.theme).toBeUndefined()
  fireEvent.click(toggle)
  expect(document.documentElement.dataset.theme).toBe('light')
  fireEvent.click(toggle)
  expect(document.documentElement.dataset.theme).toBe('dark')
})

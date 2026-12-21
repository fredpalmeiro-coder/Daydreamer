export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement
    const isDark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches

    root.dataset.theme = isDark ? 'light' : 'dark'
  }

  return (
    <button type="button" className="theme-toggle" aria-label="Toggle light and dark mode" onClick={toggleTheme}>
      <svg aria-hidden="true" className="theme-moon" viewBox="0 0 24 24" fill="none">
        <path d="M20.6 14A8.8 8.8 0 0 1 10 3.3a8.8 8.8 0 1 0 10.6 10.6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <svg aria-hidden="true" className="theme-sun" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </button>
  )
}

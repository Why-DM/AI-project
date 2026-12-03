
export const THEME_STORAGE_KEY = 'why-dm-theme'

export const THEMES = [
  'vintage',
  'modern',
  'premium',
  'industrial',
  'fantasy',
] as const

export type Theme = (typeof THEMES)[number]

export function getSavedTheme(): Theme {
  if (typeof window === 'undefined') return 'vintage'

  const saved = localStorage.getItem(THEME_STORAGE_KEY)

  return THEMES.includes(saved as Theme)
    ? (saved as Theme)
    : 'vintage'
}

export function saveTheme(theme: Theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme)

  window.dispatchEvent(
    new CustomEvent('why-dm-theme-change', {
      detail: theme,
    })
  )
}

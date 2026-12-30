export type Theme = 'light' | 'dark'

const KEY = 'daruma-theme'

export function getTheme(): Theme {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* storage unavailable */
  }
}

export function initTheme(): Theme {
  const theme = getTheme()
  document.documentElement.dataset.theme = theme
  return theme
}

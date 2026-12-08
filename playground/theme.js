import { useEffect, useState, useSyncExternalStore } from 'react'

/*
 * The site's colour theme, kept in localStorage so it is remembered between
 * visits; the inline script in index.html reads the same key to paint the right
 * background before React loads.
 */
const STORAGE_KEY = 'tostack-site-theme'
const THEMES = ['light', 'dark', 'system']
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return THEMES.includes(stored) ? stored : 'light'
  } catch {
    return 'light' // storage blocked (e.g. some private modes)
  }
}

/** Whether the OS prefers dark, kept up to date. */
export function useSystemDark() {
  return useSyncExternalStore(
    (callback) => {
      const media = window.matchMedia(DARK_QUERY)
      media.addEventListener('change', callback)
      return () => media.removeEventListener('change', callback)
    },
    () => window.matchMedia(DARK_QUERY).matches,
  )
}

/**
 * [theme, setTheme, dark]: 'light' | 'dark' | 'system', remembered across pages
 * and visits and kept in step between open tabs; `dark` resolves 'system'.
 */
export function useSiteTheme() {
  const [theme, setTheme] = useState(readTheme)
  const systemDark = useSystemDark()

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // not remembered, but the page still switches
    }
  }, [theme])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) setTheme(readTheme())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const dark = theme === 'dark' || (theme === 'system' && systemDark)

  // Keep the early background from index.html in step, so overscroll never shows the other theme.
  useEffect(() => {
    const root = document.documentElement.style
    root.background = dark ? '#0a0a0a' : ''
    root.colorScheme = dark ? 'dark' : ''
  }, [dark])

  return [theme, setTheme, dark]
}

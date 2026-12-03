import { useSyncExternalStore } from 'react'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function subscribeToColorScheme(callback) {
  const media = window.matchMedia(DARK_QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

/** Resolves theme="system" to 'light' or 'dark', following the OS setting live. */
export function useResolvedTheme(theme) {
  const prefersDark = useSyncExternalStore(
    subscribeToColorScheme,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  )
  if (theme !== 'system') return theme
  return prefersDark ? 'dark' : 'light'
}

function subscribeToVisibility(callback) {
  document.addEventListener('visibilitychange', callback)
  return () => document.removeEventListener('visibilitychange', callback)
}

/** True while the browser tab is hidden, so toast timers can pause. */
export function useDocumentHidden() {
  return useSyncExternalStore(
    subscribeToVisibility,
    () => document.hidden,
    () => false,
  )
}

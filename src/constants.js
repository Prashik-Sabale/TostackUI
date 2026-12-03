export const TOAST_TYPES = Object.freeze(['default', 'success', 'error', 'warning', 'info', 'loading'])

export const TOAST_POSITIONS = Object.freeze([
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
])

/** <Toaster> defaults. */
export const DEFAULTS = Object.freeze({
  position: 'bottom-right',
  theme: 'light',
  duration: 4000,
  visibleToasts: 3,
  gap: 14,
  offset: 32,
  mobileOffset: 16,
  hotkey: ['altKey', 'KeyT'],
})

/** Distance to drag (px) before a release dismisses the toast. */
export const SWIPE_THRESHOLD = 45

/** A fast flick (px per ms) dismisses the toast even below the threshold. */
export const SWIPE_VELOCITY = 0.11

/** How long the exit animation runs before the toast is removed (ms). Slightly longer than the CSS exit transitions. */
export const EXIT_DURATION = 240

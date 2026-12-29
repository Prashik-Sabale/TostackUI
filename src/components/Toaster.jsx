import { useEffect, useRef, useState } from 'react'
import { DEFAULTS, TOAST_POSITIONS } from '../constants.js'
import { playSound } from '../core/sound.js'
import { useDocumentHidden, useResolvedTheme } from '../react/use-environment.js'
import { useToasts } from '../react/use-toasts.js'
import { ToastList } from './ToastList.jsx'

const validPosition = (position) => (TOAST_POSITIONS.includes(position) ? position : DEFAULTS.position)

/** ['altKey', 'KeyT'] -> 'alt+T' */
const hotkeyLabel = (hotkey) => hotkey.map((key) => key.replace('Key', '')).join('+')

/**
 * The notification container. Mount once, near the root of the app:
 *
 *   <Toaster position="top-center" theme="system" richColors closeButton />
 *
 * A toast can set its own `position`; each position used gets its own stack.
 *
 * `sound` (off by default) plays a tone when a toast appears: true, a URL, or
 * { src, volume }. A toast can override it with its own `sound`, or `sound: false`.
 */
export function Toaster({
  position = DEFAULTS.position,
  theme = DEFAULTS.theme,
  richColors = false,
  expand = false,
  closeButton = false,
  timestamp = false,
  visibleToasts = DEFAULTS.visibleToasts,
  duration = DEFAULTS.duration,
  gap = DEFAULTS.gap,
  offset = DEFAULTS.offset,
  mobileOffset = DEFAULTS.mobileOffset,
  hotkey = DEFAULTS.hotkey,
  icons,
  glass,
  sound = false,
  toastOptions = {},
  containerAriaLabel = 'Notifications',
  className,
  style,
}) {
  const toasts = useToasts()
  const resolvedTheme = useResolvedTheme(theme)
  const documentHidden = useDocumentHidden()
  const [hotkeyActive, setHotkeyActive] = useState(false)
  const sectionRef = useRef(null)
  const firstListRef = useRef(null)

  // Hotkey (default Alt+T) expands the toasts and moves focus to them; Escape leaves.
  const hotkeyKey = hotkey.join('+')
  useEffect(() => {
    const keys = hotkeyKey ? hotkeyKey.split('+') : []
    function handleKeyDown(event) {
      if (keys.length > 0 && keys.every((key) => event[key] || event.code === key)) {
        setHotkeyActive(true)
        firstListRef.current?.focus()
      } else if (event.code === 'Escape' && sectionRef.current?.contains(document.activeElement)) {
        setHotkeyActive(false)
        document.activeElement.blur()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [hotkeyKey])

  // Sound: once per toast, when it appears. A loading toast sounds when it settles
  // (e.g. loading -> success), not when the spinner shows. At most one sound per update.
  const soundedRef = useRef(new Set())
  const defaultSound = toastOptions.sound ?? sound
  useEffect(() => {
    const sounded = soundedRef.current
    const present = new Set(toasts.map((toast) => toast.id))
    for (const id of sounded) if (!present.has(id)) sounded.delete(id)

    let toPlay = null
    for (const toast of toasts) {
      if (toast.dismissed) {
        sounded.delete(toast.id)
        continue
      }
      if (toast.type === 'loading' || sounded.has(toast.id)) continue
      sounded.add(toast.id)
      // `||`, not `??=`: a toast with sound: false must not silence the next one.
      toPlay ||= toast.sound ?? defaultSound
    }
    if (toPlay) playSound(toPlay)
  }, [toasts, defaultSound])

  const defaultPosition = validPosition(position)
  const groups = new Map([[defaultPosition, []]])
  for (const toast of toasts) {
    const toastPosition = toast.position ? validPosition(toast.position) : defaultPosition
    if (!groups.has(toastPosition)) groups.set(toastPosition, [])
    groups.get(toastPosition).push(toast)
  }

  const settings = {
    richColors,
    expand,
    closeButton,
    timestamp,
    visibleToasts,
    duration,
    gap,
    offset,
    mobileOffset,
    icons,
    glass,
    toastOptions,
    className,
    style,
  }

  return (
    <section
      ref={sectionRef}
      data-tostack=""
      data-theme={resolvedTheme}
      aria-label={hotkeyKey ? `${containerAriaLabel} ${hotkeyLabel(hotkey)}` : containerAriaLabel}
      aria-live="polite"
      aria-relevant="additions text"
      aria-atomic="false"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHotkeyActive(false)
      }}
    >
      {[...groups].map(([groupPosition, groupToasts], i) => (
        <ToastList
          key={groupPosition}
          listRef={i === 0 ? firstListRef : undefined}
          position={groupPosition}
          toasts={groupToasts}
          settings={settings}
          forceExpanded={hotkeyActive}
          documentHidden={documentHidden}
        />
      ))}
    </section>
  )
}

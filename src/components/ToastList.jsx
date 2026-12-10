import { useCallback, useState } from 'react'
import { toastStore } from '../core/toast-store.js'
import { Toast } from './Toast.jsx'

const toCssLength = (value) => (typeof value === 'number' ? `${value}px` : value)

/**
 * The stack of toasts at one screen position.
 *
 * Collapsed, toasts pile up behind the newest one, each a little smaller and
 * higher. On hover (or with expand / the hotkey) they spread out into a full
 * list. That needs every toast's height, so toasts report it here and this
 * component works out each toast's offset ("lift") from the edge.
 */
export function ToastList({ position, toasts, settings, forceExpanded, documentHidden, listRef }) {
  const [heights, setHeights] = useState({})
  const [hovered, setHovered] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [yPosition, xPosition] = position.split('-')

  const newestFirst = [...toasts].reverse()
  const active = newestFirst.filter((toast) => !toast.dismissed)

  // When the last toast leaves, forget the hover: the next toast starts collapsed.
  const [activeCount, setActiveCount] = useState(active.length)
  if (activeCount !== active.length) {
    setActiveCount(active.length)
    if (active.length === 0) {
      setHovered(false)
      setInteracting(false)
    }
  }

  const expanded = settings.expand || hovered || forceExpanded
  const paused = hovered || interacting || forceExpanded || documentHidden

  const layout = new Map()
  let heightBefore = 0
  active.forEach((toast, index) => {
    layout.set(toast.id, { index, lift: heightBefore + index * settings.gap })
    heightBefore += heights[toast.id] ?? 0
  })

  // Stacking order goes by age over every toast, leaving ones included, so a newer
  // toast is always drawn above an older one. Numbering only the live toasts let a
  // leaving toast tie with the front one and, being later in the DOM, paint over it:
  // a blank card covering the front toast while the one behind it animated out.
  const zIndexOf = new Map(newestFirst.map((toast, position) => [toast.id, newestFirst.length - position]))

  const shown = active.slice(0, settings.visibleToasts)
  const frontHeight = heights[active[0]?.id] ?? 0
  const expandedHeight =
    shown.reduce((sum, toast) => sum + (heights[toast.id] ?? 0), 0) + settings.gap * Math.max(shown.length - 1, 0)

  const handleHeight = useCallback((id, height) => {
    setHeights((current) => (current[id] === height ? current : { ...current, [id]: height }))
  }, [])

  const handleRemove = useCallback((id) => {
    setHeights((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
    toastStore.remove(id)
  }, [])

  return (
    <ol
      ref={listRef}
      tabIndex={-1}
      data-tostack-list=""
      data-y-position={yPosition}
      data-x-position={xPosition}
      data-expanded={String(expanded)}
      className={settings.className}
      style={{
        '--offset': toCssLength(settings.offset),
        '--mobile-offset': toCssLength(settings.mobileOffset),
        '--gap': `${settings.gap}px`,
        '--front-height': `${frontHeight}px`,
        '--list-height': `${expanded ? expandedHeight : frontHeight}px`,
        ...settings.style,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={() => setHovered(true)}
      onMouseLeave={() => {
        if (!interacting) setHovered(false)
      }}
      onPointerDown={() => setInteracting(true)}
      onPointerUp={() => setInteracting(false)}
      onPointerCancel={() => setInteracting(false)}
    >
      {newestFirst.map((toast) => {
        const place = layout.get(toast.id)
        return (
          <Toast
            key={toast.id}
            toast={toast}
            settings={settings}
            index={place?.index}
            lift={place?.lift}
            zIndex={zIndexOf.get(toast.id)}
            height={heights[toast.id]}
            paused={paused}
            position={position}
            onHeight={handleHeight}
            onRemove={handleRemove}
          />
        )
      })}
    </ol>
  )
}

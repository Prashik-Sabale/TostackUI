import { isValidElement, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { EXIT_DURATION, SWIPE_THRESHOLD, SWIPE_VELOCITY } from '../constants.js'
import { toastStore } from '../core/toast-store.js'
import { cn } from '../utils/cn.js'
import { getGlassStyle } from '../variants/glass.js'
import { getTypeIcon } from '../variants/index.js'
import { CloseIcon } from './icons.jsx'
import { Timestamp } from './Timestamp.jsx'

const TOAST_CLASS =
  'tn:flex tn:w-full tn:items-center tn:gap-1.5 tn:rounded-toast tn:border tn:border-toast-border tn:bg-toast tn:p-4 tn:text-[13px] tn:text-toast-fg tn:shadow-toast'
const BUTTON_CLASS =
  'tn:h-6 tn:shrink-0 tn:cursor-pointer tn:rounded tn:border-0 tn:px-2 tn:text-xs tn:font-medium tn:outline-offset-2'
const CLOSE_BUTTON_CLASS =
  'tn:absolute tn:top-0 tn:right-0 tn:flex tn:size-5 tn:translate-x-[35%] tn:-translate-y-[35%] tn:cursor-pointer tn:items-center tn:justify-center tn:rounded-full tn:border tn:border-toast-border tn:bg-toast tn:p-0 tn:text-toast-fg tn:hover:bg-toast-border'

/** Dragging against the allowed direction moves the toast only a little. */
const resist = (delta) => Math.sign(delta) * Math.sqrt(Math.abs(delta)) * 1.5

/**
 * One notification. Layout (index, lift, z-index) comes from ToastList; this
 * component owns its timer, swipe gesture and enter/exit state. The motion
 * itself is CSS (styles/toaster.css), driven by data attributes and variables.
 */
export function Toast({ toast, settings, index, lift, zIndex, height, paused, position, onHeight, onRemove }) {
  const ref = useRef(null)
  const dragRef = useRef(null)
  const [mounted, setMounted] = useState(false)
  const [swipe, setSwipe] = useState({ x: 0, y: 0, active: false })
  const [swipeOut, setSwipeOut] = useState(null)

  const removed = Boolean(toast.dismissed)
  const { toastOptions } = settings
  const classNames = toastOptions.classNames ?? {}
  const duration = toast.duration ?? toastOptions.duration ?? settings.duration
  const dismissible = toast.dismissible ?? true
  const closeButton = toast.closeButton ?? toastOptions.closeButton ?? settings.closeButton
  const timestamp = toast.timestamp ?? toastOptions.timestamp ?? settings.timestamp
  const richColors = toast.richColors ?? settings.richColors
  const isCustom = toast.jsx !== undefined
  // A custom toast is glass only when it asks for it itself, so the Toaster-wide setting
  // never puts a card behind JSX that already has its own look.
  const glass = isCustom ? toast.glass : (toast.glass ?? toastOptions.glass ?? settings.glass)
  const progress = Number.isFinite(toast.progress) ? Math.min(Math.max(toast.progress, 0), 100) : null

  // A leaving toast keeps its last place in the stack while it animates out.
  // zIndex is not frozen: ToastList gives every toast, leaving or not, its stacking order.
  const [frozen, setFrozen] = useState({ index, lift })
  const live = !removed && index !== undefined
  if (live && (frozen.index !== index || frozen.lift !== lift)) {
    setFrozen({ index, lift })
  }
  const place = live ? { index, lift } : frozen
  const front = place.index === 0
  const visible = place.index < settings.visibleToasts

  // Enter: render once off-screen, then flip data-mounted so CSS transitions in.
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setMounted(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  // Measure the natural height (stacked toasts are squeezed to the front toast's height).
  // Re-measure whenever the content changes size: text rewrapping on resize/rotation,
  // or custom JSX that grows later (an image loading, say). The <li> itself has a fixed
  // height from the stack, so its children are observed instead.
  useLayoutEffect(() => {
    const node = ref.current
    if (!node || removed) return
    const measure = () => {
      const previous = node.style.height
      node.style.height = 'auto'
      const naturalHeight = node.offsetHeight
      node.style.height = previous
      onHeight(toast.id, naturalHeight)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const observer = new ResizeObserver(measure)
    for (const child of node.children) observer.observe(child)
    return () => observer.disconnect()
  }, [toast.id, toast.version, removed, onHeight])

  // Auto-close timer: pauses while paused and resumes with the remaining time.
  // Updating the toast (e.g. loading -> success) restarts it.
  const remainingRef = useRef(duration)
  useEffect(() => {
    remainingRef.current = duration
  }, [toast.version, duration])

  useEffect(() => {
    if (removed || paused || toast.type === 'loading' || !Number.isFinite(duration)) return
    const startedAt = Date.now()
    const timer = setTimeout(() => toastStore.dismiss(toast.id, 'auto'), Math.max(remainingRef.current, 0))
    return () => {
      clearTimeout(timer)
      remainingRef.current -= Date.now() - startedAt
    }
  }, [removed, paused, toast.type, toast.id, toast.version, duration])

  // Exit: let the CSS animation play, then remove the toast for good.
  useEffect(() => {
    if (!removed) return
    const timer = setTimeout(() => onRemove(toast.id), EXIT_DURATION)
    return () => clearTimeout(timer)
  }, [removed, toast.id, onRemove])

  // Swipe: outward from the screen edge the toast sits on.
  const [yPosition, xPosition] = position.split('-')
  const allowedSign = {
    y: yPosition === 'bottom' ? 1 : -1,
    x: xPosition === 'right' ? 1 : xPosition === 'left' ? -1 : 0,
  }

  function handlePointerDown(event) {
    if (!dismissible || removed || event.button !== 0) return
    if (event.target.closest('button, a, input, select, textarea')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY, time: Date.now(), axis: null, offset: 0 }
  }

  function handlePointerMove(event) {
    const drag = dragRef.current
    if (!drag) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.axis) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    }
    const delta = drag.axis === 'x' ? dx : dy
    const sign = allowedSign[drag.axis]
    drag.offset = sign !== 0 && Math.sign(delta) === sign ? delta : resist(delta)
    setSwipe({ x: drag.axis === 'x' ? drag.offset : 0, y: drag.axis === 'y' ? drag.offset : 0, active: true })
  }

  function handlePointerUp() {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag) return
    if (drag.axis) {
      const sign = allowedSign[drag.axis]
      const distance = drag.offset * sign
      const velocity = Math.abs(drag.offset) / Math.max(Date.now() - drag.time, 1)
      if (sign !== 0 && distance > 0 && (distance >= SWIPE_THRESHOLD || velocity > SWIPE_VELOCITY)) {
        setSwipeOut({ axis: drag.axis, sign })
        setSwipe((current) => ({ ...current, active: false }))
        toastStore.dismiss(toast.id)
        return
      }
    }
    setSwipe({ x: 0, y: 0, active: false })
  }

  function renderButton(config, kind) {
    if (!config) return null
    if (isValidElement(config)) return config
    const isAction = kind === 'action'
    return (
      <button
        type="button"
        data-button={kind}
        style={isAction ? toast.actionButtonStyle : toast.cancelButtonStyle}
        className={cn(
          BUTTON_CLASS,
          isAction ? 'tn:bg-toast-fg tn:text-toast-solid' : 'tn:bg-toast-fg/10 tn:text-toast-fg',
          isAction ? classNames.actionButton : classNames.cancelButton,
        )}
        onClick={(event) => {
          config.onClick?.(event)
          if (!event.defaultPrevented) toastStore.dismiss(toast.id)
        }}
      >
        {config.label}
      </button>
    )
  }


  const settingsIcon = settings.icons?.[toast.type]
  const icon =
    toast.icon !== undefined ? toast.icon : settingsIcon !== undefined ? settingsIcon : getTypeIcon(toast.type)

  const title = toast.title != null && (
    <div data-title="" className={cn('tn:font-medium tn:leading-normal', classNames.title)}>
      {toast.title}
    </div>
  )

  const swipeOffset = (axis) =>
    swipeOut?.axis === axis ? `${swipeOut.sign * 110}%` : `${axis === 'x' ? swipe.x : swipe.y}px`

  return (
    <li
      ref={ref}
      data-tostack-toast=""
      data-type={toast.type}
      data-styled={String(!isCustom)}
      data-rich-colors={String(Boolean(richColors))}
      data-glass={String(Boolean(glass))}
      data-mounted={String(mounted)}
      data-removed={String(removed)}
      data-front={String(front)}
      data-index={place.index}
      data-visible={String(visible)}
      data-swiping={String(swipe.active)}
      data-swiped-out={String(Boolean(swipeOut))}
      className={
        isCustom ? toast.className : cn(TOAST_CLASS, toastOptions.className, classNames.toast, toast.className)
      }
      style={{
        ...getGlassStyle(glass),
        ...toastOptions.style,
        ...toast.style,
        '--index': place.index,
        '--lift': `${place.lift}px`,
        '--z': zIndex,
        '--initial-height': `${height ?? 0}px`,
        '--swipe-x': swipeOffset('x'),
        '--swipe-y': swipeOffset('y'),
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {closeButton && dismissible && !isCustom && (
        <button
          type="button"
          aria-label="Close toast"
          data-close-button=""
          className={cn(CLOSE_BUTTON_CLASS, classNames.closeButton)}
          onClick={() => toastStore.dismiss(toast.id)}
        >
          {settings.icons?.close ?? <CloseIcon />}
        </button>
      )}

      {isCustom ? (
        toast.jsx
      ) : (
        <>
          {icon && (
            <div data-icon="" className={cn('tn:flex tn:size-4 tn:shrink-0 tn:items-center tn:justify-center', classNames.icon)}>
              {icon}
            </div>
          )}
          <div data-content="" className={cn('tn:flex tn:min-w-0 tn:flex-col tn:gap-0.5', timestamp && 'tn:grow')}>
            {timestamp ? (
              <div className="tn:flex tn:items-baseline tn:gap-2">
                {title}
                <Timestamp createdAt={toast.createdAt} className={classNames.timestamp} />
              </div>
            ) : (
              title
            )}
            {toast.description != null && (
              <div data-description="" className={cn('tn:leading-normal tn:text-toast-muted', classNames.description)}>
                {toast.description}
              </div>
            )}
          </div>
          {(toast.cancel || toast.action) && (
            <div className="tn:ml-auto tn:flex tn:shrink-0 tn:gap-1.5 tn:pl-2">
              {renderButton(toast.cancel, 'cancel')}
              {renderButton(toast.action, 'action')}
            </div>
          )}
          {progress !== null && (
            // Sits in the bottom padding, so it never changes the toast's height.
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              aria-label={typeof toast.title === 'string' ? toast.title : 'Progress'}
              data-progress=""
              className={cn(
                'tn:absolute tn:right-4 tn:bottom-[7px] tn:left-4 tn:h-[3px] tn:overflow-hidden tn:rounded-full tn:bg-toast-fg/10',
                classNames.progress,
              )}
            >
              <div
                className="tn:h-full tn:rounded-full tn:bg-toast-fg tn:transition-[width] tn:duration-300 tn:ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </>
      )}
    </li>
  )
}

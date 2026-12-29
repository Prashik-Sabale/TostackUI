import type { CSSProperties, MouseEvent, ReactElement, ReactNode } from 'react'

export type ToastType = 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading'

export type ToastPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'

export type ToastId = string | number

export type Theme = 'light' | 'dark' | 'system'

/** `true` for the built-in tone, a URL, or `{ src, volume }`. `false` for silence. */
export type ToastSound = boolean | string | { src?: string; volume?: number }

export interface GlassOptions {
  /** Background blur in px. Default 20. */
  blur?: number
  /** 0–1: how strongly the tint colours the glass. Default 0.32 (light) / 0.4 (dark). */
  opacity?: number
  /** Any CSS colour for the glass. */
  tint?: string
  /** Colour boost of what shows through; 1 = none. Default 1.6. */
  saturation?: number
  /** Dims (< 1) or lifts (> 1) what shows through. Default 0.92. */
  brightness?: number
  /** Corner radius in px. Default 20. */
  radius?: number
}

export interface ToastButton {
  label: ReactNode
  /** Call `event.preventDefault()` to keep the toast open. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

export interface ToastOptions {
  /** Reuse an id to update an existing toast. */
  id?: ToastId
  description?: ReactNode
  /** ms before closing; `Infinity` keeps it open. */
  duration?: number
  /** Custom icon; `null` hides it. */
  icon?: ReactNode
  action?: ToastButton | ReactElement
  cancel?: ToastButton | ReactElement
  actionButtonStyle?: CSSProperties
  cancelButtonStyle?: CSSProperties
  closeButton?: boolean
  /** Show how long ago the toast appeared: "just now", "1m ago", … Not added to `toast.custom()` toasts. */
  timestamp?: boolean
  richColors?: boolean
  /** Liquid glass. A `toast.custom()` toast is glass only when this is set on it. */
  glass?: boolean | GlassOptions
  /** Allow closing by swipe and the close button. Default true. */
  dismissible?: boolean
  position?: ToastPosition
  sound?: ToastSound
  /**
   * 0–100: shows a progress bar along the bottom of the toast. Call again with
   * the same id to update it; an update without `progress` removes the bar.
   */
  progress?: number
  className?: string
  style?: CSSProperties
  /** Called when closed by the user or `toast.dismiss`. */
  onDismiss?: (toast: ToastT) => void
  /** Called when the timer closes it. */
  onAutoClose?: (toast: ToastT) => void
}

/** A toast as stored, returned by `useToasts()`. */
export interface ToastT extends ToastOptions {
  id: ToastId
  type: ToastType | 'custom'
  title?: ReactNode
  /** Content of a `toast.custom()` toast. */
  jsx?: ReactNode
  /** Increases on every update of the toast. */
  version: number
  /** When it appeared or last changed type (ms since epoch). */
  createdAt: number
  /** `false` while shown; how it was closed once it starts leaving. */
  dismissed: false | 'auto' | 'manual'
}

export interface PromiseMessages<T> {
  loading?: ReactNode
  /** A value, or a function of the result. Return null/undefined to just close the toast. */
  success?: ReactNode | ((data: T) => ReactNode)
  /** A value, or a function of the error. Return null/undefined to just close the toast. */
  error?: ReactNode | ((error: unknown) => ReactNode)
}

type ToastFunction = (title: ReactNode, options?: ToastOptions) => ToastId

export interface ToastApi extends ToastFunction {
  success: ToastFunction
  error: ToastFunction
  warning: ToastFunction
  info: ToastFunction
  loading: ToastFunction
  /** Renders your own JSX inside the toast stack, without the default styling. */
  custom: (content: ReactNode | ((id: ToastId) => ReactNode), options?: ToastOptions) => ToastId
  /** Loading toast that turns into success or error when the promise settles. */
  promise: <T>(
    promise: Promise<T> | (() => Promise<T>),
    messages?: PromiseMessages<T>,
    options?: ToastOptions,
  ) => ToastId
  /** Closes one toast, or all toasts when called without an id. */
  dismiss: (id?: ToastId) => void
}

export declare const toast: ToastApi

export interface ToastClassNames {
  toast?: string
  title?: string
  description?: string
  icon?: string
  actionButton?: string
  cancelButton?: string
  closeButton?: string
  timestamp?: string
  progress?: string
}

export interface ToasterProps {
  /** Default 'bottom-right'. */
  position?: ToastPosition
  /** Default 'light'. */
  theme?: Theme
  richColors?: boolean
  /** Always show toasts expanded instead of stacked. */
  expand?: boolean
  closeButton?: boolean
  /** Show how long ago each toast appeared: "just now", "1m ago", … Default false. */
  timestamp?: boolean
  /** How many toasts are visible at once. Default 3. */
  visibleToasts?: number
  /** Default duration in ms. Default 4000. */
  duration?: number
  /** Space between expanded toasts in px. Default 14. */
  gap?: number
  /** Distance from the screen edge: number = px, or any CSS length. Default 32. */
  offset?: number | string
  /** Distance from the edge on screens up to 600px wide. Default 16. */
  mobileOffset?: number | string
  /** Keys that focus and expand the toasts. Default ['altKey', 'KeyT']; [] turns it off. */
  hotkey?: string[]
  /** Replace the icon of a toast type, or of the close button (`close`). */
  icons?: Partial<Record<'success' | 'error' | 'warning' | 'info' | 'loading' | 'close', ReactNode>>
  glass?: boolean | GlassOptions
  /** Play a sound when a toast appears. Default false. */
  sound?: ToastSound
  /** Defaults for every toast. */
  toastOptions?: {
    className?: string
    style?: CSSProperties
    duration?: number
    closeButton?: boolean
    timestamp?: boolean
    glass?: boolean | GlassOptions
    sound?: ToastSound
    classNames?: ToastClassNames
  }
  /** Accessible name of the notification region. Default 'Notifications'. */
  containerAriaLabel?: string
  /** Class on each toast list (one per position). */
  className?: string
  /** Inline styles on each toast list. */
  style?: CSSProperties
}

export declare function Toaster(props: ToasterProps): ReactElement

/** Subscribes a component to the current list of toasts. */
export declare function useToasts(): readonly ToastT[]

export declare const TOAST_POSITIONS: readonly ToastPosition[]
export declare const TOAST_TYPES: readonly ToastType[]

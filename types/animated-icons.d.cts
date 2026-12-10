import type { ReactNode } from 'react'

/**
 * Animated Lucide icons for every toast type and the close button.
 * Needs the optional peer dependency `@animateicons/react`.
 *
 * @example
 * import { animatedIcons } from 'tostackui/animated-icons'
 * <Toaster icons={animatedIcons} />
 */
export declare const animatedIcons: {
  success: ReactNode
  error: ReactNode
  warning: ReactNode
  info: ReactNode
  loading: ReactNode
  close: ReactNode
}

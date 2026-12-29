import { useEffect, useState } from 'react'
import { cn } from '../utils/cn.js'
import { formatAge, MINUTE } from '../utils/relative-time.js'

/**
 * How long ago the toast appeared, kept up to date while it is on screen.
 * Hidden from screen readers: the toaster is a live region, so every tick
 * would be announced.
 */
export function Timestamp({ createdAt, className }) {
  const [now, setNow] = useState(() => Date.now())

  // Wakes up as each full minute of age passes, the only moments the text can change.
  useEffect(() => {
    let timer
    const schedule = () => {
      const age = Math.max(Date.now() - createdAt, 0)
      timer = setTimeout(() => {
        setNow(Date.now())
        schedule()
      }, MINUTE - (age % MINUTE))
    }
    schedule()
    return () => clearTimeout(timer)
  }, [createdAt])

  return (
    <span
      aria-hidden="true"
      data-timestamp=""
      className={cn('tn:ml-auto tn:shrink-0 tn:text-[11px] tn:whitespace-nowrap tn:text-toast-muted', className)}
    >
      {formatAge(now - createdAt)}
    </span>
  )
}

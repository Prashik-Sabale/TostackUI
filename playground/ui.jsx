import { useEffect, useState } from 'react'

/* Small building blocks for the playground page. */

const cx = (...classes) => classes.filter(Boolean).join(' ')

/** Primary (blue) or secondary (white, bordered) button, optionally a link. */
export function Button({ variant = 'secondary', size = 'md', href, className, children, ...props }) {
  const classes = cx(
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500',
    size === 'md' ? 'h-10 px-4 text-sm' : 'h-8 px-3 text-[13px]',
    variant === 'primary'
      ? 'bg-blue-600 text-white shadow-[0_1px_2px_rgb(0_0_0/0.12),inset_0_1px_0_rgb(255_255_255/0.18)] hover:bg-blue-500'
      : 'border border-neutral-200 bg-white text-neutral-900 shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800',
    className,
  )
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}

/** A row of mutually exclusive options in one pill. */
export function Segmented({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex self-start rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800/70">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cx(
              'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-all',
              active
                ? 'bg-white text-neutral-900 shadow-[0_1px_3px_rgb(0_0_0/0.1)] dark:bg-neutral-950 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
            )}
          >
            {option.icon}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

/** An on/off switch with a label. */
export function Switch({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-1.5">
      <span className="flex flex-col">
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="text-xs text-neutral-500 dark:text-neutral-400">{hint}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-10 rounded-full bg-neutral-200 transition-colors peer-checked:bg-blue-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-500 dark:bg-neutral-700" />
        <span className="pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  )
}

export function Slider({ label, value, min, max, step, unit = '', onChange }) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <label className="flex flex-col gap-2">
      <span className="flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-neutral-500 tabular-nums dark:text-neutral-400">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range"
        style={{ '--fill': `${fill}%` }}
      />
    </label>
  )
}

/** Copies text, then shows a check for a moment. */
export function CopyButton({ text, className }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <button
      type="button"
      aria-label={copied ? 'Copied' : 'Copy to clipboard'}
      onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true))}
      className={cx(
        'inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-white/10 dark:hover:text-white',
        className,
      )}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  )
}

/* ---- Code with light syntax colouring ---- */

const TOKEN =
  /(\/\/.*$)|('(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b(?:import|from|export|function|return|const)\b)|(<\/?[A-Z][\w.]*|(?<!=)\/?>)|(\b[a-z][\w]*(?==))|(\b\d+(?:\.\d+)?\b|\btrue\b|\bfalse\b)|(\b(?:toast)\b(?:\.\w+)?)/gm

const TOKEN_CLASSES = [
  'text-neutral-400 dark:text-neutral-500', // comment
  'text-emerald-600 dark:text-emerald-400', // string
  'text-pink-600 dark:text-pink-400', // keyword
  'text-blue-600 dark:text-sky-400', // jsx tag
  'text-violet-600 dark:text-violet-400', // prop name
  'text-amber-600 dark:text-amber-400', // number / boolean
  'text-blue-600 dark:text-sky-400', // toast call
]

function highlight(code) {
  const parts = []
  let last = 0
  for (const match of code.matchAll(TOKEN)) {
    if (match.index > last) parts.push(code.slice(last, match.index))
    const group = match.slice(1).findIndex((value) => value !== undefined)
    parts.push(
      <span key={match.index} className={TOKEN_CLASSES[group]}>
        {match[0]}
      </span>,
    )
    last = match.index + match[0].length
  }
  parts.push(code.slice(last))
  return parts
}

export function Code({ code, className }) {
  return (
    <pre className={cx('overflow-x-auto font-mono text-[13px] leading-6 text-neutral-800 dark:text-neutral-200', className)}>
      <code>{highlight(code)}</code>
    </pre>
  )
}

/* ---- Icons (stroke, 16px) ---- */

const Svg = ({ children, size = 16, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
)

export const CopyIcon = () => (
  <Svg>
    <rect x="9" y="9" width="12" height="12" rx="2.5" />
    <path d="M5 15V5a2 2 0 0 1 2-2h8" />
  </Svg>
)
export const CheckIcon = () => (
  <Svg>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
)
export const SunIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Svg>
)
export const MoonIcon = () => (
  <Svg>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </Svg>
)
export const MonitorIcon = () => (
  <Svg>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </Svg>
)
export const BellIcon = () => (
  <Svg>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
    <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
  </Svg>
)
export const ArrowRightIcon = () => (
  <Svg>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
)
export const BookIcon = () => (
  <Svg>
    <path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5A2.5 2.5 0 0 0 4 21.5v-2z" />
    <path d="M8 7h8" />
  </Svg>
)
export const SparkIcon = () => (
  <Svg>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
  </Svg>
)
export const GitHubIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
  </svg>
)

/** The TostackUI mark: three stacked cards. */
export function Logo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="7" y="3" width="18" height="8" rx="3" fill="#93c5fd" />
      <rect x="5" y="8" width="22" height="9" rx="3.5" fill="#3b82f6" />
      <rect x="3" y="14" width="26" height="15" rx="5" fill="#1d4ed8" />
      <path d="M9 21.5l2.5 2.5 5-5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

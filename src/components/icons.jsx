/*
 * Built-in icons. Shapes are filled with currentColor (the toast text colour)
 * and inner marks use the opaque surface colour, so they stay crisp on glass.
 */
const SVG_PROPS = { viewBox: '0 0 20 20', width: 16, height: 16, 'aria-hidden': true }
const MARK = { stroke: 'var(--tnv-solid)', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }
const DOT = { fill: 'var(--tnv-solid)' }

export function SuccessIcon() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <path d="M6.25 10.5l2.5 2.5 5-5.25" style={MARK} />
    </svg>
  )
}

export function ErrorIcon() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <path d="M10 5.75v4.75" style={MARK} />
      <circle cx="10" cy="13.75" r="1.1" style={DOT} />
    </svg>
  )
}

export function InfoIcon() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <circle cx="10" cy="6.25" r="1.1" style={DOT} />
      <path d="M10 9.25v4.75" style={MARK} />
    </svg>
  )
}

export function WarningIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path
        d="M8.6 2.6a1.6 1.6 0 0 1 2.8 0l7.1 12.6A1.6 1.6 0 0 1 17.1 17.6H2.9a1.6 1.6 0 0 1-1.4-2.4z"
        fill="currentColor"
      />
      <path d="M10 7v4" style={MARK} />
      <circle cx="10" cy="14" r="1.1" style={DOT} />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
      <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

/** Twelve bars fading in turn: the loading indicator. */
export function Spinner() {
  return (
    <span data-tostack-spinner="" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} style={{ transform: `rotate(${i * 30}deg)`, animationDelay: `${(i - 12) * 0.1}s` }} />
      ))}
    </span>
  )
}

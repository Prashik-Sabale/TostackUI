import { useEffect, useState } from 'react'
import { toast } from 'tostackui'
import { wait } from './demos.jsx'
import { ArrowRightIcon, BellIcon, CopyButton } from './ui.jsx'

/*
 * The hero: a short centred pitch, then a wall of small, working app screens that runs
 * off both edges of the page. Every control on the wall fires a real toast.
 */

const cx = (...classes) => classes.filter(Boolean).join(' ')

const HERO_WORDS = ['stack.', 'swipe.', 'glow.', 'sing.']

const STACK_FACTS = [
  ['React', '18+'],
  ['TypeScript', 'types included'],
  ['Next.js', 'App Router'],
  ['Dependencies', '0'],
  ['Size', '< 10 kB gzipped'],
]

/** Types a word, pauses, deletes it, moves to the next one. Static with reduced motion. */
function useTypedWord(words) {
  const [state, setState] = useState({ index: 0, length: words[0].length, deleting: false })
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const word = words[state.index]
    const done = !state.deleting && state.length === word.length
    const empty = state.deleting && state.length === 0
    const delay = done ? 1800 : empty ? 250 : state.deleting ? 45 : 85
    const timer = setTimeout(() => {
      setState((s) => {
        if (done) return { ...s, deleting: true }
        if (empty) return { index: (s.index + 1) % words.length, length: 0, deleting: false }
        return { ...s, length: s.length + (s.deleting ? -1 : 1) }
      })
    }, delay)
    return () => clearTimeout(timer)
  }, [state, words])
  return words[state.index].slice(0, state.length)
}

/**
 * style: 'plain' | 'rich' | 'glass', and onStyle to change it, drive the "Make it yours" pill.
 * position / onPosition drive the position tile. glass is the current glass tuning.
 */
export function Hero({ style, onStyle, position, onPosition, glass }) {
  const word = useTypedWord(HERO_WORDS)

  return (
    <section id="top" className="relative overflow-hidden pt-14 sm:pt-20">
      <Aurora />

      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 text-center">
        <a
          href="#glass"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/80 py-1 pr-3 pl-1 text-xs font-medium text-neutral-600 shadow-sm backdrop-blur transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-300"
        >
          <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] text-white">New</span>
          Liquid glass toasts
          <ArrowRightIcon />
        </a>

        <h1 className="text-5xl leading-[1.04] font-semibold tracking-[-0.04em] sm:text-[68px]">
          Toasts that <br className="sm:hidden" />
          <span className="bg-linear-to-r from-blue-600 via-violet-500 to-pink-500 bg-clip-text text-transparent">{word}</span>
          <span className="ml-0.5 inline-block w-[3px] animate-pulse bg-blue-600 align-[-0.08em] text-transparent motion-reduce:hidden">|</span>
        </h1>

        <p className="mt-5 max-w-lg text-base leading-relaxed text-neutral-500 sm:text-lg dark:text-neutral-400">
          A lightweight toast library for React. Stacked, swipeable and accessible, with liquid glass and sound built in.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => toast.success('Welcome to TostackUI', { description: 'Hover the stack to expand it.' })}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-3.5 text-sm font-medium text-white shadow-[0_1px_2px_rgb(0_0_0/0.12),inset_0_1px_0_rgb(255_255_255/0.18)] transition-all hover:bg-blue-500 active:scale-[0.97]"
          >
            <BellIcon /> Render a toast
          </button>
          <span className="inline-flex h-9 items-center gap-1 rounded-xl border border-neutral-200 bg-white pr-0.5 pl-3.5 font-mono text-[13px] shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-neutral-800 dark:bg-neutral-900">
            <span className="text-neutral-400 select-none">$</span> npm i tostackui
            <CopyButton text="npm install tostackui" />
          </span>
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-neutral-600 dark:text-neutral-300">
          {STACK_FACTS.map(([name, detail]) => (
            <li key={name} className="flex items-baseline gap-1.5">
              {name}
              <span className="text-xs text-neutral-400 dark:text-neutral-500">{detail}</span>
            </li>
          ))}
        </ul>
      </div>

      <Wall position={position} onPosition={onPosition} glass={glass} />
      <StylePicker value={style} onChange={onStyle} glass={glass} />
    </section>
  )
}

/** Soft colourful light streaks falling from the top of the hero. */
function Aurora() {
  const streaks = [
    ['left-[18%]', 'from-sky-300', 'rotate-[14deg]', 'h-80'],
    ['left-[30%]', 'from-violet-300', 'rotate-[8deg]', 'h-96'],
    ['left-[44%]', 'from-pink-300', 'rotate-[4deg]', 'h-72'],
    ['left-[56%]', 'from-blue-300', 'rotate-[-6deg]', 'h-96'],
    ['left-[68%]', 'from-amber-200', 'rotate-[-10deg]', 'h-80'],
    ['left-[80%]', 'from-fuchsia-300', 'rotate-[-16deg]', 'h-72'],
  ]
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]">
      {streaks.map(([left, from, rotate, height]) => (
        <div
          key={left}
          className={cx('absolute -top-24 w-20 rounded-full bg-linear-to-b to-transparent opacity-60 blur-2xl dark:opacity-35', left, from, rotate, height)}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ wall */

/** Five columns, wider than most screens and centred, so the outer ones bleed off both edges. */
function Wall({ position, onPosition, glass }) {
  return (
    <div className="relative mt-12 h-[540px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_62%,transparent)] sm:mt-14">
      <div className="absolute top-0 left-1/2 grid w-[1780px] -translate-x-1/2 grid-cols-6 max-sm:translate-x-[calc(-50%+149px)] items-start gap-3">
        <div className="flex flex-col gap-3 pt-10">
          <Checkout />
          <Keyboard />
        </div>
        <div className="flex flex-col gap-3">
          <Invite />
          <RichColors />
          <Swipe />
        </div>
        <div className="flex flex-col gap-3 pt-10">
          <LiveStack />
          <Export />
        </div>
        <div className="flex flex-col gap-3">
          <GlassPhoto glass={glass} />
          <Position value={position} onChange={onPosition} />
        </div>
        <div className="flex flex-col gap-3 pt-10">
          <Calendar />
          <Sound />
        </div>
        <div className="flex flex-col gap-3">
          <Chat />
          <Duration />
        </div>
      </div>
    </div>
  )
}

function Tile({ title, aside, className, children }) {
  return (
    <div className={cx('rounded-2xl bg-neutral-100/80 p-1.5 text-left dark:bg-neutral-900', className)}>
      <div className="flex items-center justify-between gap-2 px-2.5 pt-1.5 pb-2.5">
        <h2 className="text-[13px] font-medium text-neutral-600 dark:text-neutral-300">{title}</h2>
        {aside && <span className="text-xs text-neutral-400 dark:text-neutral-500">{aside}</span>}
      </div>
      <div className="relative rounded-xl bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-neutral-800/70">{children}</div>
    </div>
  )
}

function TileButton({ variant = 'secondary', className, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-all active:scale-[0.97]',
        variant === 'primary'
          ? 'bg-blue-600 text-white hover:bg-blue-500'
          : 'border border-neutral-200 bg-white hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-700',
        className,
      )}
      {...props}
    />
  )
}

/* ---- Column 1 ---- */

const ORDER = [
  ['Pro plan, monthly', '$12.00'],
  ['Extra seat × 1', '$4.00'],
  ['Tax', '$1.60'],
]

function Checkout() {
  return (
    <Tile title="Checkout" aside="Order #1042">
      <dl className="flex flex-col gap-2 text-[13px]">
        {ORDER.map(([item, price]) => (
          <div key={item} className="flex justify-between">
            <dt className="text-neutral-500 dark:text-neutral-400">{item}</dt>
            <dd className="tabular-nums">{price}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-neutral-100 pt-2 font-semibold dark:border-neutral-700">
          <dt>Total</dt>
          <dd className="tabular-nums">$17.60</dd>
        </div>
      </dl>
      <TileButton
        variant="primary"
        className="mt-3 w-full"
        onClick={() => {
          const id = toast.loading('Processing payment…')
          setTimeout(() => toast.success('Payment received', { id, description: '$17.60 for order #1042.' }), 1200)
        }}
      >
        Pay $17.60
      </TileButton>
    </Tile>
  )
}

function Keyboard() {
  return (
    <Tile title="Keyboard" aside="Accessible">
      <div className="flex flex-col items-center gap-3 py-2">
        <div className="flex items-center gap-2 font-mono text-sm">
          <kbd className="rounded-lg border border-b-2 border-neutral-300 bg-white px-2.5 py-1 dark:border-neutral-600 dark:bg-neutral-800">Alt</kbd>
          <span className="text-neutral-400">+</span>
          <kbd className="rounded-lg border border-b-2 border-neutral-300 bg-white px-2.5 py-1 dark:border-neutral-600 dark:bg-neutral-800">T</kbd>
        </div>
        <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">Jumps to your toasts. Esc leaves.</p>
        <TileButton onClick={() => toast('Now press Alt + T', { description: 'Focus moves to this toast.' })}>Try it</TileButton>
      </div>
    </Tile>
  )
}

/* ---- Column 2 ---- */

function Invite() {
  const [email, setEmail] = useState('sam@acme.co')
  const send = (event) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error('Enter a valid email', { description: 'Invites go to a full address, like sam@acme.co.' })
      return
    }
    toast.success('Invite sent', { description: `${email} can join your workspace.` })
  }
  return (
    <Tile title="Invite your team" aside="3 of 5 seats">
      <form onSubmit={send} className="flex flex-col gap-2.5">
        <div className="flex -space-x-1">
          {['bg-sky-500', 'bg-violet-500', 'bg-amber-500'].map((bg, i) => (
            <span key={bg} className={cx('flex size-7 items-center justify-center rounded-full text-[11px] font-semibold text-white ring-2 ring-white dark:ring-neutral-800', bg)}>
              {['JR', 'PS', 'AK'][i]}
            </span>
          ))}
        </div>
        <label className="sr-only" htmlFor="hero-invite">
          Email
        </label>
        <div className="flex gap-2">
          <input
            id="hero-invite"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-8 min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 text-[13px] outline-none focus:border-blue-500 dark:border-neutral-700 dark:bg-neutral-900"
          />
          <TileButton type="submit" variant="primary">
            Send
          </TileButton>
        </div>
      </form>
    </Tile>
  )
}

const RICH = [
  ['success', 'Saved', 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300'],
  ['info', 'Heads up', 'bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-300'],
  ['warning', 'Almost full', 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-300'],
  ['error', 'Failed', 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-300'],
]

function RichColors() {
  return (
    <Tile title="Rich colors" aside="4 types">
      <div className="grid grid-cols-2 gap-1.5">
        {RICH.map(([type, label, classes]) => (
          <button
            key={type}
            type="button"
            onClick={() => toast[type](label, { richColors: true })}
            className={cx('h-9 cursor-pointer rounded-lg text-[13px] font-medium transition-colors', classes)}
          >
            {label}
          </button>
        ))}
      </div>
    </Tile>
  )
}

/* ---- Column 3: the live stack ---- */

const STACK = [
  { type: 'success', title: 'Changes saved', description: 'Your profile is up to date.' },
  { type: 'info', title: 'New comment on Q3 roadmap', description: '“Looks good, ship it.”' },
  { type: 'loading', title: 'Uploading report.pdf', description: '68% of 2.4 MB' },
  { type: 'warning', title: 'Storage almost full', description: '9.2 GB of 10 GB used.' },
  { type: 'error', title: 'Payment declined', description: 'Try another card.' },
]

function fireStackToast({ type, title, description }) {
  if (type === 'loading') {
    toast.promise(wait(1600), { loading: title, success: 'report.pdf uploaded', error: 'Upload failed' })
  } else {
    toast[type](title, { description })
  }
}

const STATUS_ICON = {
  success: ['bg-emerald-500', 'M5.5 10.5l3 3 6-6.5'],
  info: ['bg-blue-500', 'M10 9v5M10 6.2v.1'],
  warning: ['bg-amber-500', 'M10 5.5v5M10 13.8v.1'],
  error: ['bg-red-500', 'M7 7l6 6M13 7l-6 6'],
}

function StatusIcon({ type }) {
  if (type === 'loading') {
    return <span className="size-5 shrink-0 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-800 dark:border-neutral-600 dark:border-t-white" />
  }
  const [bg, d] = STATUS_ICON[type]
  return (
    <span className={cx('flex size-5 shrink-0 items-center justify-center rounded-full text-white', bg)}>
      <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </span>
  )
}

/** Loops through toasts like a real Toaster: a new one rises in, the rest step back. Hover fans it out. */
function LiveStack() {
  const [tick, setTick] = useState(2)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (open || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setTick((t) => t + 1), 2600)
    return () => clearInterval(timer)
  }, [open])

  return (
    <Tile title="Stacking" aside="Hover to expand">
      {/* A faint app behind the toasts, so they read as sitting on a real screen. */}
      <div aria-hidden="true" className="absolute inset-x-3 top-3 flex flex-col gap-2">
        <span className="h-2.5 w-2/5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        {[92, 76, 84].map((w) => (
          <span key={w} className="h-2 rounded-full bg-neutral-100 dark:bg-neutral-700/60" style={{ width: `${w}%` }} />
        ))}
      </div>
      <ol
        aria-label="Example toasts"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="relative h-[196px] overflow-hidden rounded-xl"
      >
        {[tick - 2, tick - 1, tick].map((n) => {
          const item = STACK[n % STACK.length]
          const depth = tick - n
          return (
            <li
              key={n}
              className="hero-toast absolute inset-x-0 bottom-0 transition-[translate,scale,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
              style={{
                zIndex: 10 - depth,
                translate: `0 -${open ? depth * 66 : depth * 12}px`,
                scale: String(open ? 1 : 1 - depth * 0.05),
                opacity: open || depth < 2 ? 1 : 0.7,
              }}
            >
              <button
                type="button"
                onClick={() => fireStackToast(item)}
                tabIndex={depth === 0 || open ? 0 : -1}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-left shadow-[0_6px_18px_rgb(0_0_0/0.08)] transition-colors hover:border-neutral-300 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:border-neutral-600"
              >
                <StatusIcon type={item.type} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[13px] font-medium">{item.title}</span>
                  <span className="truncate text-xs text-neutral-500 dark:text-neutral-400">{item.description}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </Tile>
  )
}

function Export() {
  const [busy, setBusy] = useState(false)
  const run = (fail) => {
    setBusy(true)
    toast.promise(wait(1800, fail).finally(() => setBusy(false)), {
      loading: 'Exporting 1,248 rows…',
      success: 'customers.csv is ready',
      error: 'Export failed. Check your connection and try again.',
    })
  }
  return (
    <Tile title="Export" aside="Promise">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">CSV</span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[13px] font-medium">customers.csv</span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">1,248 rows</span>
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        <TileButton variant="primary" className="flex-1" disabled={busy} onClick={() => run(false)}>
          Export
        </TileButton>
        <TileButton disabled={busy} onClick={() => run(true)}>
          Make it fail
        </TileButton>
      </div>
    </Tile>
  )
}

/* ---- Column 4 ---- */

function GlassPhoto({ glass }) {
  const filter = `blur(${glass.blur}px) saturate(${glass.saturation * 100}%) brightness(${glass.brightness * 100}%)`
  return (
    <Tile title="Liquid glass" aside={`${glass.blur}px blur`}>
      <button
        type="button"
        onClick={() => toast('Hello from the glass side', { description: 'Tune it in the glass section below.', glass })}
        className="relative -m-3 flex h-40 w-[calc(100%+1.5rem)] cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-sky-400 via-violet-500 to-pink-500"
      >
        <span aria-hidden="true" className="absolute -top-6 -left-4 size-28 rounded-full bg-amber-300/80 blur-xl" />
        <span aria-hidden="true" className="absolute -right-6 -bottom-8 size-32 rounded-full bg-sky-300/80 blur-xl" />
        <span
          className="relative flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left text-[13px] text-white shadow-[inset_0_1px_1px_rgb(255_255_255/0.45),0_10px_30px_rgb(0_0_0/0.2)] ring-1 ring-white/40"
          style={{
            background: `color-mix(in srgb, ${glass.tint} ${glass.opacity * 100}%, transparent)`,
            backdropFilter: filter,
            WebkitBackdropFilter: filter,
          }}
        >
          <StatusIcon type="success" />
          <span className="flex flex-col">
            <span className="font-medium">Photo saved</span>
            <span className="text-xs text-white/75">Click to show it</span>
          </span>
        </span>
      </button>
    </Tile>
  )
}

const POSITIONS = [
  ['top-left', 'top-center', 'top-right'],
  ['bottom-left', 'bottom-center', 'bottom-right'],
]

function Position({ value, onChange }) {
  return (
    <Tile title="Position" aside={<code className="font-mono">{value}</code>}>
      <div className="flex aspect-[2/1] flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-700 dark:bg-neutral-900">
        {POSITIONS.map((row) => (
          <div key={row[0]} className="flex justify-between gap-2">
            {row.map((p) => (
              <button
                key={p}
                type="button"
                aria-label={p}
                aria-pressed={p === value}
                onClick={() => {
                  onChange(p)
                  toast('Toasts moved', { description: p })
                }}
                className={cx(
                  'h-3.5 w-full max-w-12 cursor-pointer rounded-md border transition-all',
                  p === value
                    ? 'border-blue-600 bg-blue-600 shadow-[0_2px_8px_rgb(37_99_235/0.35)]'
                    : 'border-neutral-200 bg-white hover:border-blue-300 dark:border-neutral-700 dark:bg-neutral-800',
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </Tile>
  )
}

/* ---- Column 5 ---- */

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function Calendar() {
  const [day, setDay] = useState(10)
  const pick = (d) => {
    const previous = day
    setDay(d)
    toast('Event has been created', {
      description: `Design review, January ${d} at 6:00pm`,
      action: { label: 'Undo', onClick: () => setDay(previous) },
    })
  }
  return (
    <Tile title="January 2027" aside="Pick a day">
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {DAYS.map((d) => (
          <span key={d} className="pb-1 text-neutral-400">
            {d}
          </span>
        ))}
        {Array.from({ length: 21 }, (_, i) => i + 1).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={d === day}
            onClick={() => pick(d)}
            className={cx(
              'mx-auto flex size-7 cursor-pointer items-center justify-center rounded-lg tabular-nums transition-colors',
              d === day ? 'bg-blue-600 font-medium text-white' : 'hover:bg-neutral-100 dark:hover:bg-neutral-700',
            )}
          >
            {d}
          </button>
        ))}
      </div>
    </Tile>
  )
}

function Sound() {
  return (
    <Tile title="Sound" aside="Optional">
      <div className="flex items-center gap-3">
        <div aria-hidden="true" className="flex h-9 flex-1 items-center gap-[3px]">
          {[30, 55, 80, 45, 95, 60, 35, 70, 50, 85, 40, 65, 30, 55].map((h, i) => (
            <span key={i} className="w-1 rounded-full bg-blue-500/70" style={{ height: `${h}%` }} />
          ))}
        </div>
        <TileButton onClick={() => toast.info('Ding!', { description: 'A soft tone plays once per toast.', sound: true })}>Play</TileButton>
      </div>
    </Tile>
  )
}

function Swipe() {
  return (
    <Tile title="Swipe to dismiss" aside="Touch and mouse">
      <div className="flex items-center gap-2 overflow-hidden">
        <span aria-hidden="true" className="flex h-10 flex-1 translate-x-6 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-[13px] font-medium opacity-60 shadow-sm dark:border-neutral-700 dark:bg-neutral-800">
          <StatusIcon type="success" /> Event created
        </span>
        <span aria-hidden="true" className="text-blue-500">
          <ArrowRightIcon />
        </span>
      </div>
      <TileButton className="mt-3 w-full" onClick={() => toast('Swipe me away', { description: 'Drag this toast toward the edge.' })}>
        Show one to swipe
      </TileButton>
    </Tile>
  )
}

const MESSAGES = [
  ['PS', 'bg-violet-500', 'Are we still on for 3pm?'],
  ['JR', 'bg-sky-500', 'Yes, room 4B.'],
]

function Chat() {
  return (
    <Tile title="Messages" aside="2 unread">
      <div className="flex flex-col gap-2">
        {MESSAGES.map(([initials, bg, text]) => (
          <div key={text} className="flex items-start gap-2">
            <span className={cx('flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white', bg)}>{initials}</span>
            <span className="rounded-xl rounded-tl-sm bg-neutral-100 px-2.5 py-1.5 text-[13px] dark:bg-neutral-700">{text}</span>
          </div>
        ))}
      </div>
      <TileButton
        className="mt-3 w-full"
        onClick={() =>
          toast('Priya Shah', {
            description: 'Moving it to 3:30, sorry!',
            action: { label: 'Reply', onClick: () => toast.success('Reply sent') },
          })
        }
      >
        Receive a message
      </TileButton>
    </Tile>
  )
}

const DURATIONS = [
  [2000, '2s'],
  [4000, '4s'],
  [Infinity, 'Stays'],
]

function Duration() {
  const [duration, setDuration] = useState(4000)
  return (
    <Tile title="Auto-dismiss" aside="duration">
      <div role="radiogroup" aria-label="Duration" className="flex rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-900">
        {DURATIONS.map(([ms, label]) => (
          <button
            key={label}
            type="button"
            role="radio"
            aria-checked={ms === duration}
            onClick={() => setDuration(ms)}
            className={cx(
              'h-7 flex-1 cursor-pointer rounded-md text-xs font-medium transition-colors',
              ms === duration ? 'bg-white shadow-sm dark:bg-neutral-700' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <TileButton
        className="mt-3 w-full"
        onClick={() =>
          toast('Draft saved', {
            duration,
            description: duration === Infinity ? 'Stays until you close it.' : `Closes after ${duration / 1000} seconds.`,
            closeButton: duration === Infinity,
          })
        }
      >
        Show toast
      </TileButton>
    </Tile>
  )
}

/* ------------------------------------------------------------------ style picker */

const STYLES = [
  ['plain', 'Plain'],
  ['rich', 'Rich colors'],
  ['glass', 'Glass'],
]

/** Floats over the wall, like a theme switcher: restyles every toast on the page. */
function StylePicker({ value, onChange, glass }) {
  const pick = (id) => {
    onChange(id)
    const options = { description: 'Every toast on the page now uses this style.' }
    if (id === 'rich') options.richColors = true
    if (id === 'glass') options.glass = glass
    toast.success(`${STYLES.find(([s]) => s === id)[1]} toasts`, options)
  }
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center px-5">
      <div
        role="radiogroup"
        aria-label="Toast style"
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-neutral-200/80 bg-white/80 p-1 text-[13px] sm:pl-3.5 shadow-[0_10px_30px_-8px_rgb(15_23_42/0.25)] backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80"
      >
        <span className="mr-1.5 text-neutral-500 max-sm:hidden dark:text-neutral-400">Make it yours</span>
        {STYLES.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={value === id}
            onClick={() => pick(id)}
            className={cx(
              'inline-flex h-8 cursor-pointer items-center gap-2 rounded-full px-3 font-medium whitespace-nowrap transition-colors',
              value === id ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'hover:bg-neutral-100 dark:hover:bg-white/10',
            )}
          >
            <span
              aria-hidden="true"
              className={cx(
                'size-3 rounded-full ring-1 ring-black/10',
                id === 'plain' && 'bg-white',
                id === 'rich' && 'bg-linear-to-br from-emerald-400 to-sky-400',
                id === 'glass' && 'bg-linear-to-br from-violet-300/80 to-pink-300/80',
              )}
            />
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

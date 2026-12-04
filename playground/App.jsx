import { useEffect, useState, useSyncExternalStore } from 'react'
import { Toaster, toast } from 'tostack'
import { DEMOS } from './demos.jsx'
import { UseCases } from './usage.jsx'
import {
  ArrowRightIcon,
  BellIcon,
  BookIcon,
  Button,
  Code,
  CopyButton,
  GitHubIcon,
  Logo,
  MonitorIcon,
  MoonIcon,
  Segmented,
  Slider,
  SparkIcon,
  SunIcon,
  Switch,
} from './ui.jsx'

const cx = (...classes) => classes.filter(Boolean).join(' ')

const GITHUB_URL = 'https://github.com/Prashik-Sabale/TostackUI'
const DOCS_URL = `${GITHUB_URL}#readme`

const POSITIONS = [
  ['top-left', 'top-center', 'top-right'],
  ['bottom-left', 'bottom-center', 'bottom-right'],
]

const INSTALL = {
  npm: 'npm install tostack',
  pnpm: 'pnpm add tostack',
  yarn: 'yarn add tostack',
  bun: 'bun add tostack',
}

/* ------------------------------------------------------------------ hooks */

const DARK_QUERY = '(prefers-color-scheme: dark)'
function useSystemDark() {
  return useSyncExternalStore(
    (callback) => {
      const media = window.matchMedia(DARK_QUERY)
      media.addEventListener('change', callback)
      return () => media.removeEventListener('change', callback)
    },
    () => window.matchMedia(DARK_QUERY).matches,
  )
}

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

/* ------------------------------------------------------------------ code */

function formatGlass(glass) {
  const entries = Object.entries(glass).map(([key, value]) => `${key}: ${typeof value === 'string' ? `'${value}'` : value}`)
  return `{{ ${entries.join(', ')} }}`
}

function toasterCode({ position, theme, richColors, closeButton, expand, sound, glass }) {
  const props = []
  if (position !== 'bottom-right') props.push(`position="${position}"`)
  if (theme !== 'light') props.push(`theme="${theme}"`)
  if (richColors) props.push('richColors')
  if (closeButton) props.push('closeButton')
  if (expand) props.push('expand')
  if (sound) props.push('sound')
  if (glass) props.push(`glass=${formatGlass(glass)}`)
  if (props.length === 0) return '<Toaster />'
  if (props.join(' ').length < 40) return `<Toaster ${props.join(' ')} />`
  return `<Toaster\n${props.map((p) => `  ${p}`).join('\n')}\n/>`
}

/* ------------------------------------------------------------------ page */

export function App() {
  const [position, setPosition] = useState('bottom-right')
  const [theme, setTheme] = useState('light')
  const [richColors, setRichColors] = useState(false)
  const [closeButton, setCloseButton] = useState(false)
  const [expand, setExpand] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [glassOn, setGlassOn] = useState(false)
  const [blur, setBlur] = useState(20)
  const [opacity, setOpacity] = useState(0.35)
  const [saturation, setSaturation] = useState(1.6)
  const [brightness, setBrightness] = useState(0.92)
  const [tint, setTint] = useState('#6e6e6e')
  const [demo, setDemo] = useState(DEMOS[0])

  const systemDark = useSystemDark()
  const dark = theme === 'dark' || (theme === 'system' && systemDark)
  const glass = glassOn && { blur, opacity, saturation, brightness, tint }

  const runDemo = (d) => {
    setDemo(d)
    d.run()
  }

  const code = `import { Toaster, toast } from 'tostack'
import 'tostack/styles.css'

// once, near the root of your app
${toasterCode({ position, theme, richColors, closeButton, expand, sound: soundOn, glass })}

// anywhere in your app
${demo.code}`

  return (
    <div className={cx(dark && 'dark', 'min-h-screen')}>
      <div className="relative min-h-screen bg-white font-sans text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
        <div className="relative">
          <div className="relative">
            <Nav dark={dark} onToggleTheme={() => setTheme(dark ? 'light' : 'dark')} />
            <Hero />

            {/* ---------------------------------------------- playground */}
            <Section
              id="playground"
              eyebrow="Playground"
              title="Try every option."
              subtitle="Pick a toast, move it around, switch themes. The code on the right always matches what you see."
            >
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
                <Card className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800/80">
                  <Group title="Type" action={
                    <button type="button" onClick={() => toast.dismiss()} className="cursor-pointer text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
                      Dismiss all
                    </button>
                  }>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                      {DEMOS.map((d) => (
                        <button
                          key={d.label}
                          type="button"
                          onClick={() => runDemo(d)}
                          className={cx(
                            'h-9 cursor-pointer truncate rounded-xl border px-3 text-[13px] font-medium transition-all active:scale-[0.97]',
                            d === demo
                              ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-500/10 dark:text-blue-300'
                              : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700 dark:hover:bg-neutral-800',
                          )}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </Group>

                  <Group title="Position" hint="Swipe direction follows the position.">
                    <PositionPicker
                      value={position}
                      onChange={(p) => {
                        setPosition(p)
                        toast('Event has been created', { description: `Position: ${p}` })
                      }}
                    />
                  </Group>

                  <Group title="Theme">
                    <Segmented
                      label="Theme"
                      value={theme}
                      onChange={setTheme}
                      options={[
                        { value: 'light', label: 'Light', icon: <SunIcon /> },
                        { value: 'dark', label: 'Dark', icon: <MoonIcon /> },
                        { value: 'system', label: 'System', icon: <MonitorIcon /> },
                      ]}
                    />
                  </Group>

                  <Group title="Options">
                    <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                      <Switch label="Rich colors" hint="Tinted by type" checked={richColors} onChange={setRichColors} />
                      <Switch label="Close button" hint="On every toast" checked={closeButton} onChange={setCloseButton} />
                      <Switch label="Always expanded" hint="No stacking" checked={expand} onChange={setExpand} />
                      <Switch label="Sound" hint="A tone on each toast" checked={soundOn} onChange={setSoundOn} />
                    </div>
                  </Group>
                </Card>

                <div className="lg:sticky lg:top-20 lg:self-start">
                  <CodeWindow title="App.jsx" code={code}>
                    <div className="flex items-center justify-between gap-3 border-t border-neutral-100 px-4 py-3 dark:border-neutral-800">
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        Showing <span className="font-medium text-neutral-900 dark:text-white">{demo.label}</span>
                      </span>
                      <Button size="sm" variant="primary" onClick={() => demo.run()}>
                        <BellIcon /> Render toast
                      </Button>
                    </div>
                  </CodeWindow>
                </div>
              </div>
            </Section>

            {/* ---------------------------------------------- glass */}
            <Section
              id="glass"
              eyebrow="Liquid glass"
              title="Glass that reads the room."
              subtitle="Blur, tint and saturation of whatever sits behind the toast. One prop to turn it on, a few numbers to tune it."
            >
              <div className="relative overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800">
                <DuneScene className="absolute inset-0" />
                <div className="relative grid grid-cols-1 gap-8 p-5 sm:p-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
                  <div className="flex flex-col items-start gap-5 text-white">
                    <GlassPreview glass={{ blur, opacity, saturation, brightness, tint }} />
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="primary"
                        onClick={() => {
                          setDemo(DEMOS[2])
                          toast.success('Event has been created', {
                            description: 'Rendered on liquid glass',
                            glass: { blur, opacity, saturation, brightness, tint },
                          })
                        }}
                      >
                        <SparkIcon /> Show a glass toast
                      </Button>
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-xl bg-white/15 px-4 text-sm font-medium backdrop-blur-md">
                        <input type="checkbox" className="size-4 accent-white" checked={glassOn} onChange={(e) => setGlassOn(e.target.checked)} />
                        Glass for every toast
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 rounded-2xl border border-white/25 bg-white/10 p-5 backdrop-blur-xl">
                    <Slider label="Blur" value={blur} min={0} max={40} step={1} unit="px" onChange={setBlur} />
                    <Slider label="Opacity" value={opacity} min={0} max={1} step={0.05} onChange={setOpacity} />
                    <Slider label="Saturation" value={saturation} min={1} max={3} step={0.1} onChange={setSaturation} />
                    <Slider label="Brightness" value={brightness} min={0.5} max={1.5} step={0.02} onChange={setBrightness} />
                    <label className="flex items-center justify-between text-xs">
                      <span className="font-medium text-white/90">Tint</span>
                      <span className="flex items-center gap-2 text-white/60">
                        {tint}
                        <input type="color" value={tint} onChange={(e) => setTint(e.target.value)} className="size-7 cursor-pointer rounded-md border-0 bg-transparent" />
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </Section>

            {/* ---------------------------------------------- features */}
            <Section
              id="features"
              eyebrow="Features"
              title="Small library, everything included."
              subtitle="Click any card to see it in action."
            >
              <Features onRun={runDemo} glassStyle={{ blur, opacity, saturation, brightness, tint }} />
            </Section>

            {/* ---------------------------------------------- real-world usage */}
            <Section
              id="usage"
              eyebrow="Real-world usage"
              title="Made for real moments."
              subtitle="Nine everyday situations, each with the toast that fits. Try them, then copy the code."
            >
              <UseCases />
            </Section>

            {/* ---------------------------------------------- quick start */}
            <Section id="start" eyebrow="Quick start" title="Up and running in a minute.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <Step n="1" title="Install" code={INSTALL.npm} />
                <Step n="2" title="Add the Toaster once" code={`import { Toaster } from 'tostack'\nimport 'tostack/styles.css'\n\n<Toaster />`} />
                <Step n="3" title="Call toast() anywhere" code={`import { toast } from 'tostack'\n\ntoast.success('Saved!')`} />
              </div>
            </Section>

            <Footer />
          </div>
        </div>
      </div>

      <Toaster
        position={position}
        theme={theme}
        richColors={richColors}
        closeButton={closeButton}
        expand={expand}
        glass={glass}
        sound={soundOn}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ layout */

const NAV_LINKS = [
  ['Playground', '#playground'],
  ['Glass', '#glass'],
  ['Features', '#features'],
  ['Use cases', '#usage'],
  ['Quick start', '#start'],
]

/** True once the page has scrolled past `threshold` px. */
function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [threshold])
  return scrolled
}

/** The id of the section currently under the navbar, or null. */
function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  const key = ids.join(',')
  useEffect(() => {
    const visible = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting)
        setActive(key.split(',').find((id) => visible.get(id)) ?? null)
      },
      // A thin band just below the navbar: whichever section crosses it is "current".
      { rootMargin: '-80px 0px -70% 0px' },
    )
    for (const id of key.split(',')) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [key])
  return active
}

function Nav({ dark, onToggleTheme }) {
  const floating = useScrolled()
  const active = useActiveSection(NAV_LINKS.map(([, href]) => href.slice(1)))

  return (
    <header className="sticky top-0 z-40 h-16 px-3">
      <nav
        data-floating={floating}
        className={cx(
          'liquid-nav mx-auto flex items-center gap-4',
          floating ? 'h-12 max-w-4xl translate-y-3 rounded-full pr-2 pl-4' : 'h-16 max-w-6xl rounded-none px-2',
        )}
      >
        <a href="#top" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <Logo /> tostack
          <span
            className={cx(
              'rounded-full border border-neutral-200 px-1.5 py-px text-[11px] font-medium text-neutral-500 transition-opacity duration-300 dark:border-neutral-700',
              floating && 'max-sm:hidden',
            )}
          >
            v0.2
          </span>
        </a>

        <div className="mx-auto hidden items-center gap-0.5 text-[13px] font-medium text-neutral-500 lg:flex dark:text-neutral-400">
          {NAV_LINKS.map(([label, href]) => {
            const current = active === href.slice(1)
            return (
              <a
                key={label}
                href={href}
                aria-current={current ? 'location' : undefined}
                className={cx(
                  'rounded-full px-3 py-1.5 transition-all duration-300',
                  current
                    ? 'bg-white/80 text-neutral-900 shadow-[0_1px_3px_rgb(0_0_0/0.08),inset_0_1px_0_rgb(255_255_255/0.9)] dark:bg-white/10 dark:text-white dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]'
                    : 'hover:text-neutral-900 dark:hover:text-white',
                )}
              >
                {label}
              </a>
            )
          })}
          <a href={DOCS_URL} className="rounded-full px-3 py-1.5 transition-colors hover:text-neutral-900 dark:hover:text-white">
            Docs
          </a>
        </div>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-2 rounded-full border border-neutral-200/80 bg-white/70 px-3 text-[13px] font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:shadow-none dark:hover:bg-white/10"
          >
            <GitHubIcon /> <span className="hidden sm:inline">GitHub</span>
          </a>
          <button
            type="button"
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={onToggleTheme}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white/70 text-neutral-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:shadow-none dark:hover:bg-white/10"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </nav>
    </header>
  )
}

const HERO_WORDS = ['stack.', 'swipe.', 'glow.', 'sing.']

function Hero() {
  const word = useTypedWord(HERO_WORDS)
  const [manager, setManager] = useState('npm')

  return (
    <section id="top" className="relative overflow-hidden px-5 pt-20 pb-16 sm:pt-28">
      <Aurora />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <a
          href="#glass"
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/80 py-1 pr-3 pl-1 text-xs font-medium text-neutral-600 shadow-sm backdrop-blur transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-300"
        >
          <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] text-white">New</span>
          Liquid glass toasts
          <ArrowRightIcon />
        </a>

        <h1 className="text-5xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-7xl">
          Toasts that
          <br />
          <span className="bg-linear-to-r from-blue-600 via-violet-500 to-pink-500 bg-clip-text text-transparent">{word}</span>
          <span className="ml-0.5 inline-block w-[3px] animate-pulse self-stretch bg-blue-600 align-[-0.08em] text-transparent motion-reduce:hidden">
            |
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-lg text-neutral-500 dark:text-neutral-400">
          A lightweight toast library for React. Stacked, swipeable and accessible, with liquid glass and sound built in.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button
            variant="primary"
            onClick={() => toast.success('Welcome to tostack', { description: 'Hover the stack to expand it.' })}
          >
            <BellIcon /> Render a toast
          </Button>
          <Button href={GITHUB_URL} target="_blank" rel="noreferrer">
            <GitHubIcon /> Star on GitHub
          </Button>
        </div>

        <div className="mt-10 w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white/90 text-left shadow-[0_8px_30px_rgb(0_0_0/0.06)] backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
          <div className="flex gap-1 border-b border-neutral-100 px-2 pt-2 dark:border-neutral-800">
            {Object.keys(INSTALL).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setManager(m)}
                className={cx(
                  '-mb-px cursor-pointer border-b-2 px-3 pb-2 text-xs font-medium transition-colors',
                  m === manager
                    ? 'border-blue-600 text-neutral-900 dark:text-white'
                    : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200',
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 py-2 pr-2 pl-4 font-mono text-sm">
            <span>
              <span className="text-neutral-400 select-none">$ </span>
              <span className="text-pink-600 dark:text-pink-400">{INSTALL[manager].split(' ')[0]}</span>{' '}
              {INSTALL[manager].split(' ')[1]}{' '}
              <span className="text-blue-600 dark:text-sky-400">tostack</span>
            </span>
            <CopyButton text={INSTALL[manager]} />
          </div>
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-neutral-500 dark:text-neutral-400">
          {['React 18+', 'TypeScript', 'Next.js ready', 'Zero dependencies', '< 10 kB gzipped'].map((badge) => (
            <li key={badge} className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-blue-500" />
              {badge}
            </li>
          ))}
        </ul>
      </div>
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
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]">
      {streaks.map(([left, from, rotate, height]) => (
        <div
          key={left}
          className={cx(
            'absolute -top-24 w-20 rounded-full bg-linear-to-b to-transparent opacity-70 blur-2xl dark:opacity-40',
            left,
            from,
            rotate,
            height,
          )}
        />
      ))}
    </div>
  )
}

function Section({ id, eyebrow, title, subtitle, children }) {
  return (
    <section id={id} className="scroll-mt-20 px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">{eyebrow}</p>
          <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">{title}</h2>
          {subtitle && <p className="mt-4 text-neutral-500 dark:text-neutral-400">{subtitle}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

function Card({ className, children }) {
  return (
    <div
      className={cx(
        'rounded-3xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03),0_8px_24px_rgb(0_0_0/0.04)] dark:border-neutral-800 dark:bg-neutral-900/60',
        className,
      )}
    >
      {children}
    </div>
  )
}

function Group({ title, hint, action, children }) {
  return (
    <div className="flex flex-col gap-3 p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action ?? (hint && <span className="text-xs text-neutral-400">{hint}</span>)}
      </div>
      {children}
    </div>
  )
}

function CodeWindow({ title, code, children }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-neutral-100 py-1.5 pr-1.5 pl-4 dark:border-neutral-800">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          <span className="size-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          <span className="size-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        </span>
        <span className="ml-2 font-mono text-xs text-neutral-500">{title}</span>
        <CopyButton text={code} className="ml-auto" />
      </div>
      <Code code={code} className="max-h-[460px] bg-neutral-50/60 p-4 dark:bg-neutral-950/40" />
      {children}
    </Card>
  )
}

/** A miniature screen: click a spot to move the toasts there. */
function PositionPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative aspect-[16/10] w-56 rounded-2xl border border-neutral-200 bg-neutral-50 p-2.5 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex h-full flex-col justify-between">
          {POSITIONS.map((row) => (
            <div key={row[0]} className="flex justify-between">
              {row.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-label={p}
                  aria-pressed={p === value}
                  onClick={() => onChange(p)}
                  className={cx(
                    'h-4 w-14 cursor-pointer rounded-md border transition-all',
                    p === value
                      ? 'border-blue-600 bg-blue-600 shadow-[0_2px_8px_rgb(37_99_235/0.35)]'
                      : 'border-neutral-200 bg-white hover:border-blue-300 dark:border-neutral-700 dark:bg-neutral-800',
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <code className="rounded-lg bg-neutral-100 px-2.5 py-1 font-mono text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
        {value}
      </code>
    </div>
  )
}

/** A static glass card that follows the sliders. */
function GlassPreview({ glass }) {
  return (
    <div
      className="flex w-full max-w-sm items-center gap-3 rounded-[20px] p-4 text-[13px] text-white shadow-[inset_0_1px_1px_rgb(255_255_255/0.3),0_12px_32px_rgb(0_0_0/0.18)] ring-1 ring-white/40"
      style={{
        background: `color-mix(in srgb, ${glass.tint} ${glass.opacity * 100}%, transparent)`,
        backdropFilter: `blur(${glass.blur}px) saturate(${glass.saturation * 100}%) brightness(${glass.brightness * 100}%)`,
        WebkitBackdropFilter: `blur(${glass.blur}px) saturate(${glass.saturation * 100}%) brightness(${glass.brightness * 100}%)`,
      }}
    >
      <span className="flex size-5 items-center justify-center rounded-full bg-white text-neutral-900">
        <svg width="12" height="12" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className="font-medium">Event has been created</span>
        <span className="text-white/65">Monday, January 3rd at 6:00pm</span>
      </span>
    </div>
  )
}

/** A grey dune landscape: light sky above, dark sand below. */
function DuneScene({ className }) {
  return (
    <div aria-hidden="true" className={cx('pointer-events-none overflow-hidden bg-linear-to-b from-neutral-500 via-neutral-400 to-neutral-300', className)}>
      <div className="absolute top-[8%] right-[18%] size-40 rounded-full bg-amber-200/50 blur-3xl" />
      <div className="absolute top-[18%] left-[12%] size-56 rounded-full bg-sky-300/40 blur-3xl" />
      <svg className="absolute inset-x-0 bottom-0 h-[60%] w-full" viewBox="0 0 1440 500" preserveAspectRatio="none">
        <path d="M0 140 C 260 90 420 170 640 120 S 1040 20 1240 70 S 1440 110 1440 110 V500 H0Z" fill="#2b2b2b" />
        <path d="M0 230 C 300 170 520 260 820 200 S 1240 150 1440 210 V500 H0Z" fill="#1d1d1d" />
        <path d="M0 340 C 360 290 700 380 1040 320 S 1360 300 1440 330 V500 H0Z" fill="#141414" />
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ features */

const findDemo = (label) => DEMOS.find((d) => d.label === label)

function MiniToast({ className, children }) {
  return (
    <div
      className={cx(
        'flex h-9 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-[11px] font-medium shadow-sm dark:border-neutral-700 dark:bg-neutral-800',
        className,
      )}
    >
      {children}
    </div>
  )
}

function Features({ onRun, glassStyle }) {
  const features = [
    {
      title: 'Stacks and expands',
      text: 'Toasts pile up neatly and fan out on hover.',
      run: () => ['Default', 'Success', 'Info'].forEach((label, i) => setTimeout(() => onRun(findDemo(label)), i * 250)),
      preview: (
        <div className="relative h-20 w-48">
          <MiniToast className="absolute inset-x-6 top-0 scale-90 opacity-60" />
          <MiniToast className="absolute inset-x-3 top-3 scale-95 opacity-80" />
          <MiniToast className="absolute inset-x-0 top-6">Event has been created</MiniToast>
        </div>
      ),
    },
    {
      title: 'Swipe to dismiss',
      text: 'Flick a toast toward its edge. Works with touch and mouse.',
      run: () => onRun(findDemo('Description')),
      preview: (
        <div className="flex items-center gap-2">
          <MiniToast className="w-40 translate-x-3 opacity-70">Swipe me away</MiniToast>
          <span className="text-blue-500">
            <ArrowRightIcon />
          </span>
        </div>
      ),
    },
    {
      title: 'Promise states',
      text: 'Loading, then success or error, in the same toast.',
      run: () => onRun(findDemo('Promise')),
      preview: (
        <div className="flex w-48 flex-col gap-2">
          <MiniToast>
            <span className="size-3 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700 dark:border-neutral-600 dark:border-t-white" />
            Uploading…
          </MiniToast>
          <MiniToast>
            <span className="size-3 rounded-full bg-emerald-500" /> Report.pdf uploaded
          </MiniToast>
        </div>
      ),
    },
    {
      title: 'Liquid glass',
      text: 'Frosted, tinted toasts for photos and dark pages.',
      run: () => toast('Hello from the glass side', { description: 'Tuned with the sliders above.', glass: glassStyle }),
      preview: (
        <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-sky-400 via-violet-500 to-pink-500">
          <div className="flex h-9 items-center rounded-xl bg-white/20 px-4 text-[11px] font-medium text-white ring-1 ring-white/50 backdrop-blur-md">
            Frosted glass
          </div>
        </div>
      ),
    },
    {
      title: 'Sound, if you want it',
      text: 'A soft built-in tone, your own file, or silence.',
      run: () => toast.info('Ding!', { description: 'Sound plays once per toast.', sound: true }),
      preview: (
        <div className="flex h-12 items-end gap-1">
          {[30, 60, 90, 50, 75, 40, 85, 55, 30].map((h, i) => (
            <span key={i} className="w-1.5 rounded-full bg-blue-500/80" style={{ height: `${h}%` }} />
          ))}
        </div>
      ),
    },
    {
      title: 'Keyboard friendly',
      text: 'Press Alt + T to jump to your toasts, Esc to leave.',
      run: () => toast('Press Alt + T', { description: 'Focuses and expands the toasts.' }),
      preview: (
        <div className="flex items-center gap-2 font-mono text-sm">
          <kbd className="rounded-lg border border-b-2 border-neutral-300 bg-white px-2.5 py-1 dark:border-neutral-600 dark:bg-neutral-800">Alt</kbd>
          <span className="text-neutral-400">+</span>
          <kbd className="rounded-lg border border-b-2 border-neutral-300 bg-white px-2.5 py-1 dark:border-neutral-600 dark:bg-neutral-800">T</kbd>
        </div>
      ),
    },
    {
      title: 'Rich colors',
      text: 'Success, info, warning and error, tinted at a glance.',
      run: () =>
        [
          () => toast.success('Saved', { richColors: true }),
          () => toast.info('Heads up', { richColors: true }),
          () => toast.warning('Almost full', { richColors: true }),
          () => toast.error('Something went wrong', { richColors: true }),
        ].forEach((fn, i) => setTimeout(fn, i * 200)),
      preview: (
        <div className="grid w-48 grid-cols-2 gap-2">
          {['bg-emerald-100 text-emerald-700', 'bg-sky-100 text-sky-700', 'bg-amber-100 text-amber-700', 'bg-red-100 text-red-700'].map((c, i) => (
            <span key={c} className={cx('rounded-lg px-2 py-1.5 text-center text-[11px] font-medium', c)}>
              {['Success', 'Info', 'Warning', 'Error'][i]}
            </span>
          ))}
        </div>
      ),
    },
    {
      title: 'Typed and SSR-safe',
      text: 'TypeScript types included. Works with the Next.js App Router.',
      run: () => toast.success('Fully typed', { description: 'toast(title: ReactNode, options?: ToastOptions)' }),
      preview: (
        <Code
          className="rounded-xl bg-white px-3 py-2 text-[11px] leading-5 dark:bg-neutral-800"
          code={`toast.success(\n  'Saved',\n  { duration: 3000 }\n)`}
        />
      ),
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {features.map((f) => (
        <button
          key={f.title}
          type="button"
          onClick={f.run}
          className="group flex cursor-pointer flex-col rounded-3xl border border-neutral-200 bg-white p-2 text-left transition-all hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_12px_32px_rgb(0_0_0/0.07)] dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-700"
        >
          <div className="flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-neutral-50 px-4 dark:bg-neutral-950/60">
            {f.preview}
          </div>
          <div className="px-3 pt-4 pb-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              {f.title}
              <span className="text-neutral-300 transition-all group-hover:translate-x-0.5 group-hover:text-blue-500 dark:text-neutral-600">
                <ArrowRightIcon />
              </span>
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">{f.text}</p>
          </div>
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ quick start */

function Step({ n, title, code }) {
  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 py-3 pr-2 pl-5">
        <span className="flex size-6 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">{n}</span>
        <h3 className="text-sm font-semibold">{title}</h3>
        <CopyButton text={code} className="ml-auto" />
      </div>
      <Code code={code} className="flex-1 border-t border-neutral-100 bg-neutral-50/60 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-950/40" />
    </Card>
  )
}

function Footer() {
  return (
    <footer className="border-t border-neutral-100 px-5 py-10 dark:border-neutral-900">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-neutral-500 sm:flex-row dark:text-neutral-400">
        <span className="flex items-center gap-2">
          <Logo size={18} />
          <span className="font-medium text-neutral-900 dark:text-white">tostack</span>· MIT licensed · Built by Prashik Sabale
        </span>
        <span className="flex items-center gap-5">
          <a href={DOCS_URL} className="inline-flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white">
            <BookIcon /> Docs
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white">
            <GitHubIcon /> GitHub
          </a>
        </span>
      </div>
    </footer>
  )
}

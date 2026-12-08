import { useEffect, useState, useSyncExternalStore } from 'react'
import { Toaster, toast } from 'tostack'
import { animatedIcons } from 'tostack/animated-icons'
import { DEMOS } from './demos.jsx'
import { UseCases } from './usage.jsx'
import { Hero } from './hero.jsx'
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
const DOCS_URL = '/docs/'

const POSITIONS = [
  ['top-left', 'top-center', 'top-right'],
  ['bottom-left', 'bottom-center', 'bottom-right'],
]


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

/* ------------------------------------------------------------------ code */

function formatGlass(glass) {
  const entries = Object.entries(glass).map(([key, value]) => `${key}: ${typeof value === 'string' ? `'${value}'` : value}`)
  return `{{ ${entries.join(', ')} }}`
}

function toasterCode({ position, theme, richColors, closeButton, expand, sound, glass, animated }) {
  const props = []
  if (animated) props.push('icons={animatedIcons}')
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
  const [animatedOn, setAnimatedOn] = useState(true)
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
${animatedOn ? "import { animatedIcons } from 'tostack/animated-icons'\n" : ''}import 'tostack/styles.css'

// once, near the root of your app
${toasterCode({ position, theme, richColors, closeButton, expand, sound: soundOn, glass, animated: animatedOn })}

// anywhere in your app
${demo.code}`

  return (
    <div className={cx(dark && 'dark', 'min-h-screen')}>
      <div className="relative min-h-screen bg-white font-sans text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
        <Nav dark={dark} onToggleTheme={() => setTheme(dark ? 'light' : 'dark')} />
        <Hero
          style={glassOn ? 'glass' : richColors ? 'rich' : 'plain'}
          onStyle={(s) => {
            setRichColors(s === 'rich')
            setGlassOn(s === 'glass')
          }}
          position={position}
          onPosition={setPosition}
          glass={{ blur, opacity, saturation, brightness, tint }}
        />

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
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-5">
                  {DEMOS.map((d) => (
                    <button
                      key={d.label}
                      type="button"
                      onClick={() => runDemo(d)}
                      className={cx(
                        'h-8 cursor-pointer truncate rounded-lg border px-2.5 text-[13px] font-medium transition-all active:scale-[0.97]',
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

              <div className="grid grid-cols-1 divide-y divide-neutral-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 dark:divide-neutral-800/80">
                <Group title="Position" hint={<code className="font-mono">{position}</code>}>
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
              </div>

              <Group title="Options">
                <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  <Switch label="Rich colors" hint="Tinted by type" checked={richColors} onChange={setRichColors} />
                  <Switch label="Close button" hint="On every toast" checked={closeButton} onChange={setCloseButton} />
                  <Switch label="Always expanded" hint="No stacking" checked={expand} onChange={setExpand} />
                  <Switch label="Sound" hint="A tone on each toast" checked={soundOn} onChange={setSoundOn} />
                  <Switch
                    label="Animated icons"
                    hint="Opt-in, from tostack/animated-icons"
                    checked={animatedOn}
                    onChange={setAnimatedOn}
                  />
                </div>
              </Group>
            </Card>

            <div className="flex flex-col">
              <CodeWindow title="App.jsx" code={code} fill>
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
          <GlassLab
            values={{ blur, opacity, saturation, brightness, tint }}
            onChange={(next) => {
              setBlur(next.blur)
              setOpacity(next.opacity)
              setSaturation(next.saturation)
              setBrightness(next.brightness)
              setTint(next.tint)
            }}
            glassOn={glassOn}
            onGlassOn={setGlassOn}
            onShow={() => {
              setDemo(DEMOS[2])
              toast.success('Event has been created', {
                description: 'Rendered on liquid glass',
                glass: { blur, opacity, saturation, brightness, tint },
              })
            }}
          />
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

        {/* ---------------------------------------------- quick start */}
        <Section
          id="start"
          eyebrow="Quick start"
          title="Up and running in a minute."
          subtitle="Three steps, no providers or context to wire up. Works the same in Vite, Next.js and anything else that runs React."
        >
          <QuickStart />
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

        <Footer />
      </div>

      {/* Fixed, fading blur along the bottom edge of the viewport */}
      <div aria-hidden="true" className="bottom-blur" />

      <Toaster
        position={position}
        theme={theme}
        richColors={richColors}
        closeButton={closeButton}
        icons={animatedOn ? animatedIcons : undefined}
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
  ['Quick start', '#start'],
  ['Use cases', '#usage'],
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
  const [menuOpen, setMenuOpen] = useState(false)

  // Close the menu on Escape, and if the window grows past the breakpoint.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    const media = window.matchMedia('(min-width: 1024px)')
    const onWide = () => media.matches && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    media.addEventListener('change', onWide)
    return () => {
      window.removeEventListener('keydown', onKey)
      media.removeEventListener('change', onWide)
    }
  }, [menuOpen])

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
          <Logo /> TostackUI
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
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 bg-white/70 text-neutral-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] transition-colors hover:bg-white lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:shadow-none dark:hover:bg-white/10"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {/* Below lg the section links live in a dropdown under the bar. */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className={cx(
            'mx-auto mt-2 max-w-4xl overflow-hidden rounded-2xl border border-neutral-200 bg-white/95 p-1.5 shadow-[0_16px_40px_-12px_rgb(15_23_42/0.25)] backdrop-blur-xl lg:hidden dark:border-neutral-800 dark:bg-neutral-900/95',
            floating && 'translate-y-3',
          )}
        >
          {[...NAV_LINKS, ['Docs', DOCS_URL]].map(([label, href]) => {
            const current = active === href.slice(1)
            return (
              <a
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                aria-current={current ? 'location' : undefined}
                className={cx(
                  'flex h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors',
                  current ? 'bg-neutral-100 text-neutral-900 dark:bg-white/10 dark:text-white' : 'text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-white/5',
                )}
              >
                {label}
              </a>
            )
          })}
        </div>
      )}
    </header>
  )
}

function Section({ id, eyebrow, title, subtitle, children }) {
  return (
    <section id={id} className="scroll-mt-20 px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-sm font-medium text-blue-600 dark:text-blue-400">{eyebrow}</p>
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
    <div className="flex flex-col gap-2.5 p-4 sm:px-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action ?? (hint && <span className="text-xs text-neutral-400">{hint}</span>)}
      </div>
      {children}
    </div>
  )
}

/** fill: stretch to the height of its column, the code area taking the spare room. */
function CodeWindow({ title, code, fill, children }) {
  return (
    <Card className={cx('overflow-hidden', fill && 'flex flex-1 flex-col')}>
      <div className="flex items-center gap-2 border-b border-neutral-100 py-1.5 pr-1.5 pl-4 dark:border-neutral-800">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          <span className="size-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          <span className="size-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        </span>
        <span className="ml-2 font-mono text-xs text-neutral-500">{title}</span>
        <CopyButton text={code} className="ml-auto" />
      </div>
      <Code code={code} className={cx('max-h-[460px] bg-neutral-50/60 p-4 dark:bg-neutral-950/40', fill && 'flex-1 lg:max-h-none')} />
      {children}
    </Card>
  )
}

/** A miniature screen: click a spot to move the toasts there. */
function PositionPicker({ value, onChange }) {
  return (
    <div className="aspect-[2/1] w-full max-w-56 rounded-xl border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex h-full flex-col justify-between">
        {POSITIONS.map((row) => (
          <div key={row[0]} className="flex justify-between gap-2">
            {row.map((p) => (
              <button
                key={p}
                type="button"
                aria-label={p}
                aria-pressed={p === value}
                onClick={() => onChange(p)}
                className={cx(
                  'h-3.5 w-full max-w-14 cursor-pointer rounded-md border transition-all',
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
  )
}

/* ------------------------------------------------------------ glass lab */

const GLASS_PRESETS = [
  { name: 'Smoke', values: { blur: 20, opacity: 0.35, saturation: 1.6, brightness: 0.92, tint: '#6e6e6e' } },
  { name: 'Frost', values: { blur: 28, opacity: 0.22, saturation: 1.8, brightness: 1.04, tint: '#94a3b8' } },
  { name: 'Midnight', values: { blur: 24, opacity: 0.55, saturation: 1.4, brightness: 0.85, tint: '#0f172a' } },
  { name: 'Clear', values: { blur: 8, opacity: 0.12, saturation: 1.2, brightness: 1, tint: '#6e6e6e' } },
]

const GLASS_TINTS = ['#6e6e6e', '#a3a3a3', '#404040', '#0a0a0a', '#94a3b8', '#0f172a']

const GLASS_SCENES = [
  ['soft', 'Soft'],
  ['dunes', 'Dunes'],
  ['page', 'Page'],
]

const sameGlass = (a, b) => Object.keys(b).every((key) => a[key] === b[key])

/**
 * Glass section: a stage with a backdrop you can swap (so the glass has something
 * to read), the live preview and its code on the left; presets and fine-tuning on the right.
 */
function GlassLab({ values, onChange, glassOn, onGlassOn, onShow }) {
  const [scene, setScene] = useState('soft')
  const set = (key) => (value) => onChange({ ...values, [key]: value })
  const code = `<Toaster glass=${formatGlass(values)} />`

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
      <Card className="flex flex-col overflow-hidden">
        <div className="relative isolate h-80 overflow-hidden sm:h-[380px] lg:h-auto lg:min-h-[380px] lg:flex-1">
          <GlassScene scene={scene} />

          <div
            role="radiogroup"
            aria-label="Backdrop"
            className="absolute top-3 left-3 z-10 flex rounded-full bg-black/35 p-1 text-xs font-medium text-white/75 ring-1 ring-white/15 backdrop-blur-md"
          >
            {GLASS_SCENES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={scene === id}
                onClick={() => setScene(id)}
                className={cx(
                  'h-7 cursor-pointer rounded-full px-3 transition-colors',
                  scene === id ? 'bg-white text-neutral-900' : 'hover:text-white',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="absolute inset-0 flex items-center justify-center p-5 pt-14">
            <GlassPreview glass={values} />
          </div>
        </div>

        <div className="flex items-start gap-2 border-t border-neutral-100 py-2 pr-2 pl-4 dark:border-neutral-800">
          <Code code={code} className="min-w-0 flex-1 py-1.5 text-[12px] leading-5 break-words whitespace-pre-wrap" />
          <CopyButton text={code} />
        </div>
      </Card>

      <Card className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800/80">
        <Group title="Presets">
          <div className="grid grid-cols-4 gap-1.5">
            {GLASS_PRESETS.map((preset) => {
              const active = sameGlass(values, preset.values)
              return (
                <button
                  key={preset.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(preset.values)}
                  className={cx(
                    'flex h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border text-xs font-medium transition-all active:scale-[0.97]',
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-500/10 dark:text-blue-300'
                      : 'border-neutral-200 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800',
                  )}
                >
                  <span
                    className="size-4 rounded-full ring-1 ring-black/10 dark:ring-white/15"
                    style={{ background: `color-mix(in srgb, ${preset.values.tint} ${50 + preset.values.opacity * 50}%, white)` }}
                  />
                  {preset.name}
                </button>
              )
            })}
          </div>
        </Group>

        <Group title="Tune">
          <div className="flex flex-col gap-3">
            <Slider label="Blur" value={values.blur} min={0} max={40} step={1} unit="px" onChange={set('blur')} />
            <Slider label="Opacity" value={values.opacity} min={0} max={1} step={0.05} onChange={set('opacity')} />
            <Slider label="Saturation" value={values.saturation} min={1} max={3} step={0.1} onChange={set('saturation')} />
            <Slider label="Brightness" value={values.brightness} min={0.5} max={1.5} step={0.02} onChange={set('brightness')} />
          </div>
        </Group>

        <Group title="Tint" hint={<code className="font-mono">{values.tint}</code>}>
          <div className="flex flex-wrap items-center gap-2">
            {GLASS_TINTS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Tint ${color}`}
                aria-pressed={values.tint === color}
                onClick={() => set('tint')(color)}
                className={cx(
                  'size-7 cursor-pointer rounded-full ring-offset-2 transition-transform hover:scale-110 dark:ring-offset-neutral-900',
                  values.tint === color ? 'ring-2 ring-blue-600' : 'ring-1 ring-black/10 dark:ring-white/15',
                )}
                style={{ background: color }}
              />
            ))}
            <label
              className="relative flex size-7 cursor-pointer items-center justify-center rounded-full border border-dashed border-neutral-300 text-neutral-500 transition-colors hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-400 dark:hover:text-white"
              title="Custom colour"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              <span className="sr-only">Custom tint</span>
              <input type="color" value={values.tint} onChange={(e) => set('tint')(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
            </label>
          </div>
        </Group>

        <div className="mt-auto flex flex-col gap-3 p-4 sm:px-5">
          <Switch label="Glass for every toast" hint="Use these settings in the playground" checked={glassOn} onChange={onGlassOn} />
          <Button variant="primary" onClick={onShow} className="w-full">
            <SparkIcon /> Show a glass toast
          </Button>
        </div>
      </Card>
    </div>
  )
}

/** The backdrop behind the preview: something colourful, busy or calm for the glass to read. */
function GlassScene({ scene }) {
  if (scene === 'dunes') return <DuneScene className="absolute inset-0" />
  if (scene === 'page') {
    // A plain document behind the toast: the blur shows on the text.
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-neutral-100 px-8 pt-16 dark:bg-neutral-900">
        <p className="text-4xl leading-tight font-semibold tracking-tight text-neutral-900 sm:text-5xl dark:text-white">
          Glass that reads the room.
        </p>
        <div className="mt-6 flex max-w-md flex-col gap-2.5">
          {[100, 92, 96, 70, 88, 60, 0, 94, 100, 84, 97, 76, 90, 55].map((width, i) => (
            <span key={i} className={cx('h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700', width === 0 && 'invisible')} style={{ width: `${width}%` }} />
          ))}
        </div>
      </div>
    )
  }
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-linear-to-br from-neutral-300 via-neutral-400 to-neutral-600 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-950">
      <div className="glass-drift absolute -top-16 -left-10 size-72 rounded-full bg-white/50 blur-3xl dark:bg-white/15" />
      <div className="glass-drift absolute -right-10 -bottom-20 size-80 rounded-full bg-neutral-900/40 blur-3xl [animation-delay:-7s]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.18)_1px,transparent_1px)] bg-size-[22px_22px]" />
    </div>
  )
}

/** A small stack of glass toasts, styled live from the sliders. */
function GlassPreview({ glass }) {
  const filter = `blur(${glass.blur}px) saturate(${glass.saturation * 100}%) brightness(${glass.brightness * 100}%)`
  const surface = {
    background: `color-mix(in srgb, ${glass.tint} ${glass.opacity * 100}%, transparent)`,
    backdropFilter: filter,
    WebkitBackdropFilter: filter,
  }
  const card =
    'rounded-[20px] text-white shadow-[inset_0_1px_1px_rgb(255_255_255/0.45),inset_0_-1px_1px_rgb(255_255_255/0.12),0_16px_40px_rgb(0_0_0/0.25)] ring-1 ring-white/35'

  return (
    <div className="relative w-full max-w-sm">
      <div aria-hidden="true" className={cx(card, 'absolute inset-x-4 -top-3 h-12 opacity-70')} style={surface} />
      <div className={cx(card, 'relative flex items-center gap-3 p-4 text-[13px]')} style={surface}>
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900">
          <svg width="12" height="12" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="flex min-w-0 flex-col [text-shadow:0_1px_2px_rgb(0_0_0/0.2)]">
          <span className="font-medium">Event has been created</span>
          <span className="text-white/70">Monday, January 3rd at 6:00pm</span>
        </span>
        <span className="ml-auto shrink-0 rounded-md bg-white px-2 py-1 text-xs font-medium text-neutral-900">Undo</span>
      </div>
    </div>
  )
}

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

const INSTALL = {
  npm: 'npm install tostack',
  pnpm: 'pnpm add tostack',
  yarn: 'yarn add tostack',
  bun: 'bun add tostack',
}

const SETUP = {
  Vite: {
    file: 'src/main.jsx',
    code: `import { createRoot } from 'react-dom/client'
import { Toaster } from 'tostack'
import 'tostack/styles.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Toaster />
  </>,
)`,
  },
  'Next.js': {
    file: 'app/layout.tsx',
    code: `import { Toaster } from 'tostack'
import 'tostack/styles.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}`,
  },
}

const USE_CODE = `import { toast } from 'tostack'

export function SaveButton() {
  return (
    <button onClick={() => toast.success('Saved!')}>
      Save
    </button>
  )
}`

/** Three numbered steps down a timeline: text on the left, the code to paste on the right. */
function QuickStart() {
  const [manager, setManager] = useState('npm')
  const [framework, setFramework] = useState('Vite')
  const setup = SETUP[framework]

  return (
    <div className="mx-auto max-w-5xl">
      <ol className="flex flex-col">
        <QuickStep n={1} title="Install the package" text="One package. React is its only peer dependency.">
          <CodePanel tabs={Object.keys(INSTALL)} tab={manager} onTab={setManager} label="Package manager" copy={INSTALL[manager]}>
            <Code code={`$ ${INSTALL[manager]}`} className="px-4 py-3.5" />
          </CodePanel>
        </QuickStep>

        <QuickStep
          n={2}
          title="Add the Toaster once"
          text={
            <>
              Put it near the root, next to your app. With the Next.js App Router it goes straight into <code className="font-mono text-[13px]">layout</code>.
            </>
          }
        >
          <CodePanel tabs={Object.keys(SETUP)} tab={framework} onTab={setFramework} label="Framework" file={setup.file} copy={setup.code}>
            <Code code={setup.code} className="px-4 py-3.5" />
          </CodePanel>
        </QuickStep>

        <QuickStep n={3} title="Call toast() anywhere" text="From a component, an event handler or a plain function. No hooks needed." last>
          <CodePanel file="SaveButton.jsx" copy={USE_CODE}>
            <Code code={USE_CODE} className="px-4 py-3.5" />
            <div className="flex items-center justify-between gap-3 border-t border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">This toast is live on this page.</span>
              <Button size="sm" variant="primary" onClick={() => toast.success('Saved!')}>
                <BellIcon /> Run it
              </Button>
            </div>
          </CodePanel>
        </QuickStep>
      </ol>

      <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-neutral-200 px-5 py-4 text-sm sm:flex-row dark:border-neutral-800">
        <p className="text-neutral-600 dark:text-neutral-300">That is the whole setup. Positions, themes, glass and sound are all props.</p>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" href="#playground">
            Open the playground
          </Button>
          <Button size="sm" href={DOCS_URL}>
            <BookIcon /> Read the docs
          </Button>
        </div>
      </div>
    </div>
  )
}

function QuickStep({ n, title, text, last, children }) {
  return (
    <li className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 lg:grid-cols-[2rem_minmax(0,17rem)_minmax(0,1fr)] lg:gap-x-8">
      {/* The number, and the line down to the next one. */}
      <div className="flex flex-col items-center">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-sm font-semibold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
          {n}
        </span>
        {!last && <span aria-hidden="true" className="w-px flex-1 bg-linear-to-b from-blue-200 to-neutral-200 dark:from-blue-500/30 dark:to-neutral-800" />}
      </div>
      <div className="pt-1 pb-4 lg:pb-0">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{text}</p>
      </div>
      <div className={cx('col-start-2 lg:col-start-3', !last && 'pb-10')}>{children}</div>
    </li>
  )
}

/** A code card with optional tabs (package manager, framework) and a file name. */
function CodePanel({ tabs, tab, onTab, label, file, copy, children }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-1 border-b border-neutral-100 py-1.5 pr-1.5 pl-2 dark:border-neutral-800">
        {tabs ? (
          <div role="radiogroup" aria-label={label} className="flex gap-0.5">
            {tabs.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={t === tab}
                onClick={() => onTab(t)}
                className={cx(
                  'h-7 cursor-pointer rounded-lg px-2.5 text-xs font-medium transition-colors',
                  t === tab
                    ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
                )}
              >
                {t}
              </button>
            ))}
          </div>
        ) : null}
        {file && <span className={cx('font-mono text-xs text-neutral-500', tabs ? 'ml-auto pr-1' : 'pl-2')}>{file}</span>}
        <CopyButton text={copy} className={cx(!(tabs && file) && 'ml-auto')} />
      </div>
      <div className="bg-neutral-50/60 dark:bg-neutral-950/40">{children}</div>
    </Card>
  )
}

function Footer() {
  return (
    <footer className="border-t border-neutral-100 px-5 py-10 dark:border-neutral-900">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-neutral-500 sm:flex-row dark:text-neutral-400">
        <span className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
          <span className="flex items-center gap-2">
            <Logo size={18} />
            <span className="font-medium text-neutral-900 dark:text-white">TostackUI</span>
          </span>
          <span>
            <span className="max-sm:hidden">· </span>MIT licensed · Built by Prashik Sabale
          </span>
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

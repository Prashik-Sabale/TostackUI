import { useEffect, useState } from 'react'
import { Toaster, toast, useToasts } from 'tostack'
import { animatedIcons } from 'tostack/animated-icons'
import { simulateUpload, wait } from '../demos.jsx'
import { Code, CopyButton, GitHubIcon, Logo, MoonIcon, SunIcon } from '../ui.jsx'

/* The documentation page: one long page, a sidebar of its sections, and a Run
   button on every example that fires the real toast. */

const cx = (...classes) => classes.filter(Boolean).join(' ')
const GITHUB_URL = 'https://github.com/Prashik-Sabale/TostackUI'

/* ------------------------------------------------------------ the sections */

const NAV = [
  {
    group: 'Getting started',
    items: [
      ['introduction', 'Introduction'],
      ['installation', 'Installation'],
      ['quick-start', 'Quick start'],
    ],
  },
  {
    group: 'Toasts',
    items: [
      ['types', 'Types'],
      ['options', 'Options'],
      ['updating', 'Updating a toast'],
      ['promise', 'Promises'],
      ['progress', 'Progress'],
      ['actions', 'Action & cancel'],
      ['custom', 'Custom toasts'],
      ['dismissing', 'Dismissing'],
    ],
  },
  {
    group: 'Toaster',
    items: [
      ['toaster', 'Toaster props'],
      ['positions', 'Positions'],
    ],
  },
  {
    group: 'Features',
    items: [
      ['glass', 'Liquid glass'],
      ['sound', 'Sound'],
      ['styling', 'Styling'],
      ['use-toasts', 'useToasts()'],
    ],
  },
  {
    group: 'Guides',
    items: [
      ['nextjs', 'Next.js'],
      ['typescript', 'TypeScript'],
      ['accessibility', 'Accessibility'],
      ['faq', 'FAQ'],
      ['license', 'License'],
    ],
  },
]
const ALL_IDS = NAV.flatMap((group) => group.items.map(([id]) => id))
const TITLES = Object.fromEntries(NAV.flatMap((group) => group.items))

/* ------------------------------------------------------------------- hooks */

/** The id of the last section whose heading has scrolled up under the header. */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  const key = ids.join(',')
  useEffect(() => {
    const list = key.split(',')
    let frame = 0
    const update = () => {
      frame = 0
      let current = list[0]
      for (const id of list) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= 140) current = id
      }
      // At the very bottom, the last sections may never reach the top: pick the last one.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = list.at(-1)
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [key])
  return active
}

/* ------------------------------------------------------------------- page */

export function Docs() {
  // Light by default, like the landing page; the header button switches.
  const [dark, setDark] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const active = useActiveSection(ALL_IDS)

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event) => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className={cx(dark && 'dark', 'min-h-screen')}>
      <div className="min-h-screen bg-white font-sans text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
        <Header dark={dark} onToggleTheme={() => setDark(!dark)} />

        {/* Mobile: a bar with the current section that opens the menu. */}
        <div className="sticky top-14 z-30 border-b border-neutral-200/70 bg-white/85 px-4 backdrop-blur-md lg:hidden dark:border-neutral-800/70 dark:bg-neutral-950/85">
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-full cursor-pointer items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300"
          >
            <MenuIcon />
            <span className="text-neutral-400">Docs</span>
            <span className="text-neutral-300 dark:text-neutral-600">/</span>
            <span className="truncate font-medium text-neutral-900 dark:text-white">{TITLES[active]}</span>
          </button>
        </div>

        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Documentation menu">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-neutral-950/30 backdrop-blur-sm"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto border-r border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-neutral-950">
              <div className="mb-6 flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold">
                  <Logo size={20} /> TostackUI
                </span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <CloseIcon />
                </button>
              </div>
              <SidebarLinks active={active} onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>
        )}

        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:px-6 xl:grid-cols-[240px_minmax(0,1fr)_220px]">
          <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto py-8 pr-2 [scrollbar-color:transparent_transparent] [scrollbar-width:thin] hover:[scrollbar-color:rgb(163_163_163/0.5)_transparent] lg:block">
            <SidebarLinks active={active} />
          </aside>

          <main className="min-w-0 px-5 pt-8 pb-24 sm:px-8 lg:px-0 lg:pt-10">
            <article className="mx-auto max-w-3xl">
              <Content />
              <PageFooter />
            </article>
          </main>

          <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] py-10 xl:block">
            <QuickPanel />
          </aside>
        </div>

        <Toaster theme={dark ? 'dark' : 'light'} icons={animatedIcons} />
      </div>
    </div>
  )
}

function Header({ dark, onToggleTheme }) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-neutral-200/70 bg-white/80 backdrop-blur-xl dark:border-neutral-800/70 dark:bg-neutral-950/80">
      <div className="mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:px-6">
        <a href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <Logo /> TostackUI
        </a>
        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          Docs
        </span>
        <span className="rounded-full border border-neutral-200 px-1.5 py-px text-[11px] font-medium text-neutral-500 max-sm:hidden dark:border-neutral-700">
          v0.2
        </span>

        <nav className="ml-auto flex items-center gap-1.5 text-[13px] font-medium">
          <a
            href="/"
            className="hidden rounded-full px-3 py-1.5 text-neutral-500 transition-colors hover:text-neutral-900 sm:inline-flex dark:text-neutral-400 dark:hover:text-white"
          >
            Playground
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 transition-colors hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
          >
            <GitHubIcon /> <span className="hidden sm:inline">GitHub</span>
          </a>
          <button
            type="button"
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={onToggleTheme}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
        </nav>
      </div>
    </header>
  )
}

function SidebarLinks({ active, onNavigate }) {
  return (
    <nav aria-label="Documentation" className="flex flex-col gap-6 text-sm">
      {NAV.map(({ group, items }) => (
        <div key={group}>
          <p className="mb-2 px-3 text-xs font-semibold tracking-wide text-neutral-400 uppercase dark:text-neutral-500">{group}</p>
          <ul className="flex flex-col gap-0.5">
            {items.map(([id, label]) => {
              const current = active === id
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={onNavigate}
                    aria-current={current ? 'location' : undefined}
                    className={cx(
                      'relative block rounded-lg px-3 py-1.5 transition-colors',
                      current
                        ? 'bg-blue-50 font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white',
                    )}
                  >
                    {label}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/** Right rail on wide screens: a few toasts to fire while reading. */
function QuickPanel() {
  const toasts = useToasts()
  const shown = toasts.filter((t) => !t.dismissed).length
  return (
    <div className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase dark:text-neutral-500">Try one</p>
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {[
          ['Default', () => toast('Event has been created')],
          ['Success', () => toast.success('Changes saved')],
          ['Error', () => toast.error('Something went wrong')],
          ['Promise', () => toast.promise(wait(1500), { loading: 'Saving…', success: 'Saved', error: 'Failed' })],
          ['Glass', () => toast('Liquid glass', { glass: true, description: 'Blur, tint and a bright rim' })],
          ['Upload', () => simulateUpload('report.pdf')],
        ].map(([label, run]) => (
          <button
            key={label}
            type="button"
            onClick={run}
            className="h-8 cursor-pointer rounded-lg border border-neutral-200 text-xs font-medium transition-colors hover:bg-neutral-50 active:scale-[0.97] dark:border-neutral-800 dark:hover:bg-neutral-900"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
        <span>
          On screen: <span className="font-medium text-neutral-900 tabular-nums dark:text-white">{shown}</span>
        </span>
        <button type="button" onClick={() => toast.dismiss()} className="cursor-pointer hover:text-neutral-900 dark:hover:text-white">
          Dismiss all
        </button>
      </div>
    </div>
  )
}

function PageFooter() {
  return (
    <footer className="mt-20 flex flex-col gap-3 border-t border-neutral-200 pt-6 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:text-neutral-400">
      <span className="flex items-center gap-2">
        <Logo size={16} /> TostackUI · MIT licensed · Built by Prashik Sabale
      </span>
      <a
        href={`${GITHUB_URL}/issues`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white"
      >
        <GitHubIcon /> Found a problem? Open an issue
      </a>
    </footer>
  )
}

/* -------------------------------------------------------- building blocks */

function Section({ id, title, lead, children }) {
  return (
    <section id={id} className="scroll-mt-28 border-b border-neutral-100 py-10 first:pt-0 last:border-0 lg:scroll-mt-20 dark:border-neutral-900">
      <h2 className="group flex items-center gap-2 text-2xl font-semibold tracking-tight">
        {title}
        <a
          href={`#${id}`}
          aria-label={`Link to ${title}`}
          className="text-neutral-300 opacity-0 transition-opacity group-hover:opacity-100 hover:text-blue-500 focus-visible:opacity-100 dark:text-neutral-600"
        >
          #
        </a>
      </h2>
      {lead && <p className="mt-2 text-[15px] leading-7 text-neutral-600 dark:text-neutral-400">{lead}</p>}
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  )
}

const P = ({ children }) => <p className="text-[15px] leading-7 text-neutral-600 dark:text-neutral-400">{children}</p>

/** Inline code. */
const C = ({ children }) => (
  <code className="rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-mono text-[0.85em] text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
    {children}
  </code>
)

/** A code block with a title bar, a copy button and, optionally, a Run button. */
function Example({ code, title, run, runLabel = 'Run' }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/80 py-1.5 pr-1.5 pl-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <span className="truncate font-mono text-xs text-neutral-500">{title ?? 'App.jsx'}</span>
        <span className="ml-auto flex items-center gap-1">
          {run && <RunButton onClick={run}>{runLabel}</RunButton>}
          <CopyButton text={code} />
        </span>
      </div>
      <Code code={code} className="bg-white px-4 py-3.5 dark:bg-neutral-950" />
    </div>
  )
}

function RunButton({ onClick, children = 'Run' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 pr-2.5 pl-2 text-xs font-medium text-white transition-all hover:bg-neutral-700 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
    >
      <PlayIcon /> {children}
    </button>
  )
}

/** A row of buttons that each fire a toast. */
function TryRow({ items }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(([label, run]) => (
        <button
          key={label}
          type="button"
          onClick={run}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 text-[13px] font-medium shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-all hover:bg-neutral-50 active:scale-[0.97] dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800"
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** Props / options table. Rows: [name, type, default, description]. */
function PropTable({ rows, first = 'Prop' }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
      <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
        <thead className="bg-neutral-50/80 text-xs text-neutral-500 dark:bg-neutral-900/60 dark:text-neutral-400">
          <tr>
            {[first, 'Type', 'Default', 'Description'].map((heading) => (
              <th key={heading} className="px-4 py-2.5 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, type, fallback, description]) => (
            <tr key={name} className="border-t border-neutral-100 align-top dark:border-neutral-800">
              <td className="px-4 py-3 font-mono text-[12.5px] font-medium whitespace-nowrap text-blue-700 dark:text-sky-400">{name}</td>
              <td className="px-4 py-3 font-mono text-[12px] text-violet-700 dark:text-violet-300">{type}</td>
              <td className="px-4 py-3 font-mono text-[12px] whitespace-nowrap text-neutral-500">{fallback}</td>
              <td className="px-4 py-3 leading-relaxed text-neutral-600 dark:text-neutral-400">{description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const CALLOUT = {
  note: ['Note', 'border-blue-200 bg-blue-50/60 dark:border-blue-500/20 dark:bg-blue-500/5', 'text-blue-700 dark:text-blue-300'],
  tip: ['Tip', 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/20 dark:bg-emerald-500/5', 'text-emerald-700 dark:text-emerald-300'],
  warn: ['Heads up', 'border-amber-200 bg-amber-50/60 dark:border-amber-500/20 dark:bg-amber-500/5', 'text-amber-700 dark:text-amber-300'],
}
function Callout({ tone = 'note', children }) {
  const [label, box, heading] = CALLOUT[tone]
  return (
    <div className={cx('rounded-2xl border px-4 py-3 text-[14px] leading-6 text-neutral-700 dark:text-neutral-300', box)}>
      <span className={cx('mr-1.5 font-semibold', heading)}>{label}:</span>
      {children}
    </div>
  )
}

const INSTALL = {
  npm: 'npm install tostack',
  pnpm: 'pnpm add tostack',
  yarn: 'yarn add tostack',
  bun: 'bun add tostack',
}
function InstallTabs() {
  const [manager, setManager] = useState('npm')
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center gap-1 border-b border-neutral-200 bg-neutral-50/80 py-1.5 pr-1.5 pl-2 dark:border-neutral-800 dark:bg-neutral-900/60">
        {Object.keys(INSTALL).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={manager === name}
            onClick={() => setManager(name)}
            className={cx(
              'h-7 cursor-pointer rounded-lg px-2.5 font-mono text-xs transition-colors',
              manager === name
                ? 'bg-white font-medium text-neutral-900 shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-neutral-800 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white',
            )}
          >
            {name}
          </button>
        ))}
        <CopyButton text={INSTALL[manager]} className="ml-auto" />
      </div>
      <pre className="overflow-x-auto bg-white px-4 py-3.5 font-mono text-[13px] dark:bg-neutral-950">
        <span className="text-neutral-400 select-none">$ </span>
        {INSTALL[manager]}
      </pre>
    </div>
  )
}

function Faq({ q, children }) {
  return (
    <details className="group rounded-2xl border border-neutral-200 px-4 open:pb-4 dark:border-neutral-800">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
        {q}
        <span className="text-neutral-400 transition-transform group-open:rotate-45">
          <PlusIcon />
        </span>
      </summary>
      <div className="text-[14px] leading-6 text-neutral-600 dark:text-neutral-400">{children}</div>
    </details>
  )
}

/* ---------------------------------------------------------------- content */

function Content() {
  return (
    <>
      <header className="mb-10">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Documentation</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">TostackUI</h1>
        <p className="mt-4 text-lg leading-8 text-neutral-600 dark:text-neutral-400">
          A lightweight toast library for React. Toasts stack, expand on hover and swipe away, with promise and
          progress toasts, liquid glass and sound built in. Every example on this page has a Run button, so you can see
          the toast before you copy the code.
        </p>
        <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
          On npm it is published as <C>tostack</C>, which is the name you install and import.
        </p>
      </header>

      <Section id="introduction" title="Introduction">
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ['Stacked', 'Toasts pile into a neat stack and fan out on hover or Alt+T.'],
            ['Promise & progress', 'One toast from loading to done, with a progress bar if you want one.'],
            ['Liquid glass', 'An opt-in frosted look with a bright rim and coloured light.'],
            ['Sound', 'An optional tone when a toast appears, or your own file.'],
            ['Accessible', 'A labelled live region, keyboard focus and reduced-motion support.'],
            ['Small', 'No dependencies, TypeScript types and Next.js ready.'],
          ].map(([title, text]) => (
            <li key={title} className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
              <p className="text-sm font-semibold">{title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">{text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="installation" title="Installation" lead="Needs react and react-dom 18 or newer. TypeScript types are included.">
        <InstallTabs />
      </Section>

      <Section
        id="quick-start"
        title="Quick start"
        lead="Import the stylesheet once, put one <Toaster /> near the root of your app, and call toast() from anywhere."
      >
        <Example
          run={() => toast.success('Event has been created')}
          code={`import { Toaster, toast } from 'tostack'
import 'tostack/styles.css'

export function App() {
  return (
    <>
      <button onClick={() => toast.success('Event has been created')}>
        Create
      </button>
      <Toaster />
    </>
  )
}`}
        />
        <Callout>
          Mount <C>{'<Toaster />'}</C> once. Every Toaster shows every toast, so two of them would show each toast
          twice. <C>toast()</C> works from any file, even outside React components.
        </Callout>
      </Section>

      <Section id="types" title="Types" lead="A plain toast and five typed ones. Each type has its own icon.">
        <TryRow
          items={[
            ['Default', () => toast('Event has been created')],
            ['Success', () => toast.success('Event has been created')],
            ['Info', () => toast.info('Be there 10 minutes early')],
            ['Warning', () => toast.warning('Start time is before 8am')],
            ['Error', () => toast.error('Event has not been created')],
            ['Loading', () => toast.loading('Saving changes…', { duration: 2500 })],
          ]}
        />
        <Example
          code={`toast('Event has been created')
toast.success('Event has been created')
toast.info('Be there 10 minutes early')
toast.warning('Start time is before 8am')
toast.error('Event has not been created')
toast.loading('Saving changes…')`}
        />
        <P>
          Add <C>richColors</C> (on the Toaster or one toast) to tint success, info, warning and error toasts in their
          colour.
        </P>
        <TryRow
          items={[
            ['Rich success', () => toast.success('Payment received', { richColors: true })],
            ['Rich info', () => toast.info('New version available', { richColors: true })],
            ['Rich warning', () => toast.warning('Storage almost full', { richColors: true })],
            ['Rich error', () => toast.error('Card declined', { richColors: true })],
          ]}
        />
      </Section>

      <Section id="options" title="Options" lead="Every toast function takes the title and an options object, and returns the toast's id.">
        <Example
          run={() =>
            toast('Event has been created', {
              description: 'Monday, January 3rd at 6:00pm',
              duration: 6000,
              closeButton: true,
            })
          }
          code={`toast('Event has been created', {
  description: 'Monday, January 3rd at 6:00pm',
  duration: 6000,
  closeButton: true,
})`}
        />
        <PropTable
          first="Option"
          rows={[
            ['id', 'string | number', 'auto', 'Reuse an id to update an existing toast.'],
            ['description', 'ReactNode', '—', 'Second line of text.'],
            ['duration', 'number', '4000', 'ms before closing; Infinity keeps it open.'],
            ['icon', 'ReactNode', 'by type', 'Custom icon; null hides it.'],
            ['action', '{ label, onClick } | JSX', '—', 'Main button. See Action & cancel.'],
            ['cancel', '{ label, onClick } | JSX', '—', 'Secondary button that closes the toast.'],
            ['closeButton', 'boolean', 'false', 'Show the × button.'],
            ['richColors', 'boolean', 'false', "Tint the toast with its type's colour."],
            ['glass', 'boolean | GlassOptions', 'false', 'Liquid glass look. See Liquid glass.'],
            ['dismissible', 'boolean', 'true', 'Allow closing by swipe and the close button.'],
            ['position', 'ToastPosition', 'Toaster', 'Show this toast at another position.'],
            ['sound', 'boolean | string | { src, volume }', 'Toaster', 'Sound for this toast; false silences it.'],
            ['progress', 'number', '—', '0–100: a progress bar along the bottom.'],
            ['className / style', 'string / CSSProperties', '—', 'Extra classes or inline styles.'],
            ['onDismiss', '(toast) => void', '—', 'Called when closed by the user or toast.dismiss.'],
            ['onAutoClose', '(toast) => void', '—', 'Called when the timer closes it.'],
          ]}
        />
      </Section>

      <Section
        id="updating"
        title="Updating a toast"
        lead="Call any toast function with the id of a toast that is on screen and it changes in place, without a new entry animation."
      >
        <Example
          run={() => {
            const id = toast.loading('Saving changes…')
            setTimeout(() => toast.success('Changes saved', { id }), 1500)
          }}
          code={`const id = toast.loading('Saving changes…')

await save()
toast.success('Changes saved', { id })`}
        />
      </Section>

      <Section
        id="promise"
        title="Promises"
        lead="toast.promise shows a loading toast and turns it into success or error when the promise settles."
      >
        <Example
          run={() =>
            toast.promise(wait(2000), {
              loading: 'Uploading…',
              success: (data) => `${data.name} has been uploaded`,
              error: 'Upload failed',
            })
          }
          code={`toast.promise(uploadFile(), {
  loading: 'Uploading…',
  success: (data) => \`\${data.name} has been uploaded\`,
  error: (error) => \`Upload failed: \${error.message}\`,
})`}
        />
        <TryRow
          items={[
            [
              'Run: promise fails',
              () =>
                toast.promise(wait(2000, true), {
                  loading: 'Uploading…',
                  error: (error) => `Upload failed: ${error.message}`,
                }),
            ],
          ]}
        />
        <P>
          <C>success</C> and <C>error</C> can be a value or a function of the result. Return <C>null</C> to just close the
          toast. You can pass a function that returns a promise instead of the promise itself.
        </P>
        <Callout>If the user closes the loading toast before the promise settles, no success or error toast is shown.</Callout>
      </Section>

      <Section
        id="progress"
        title="Progress"
        lead="Pass progress (0–100) to draw a thin bar along the bottom of the toast. Update it by calling again with the same id."
      >
        <Example
          run={() => simulateUpload('report.pdf')}
          code={`const id = toast.loading('Uploading report.pdf', { progress: 0 })

upload.on('progress', (percent) => {
  toast.loading('Uploading report.pdf', { id, progress: percent })
})

// no progress here, so the bar goes away
toast.success('report.pdf uploaded', { id })`}
        />
        <P>
          The bar sits inside the toast's padding, so the toast never changes height. It only lasts for the call that
          sets it: an update without <C>progress</C> removes it.
        </P>
      </Section>

      <Section id="actions" title="Action & cancel" lead="Up to two buttons per toast. Both close the toast after their onClick runs.">
        <Example
          run={() =>
            toast('File moved to trash', {
              action: { label: 'Undo', onClick: () => toast.success('File restored') },
              cancel: { label: 'Dismiss' },
            })
          }
          code={`toast('File moved to trash', {
  action: { label: 'Undo', onClick: () => restore() },
  cancel: { label: 'Dismiss' },
})`}
        />
        <Callout tone="tip">
          Call <C>event.preventDefault()</C> inside <C>onClick</C> to keep the toast open. You can also pass your own JSX
          instead of <C>{'{ label, onClick }'}</C>.
        </Callout>
      </Section>

      <Section id="custom" title="Custom toasts" lead="toast.custom renders your own JSX in the stack. It keeps the stacking, swiping and timers, but none of the default styling.">
        <Example
          run={() =>
            toast.custom((id) => (
              <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-linear-to-r from-blue-600 to-violet-600 p-4 text-sm text-white shadow-lg">
                <span>A fully custom toast</span>
                <button
                  type="button"
                  className="cursor-pointer rounded-md bg-white/20 px-2 py-1 text-xs hover:bg-white/30"
                  onClick={() => toast.dismiss(id)}
                >
                  Close
                </button>
              </div>
            ))
          }
          code={`toast.custom((id) => (
  <MyToast onClose={() => toast.dismiss(id)} />
))`}
        />
        <P>
          Pass <C>glass: true</C> to put your JSX on liquid glass. Keep its background transparent so the glass shows
          through.
        </P>
        <Example
          run={() =>
            toast.custom(
              (id) => (
                <div className="flex w-full items-center gap-3 p-4 text-sm">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15">✨</span>
                  <span className="min-w-0 flex-1 font-medium">Your own JSX, on glass</span>
                  <button
                    type="button"
                    className="cursor-pointer rounded-md bg-white/15 px-2 py-1 text-xs hover:bg-white/25"
                    onClick={() => toast.dismiss(id)}
                  >
                    Close
                  </button>
                </div>
              ),
              { glass: true },
            )
          }
          code={`toast.custom((id) => <MyToast id={id} />, { glass: true })`}
        />
      </Section>

      <Section id="dismissing" title="Dismissing">
        <Example
          run={() => {
            toast('One')
            toast('Two')
            toast('Three')
            setTimeout(() => toast.dismiss(), 1200)
          }}
          runLabel="Run: show 3, close all"
          code={`const id = toast('Uploading…', { duration: Infinity })

toast.dismiss(id)  // one toast
toast.dismiss()    // every toast`}
        />
        <P>
          Toasts also close by their timer, by swipe toward the edge they sit on, or with the close button.{' '}
          <C>onDismiss</C> runs when the user or <C>toast.dismiss</C> closes a toast; <C>onAutoClose</C> runs when the
          timer does.
        </P>
      </Section>

      <Section id="toaster" title="Toaster props" lead="Settings for every toast. A toast's own options win over these.">
        <Example code={`<Toaster position="top-center" theme="system" richColors closeButton />`} title="layout.jsx" />
        <PropTable
          rows={[
            ['position', 'ToastPosition', "'bottom-right'", 'Where toasts appear. See Positions.'],
            ['theme', "'light' | 'dark' | 'system'", "'light'", 'Colour theme; system follows the OS.'],
            ['richColors', 'boolean', 'false', 'Coloured success / info / warning / error toasts.'],
            ['glass', 'boolean | GlassOptions', 'false', 'Liquid glass toasts.'],
            ['expand', 'boolean', 'false', 'Always expanded instead of stacked.'],
            ['closeButton', 'boolean', 'false', 'Close button on every toast.'],
            ['visibleToasts', 'number', '3', 'How many toasts are visible at once.'],
            ['duration', 'number', '4000', 'Default duration in ms.'],
            ['gap', 'number', '14', 'Space between expanded toasts in px.'],
            ['offset', 'number | string', '32', 'Distance from the screen edge.'],
            ['mobileOffset', 'number | string', '16', 'Distance from the edge on screens up to 600px wide.'],
            ['hotkey', 'string[]', "['altKey', 'KeyT']", 'Keys that focus and expand the toasts; [] turns it off.'],
            ['icons', 'Partial<Record<type | "close", ReactNode>>', '—', 'Replace the icon of a type or the close button. Animated set: tostack/animated-icons.'],
            ['sound', 'boolean | string | { src, volume }', 'false', 'Play a sound when a toast appears.'],
            ['toastOptions', 'object', '{}', 'Defaults for every toast: className, style, duration, closeButton, glass, sound, classNames.'],
            ['containerAriaLabel', 'string', "'Notifications'", 'Accessible name of the notification region.'],
          ]}
        />
      </Section>

      <Section id="positions" title="Positions" lead="Six positions. Set one on the Toaster, or move a single toast with its own position option.">
        <div className="grid grid-cols-3 gap-2">
          {['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'].map((position) => (
            <button
              key={position}
              type="button"
              onClick={() => toast(`Hello from ${position}`, { position })}
              className="h-10 cursor-pointer rounded-xl border border-neutral-200 font-mono text-[12px] transition-all hover:bg-neutral-50 active:scale-[0.97] dark:border-neutral-800 dark:hover:bg-neutral-900"
            >
              {position}
            </button>
          ))}
        </div>
        <Example code={`<Toaster position="top-center" />

toast('Moved', { position: 'bottom-left' })  // just this one`} />
      </Section>

      <Section
        id="glass"
        title="Liquid glass"
        lead="An opt-in smoked-glass look: white text on a grey tint over a blurred view of the page, with a bright gradient rim."
      >
        <TryRow
          items={[
            ['Glass', () => toast('Event has been created', { glass: true, description: 'Monday at 6:00pm' })],
            ['Glass success', () => toast.success('Payment received', { glass: true, richColors: true })],
            ['Glass error', () => toast.error('Card declined', { glass: true, richColors: true })],
          ]}
        />
        <Example
          code={`<Toaster glass />                                          // every toast
<Toaster glass={{ blur: 28, opacity: 0.25, tint: '#1e293b' }} />  // tuned
<Toaster glass richColors />                               // coloured glow

toast('Saved', { glass: true })   // one toast
toast('Plain', { glass: false })  // opt one toast out`}
        />
        <PropTable
          first="Option"
          rows={[
            ['blur', 'number', '20', 'Background blur in px.'],
            ['opacity', 'number', '0.32 / 0.4', 'How strongly the tint colours the glass (light / dark).'],
            ['tint', 'string', 'neutral grey', 'Any CSS colour.'],
            ['saturation', 'number', '1.6', 'Colour boost of what shows through; 1 = none.'],
            ['brightness', 'number', '0.92', 'Dims (< 1) or lifts (> 1) what shows through.'],
            ['radius', 'number', '20', 'Corner radius in px.'],
          ]}
        />
        <Callout tone="warn">
          Glass is made for imagery, colourful or dark backgrounds. On a plain white page white text has little
          contrast: raise <C>opacity</C> or pick a darker <C>tint</C>.
        </Callout>
      </Section>

      <Section id="sound" title="Sound" lead="Off by default. Each toast plays its sound once, when it appears; a loading toast plays it when it settles.">
        <Example
          run={() => toast.success('Message sent', { sound: true })}
          code={`<Toaster sound />                                // built-in tone
<Toaster sound="/sounds/ping.mp3" />             // your own file
<Toaster sound={{ src: '/ping.mp3', volume: 0.4 }} />

toast.error('Payment failed', { sound: '/alert.mp3' })  // one toast
toast('Quiet update', { sound: false })                 // silence one`}
        />
        <Callout>
          <C>volume</C> is 0–1 (default 0.5). The built-in tone is downloaded only when sound is first used. Browsers
          block audio until the user has clicked or typed on the page.
        </Callout>
      </Section>

      <Section id="styling" title="Styling" lead="Every colour is a CSS variable, and the stylesheet sits in a cascade layer, so your own CSS always wins.">
        <Example
          title="globals.css"
          code={`[data-tostack] {
  --tnv-bg: #fff;
  --tnv-fg: #111;
  --tnv-border: #eee;
}`}
        />
        <P>
          To add classes to parts of every toast, use <C>toastOptions.classNames</C>. It accepts <C>toast</C>,{' '}
          <C>title</C>, <C>description</C>, <C>icon</C>, <C>actionButton</C>, <C>cancelButton</C>, <C>closeButton</C>{' '}
          and <C>progress</C>.
        </P>
        <Example
          code={`<Toaster
  toastOptions={{
    classNames: {
      toast: 'rounded-xl',
      title: 'font-semibold',
      actionButton: 'bg-blue-600',
    },
  }}
/>`}
        />
        <P>
          The library's own utilities are prefixed with <C>tn:</C>, so they never clash with your app's Tailwind.
        </P>
      </Section>

      <Section id="use-toasts" title="useToasts()" lead="Subscribe a component to the list of toasts, for example to show a count or build your own UI.">
        <Example
          code={`import { useToasts } from 'tostack'

function NotificationCount() {
  const toasts = useToasts()
  return <span>{toasts.length}</span>
}`}
        />
        <LiveCount />
      </Section>

      <Section id="nextjs" title="Next.js" lead="The package is marked 'use client', so <Toaster /> can go straight into the App Router's root layout.">
        <Example
          title="app/layout.tsx"
          code={`import { Toaster } from 'tostack'
import 'tostack/styles.css'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}`}
        />
        <P>
          Call <C>toast()</C> from client components or event handlers. It does nothing during server rendering.
        </P>
      </Section>

      <Section id="typescript" title="TypeScript" lead="Types ship with the package; there is nothing extra to install.">
        <Example
          title="toasts.ts"
          code={`import { toast, type ToastOptions, type ToasterProps } from 'tostack'

const saved: ToastOptions = { description: 'Just now', duration: 3000 }
toast.success('Saved', saved)`}
        />
      </Section>

      <Section id="accessibility" title="Accessibility">
        <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] leading-7 text-neutral-600 marker:text-neutral-300 dark:text-neutral-400">
          <li>
            <strong className="font-medium text-neutral-900 dark:text-white">Announced.</strong> Toasts live in a labelled
            region that screen readers announce.
          </li>
          <li>
            <strong className="font-medium text-neutral-900 dark:text-white">Keyboard.</strong> Alt+T focuses and expands
            the toasts; change it with <C>hotkey</C>.
          </li>
          <li>
            <strong className="font-medium text-neutral-900 dark:text-white">Time to read.</strong> Timers pause while the
            toasts are hovered or touched, and while the tab is hidden.
          </li>
          <li>
            <strong className="font-medium text-neutral-900 dark:text-white">Reduced motion.</strong> Animations are
            turned off for users who prefer reduced motion.
          </li>
        </ul>
      </Section>

      <Section id="faq" title="FAQ">
        <div className="flex flex-col gap-2">
          <Faq q="Why does each toast show twice?">
            You have two <C>{'<Toaster />'}</C> mounted. Every Toaster shows every toast, so keep exactly one, near the
            root.
          </Faq>
          <Faq q="Can I call toast() outside a component?">
            Yes. <C>toast()</C> writes to a shared store, so it works from any module: API helpers, stores, event
            handlers.
          </Faq>
          <Faq q="How do I keep a toast open until I close it?">
            Pass <C>duration: Infinity</C>, then close it with <C>toast.dismiss(id)</C> or update it with the same id.
          </Faq>
          <Faq q="Why is there no sound?">
            Sound is off by default; turn it on with <C>{'<Toaster sound />'}</C>. Browsers also block audio until the
            user has interacted with the page.
          </Faq>
          <Faq q="Does it work with my Tailwind setup?">
            Yes. TostackUI's utilities are prefixed with <C>tn:</C> and live in their own cascade layer, so they never
            clash with your classes.
          </Faq>
        </div>
      </Section>

      <Section id="license" title="License">
        <P>
          MIT © Prashik Sabale. Free to use in personal and commercial projects. The source is on{' '}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
            GitHub
          </a>
          .
        </P>
      </Section>
    </>
  )
}

function LiveCount() {
  const count = useToasts().filter((t) => !t.dismissed).length
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800">
      <span className="relative inline-flex size-10 items-center justify-center rounded-xl bg-neutral-100 dark:bg-neutral-900">
        <BellIcon />
        {count > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[11px] font-semibold text-white tabular-nums">
            {count}
          </span>
        )}
      </span>
      <span className="text-sm text-neutral-500 dark:text-neutral-400">Live: this badge uses useToasts().</span>
      <span className="ml-auto">
        <RunButton onClick={() => toast('New notification')}>Add a toast</RunButton>
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ icons */

const Icon = ({ children, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)
const MenuIcon = () => (
  <Icon>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </Icon>
)
const CloseIcon = () => (
  <Icon>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
)
const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)
const BellIcon = () => (
  <Icon size={18}>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </Icon>
)
const PlayIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" />
  </svg>
)

import { useEffect, useState } from 'react'
import { GitHubIcon, Logo, MoonIcon, SunIcon } from './ui.jsx'

const cx = (...classes) => classes.filter(Boolean).join(' ')

export const GITHUB_URL = 'https://github.com/Prashik-Sabale/TostackUI'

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

/** The site's navbar: flat at the top, a floating liquid-glass pill once scrolled. */
export function SiteNav({ dark, onToggleTheme }) {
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
          {NAV_LINKS.map(([label, href]) => {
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

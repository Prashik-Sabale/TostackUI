import { useState } from 'react'
import { TOAST_POSITIONS, Toaster, toast } from 'tostack'

const wait = (ms, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error('Network error')) : resolve({ name: 'Report.pdf' })), ms))

const TYPES = [
  { label: 'Default', run: () => toast('Event has been created') },
  {
    label: 'Description',
    run: () => toast('Event has been created', { description: 'Monday, January 3rd at 6:00pm' }),
  },
  { label: 'Success', run: () => toast.success('Event has been created') },
  { label: 'Info', run: () => toast.info('Be at the area 10 minutes before the event time') },
  { label: 'Warning', run: () => toast.warning('Event start time cannot be earlier than 8am') },
  { label: 'Error', run: () => toast.error('Event has not been created') },
  {
    label: 'Action',
    run: () =>
      toast('Event has been created', {
        action: { label: 'Undo', onClick: () => toast.info('Undone') },
      }),
  },
  {
    label: 'Cancel',
    run: () =>
      toast('Delete this file?', {
        description: 'This cannot be reversed.',
        cancel: { label: 'Cancel' },
        action: { label: 'Delete', onClick: () => toast.success('File deleted') },
      }),
  },
  {
    label: 'Promise',
    run: () =>
      toast.promise(wait(2000), {
        loading: 'Uploading…',
        success: (data) => `${data.name} has been uploaded`,
        error: 'Upload failed',
      }),
  },
  {
    label: 'Promise (fails)',
    run: () =>
      toast.promise(wait(2000, true), {
        loading: 'Uploading…',
        success: 'Uploaded',
        error: (error) => `Upload failed: ${error.message}`,
      }),
  },
  {
    label: 'Loading → done',
    run: () => {
      const id = toast.loading('Saving changes…')
      setTimeout(() => toast.success('Changes saved', { id }), 1500)
    },
  },
  {
    label: 'Custom',
    run: () =>
      toast.custom((id) => (
        <div className="flex w-full items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 p-4 text-sm text-white shadow-lg">
          <span>A fully custom toast with your own JSX</span>
          <button type="button" className="cursor-pointer rounded-md bg-white/20 px-2 py-1 text-xs" onClick={() => toast.dismiss(id)}>
            Close
          </button>
        </div>
      )),
  },
]

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

function Button({ children, onClick, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm transition-colors ${
        active
          ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900'
          : 'border-neutral-200 bg-white hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800'
      }`}
    >
      {children}
    </button>
  )
}

function Slider({ label, value, min, max, step, unit = '', onChange }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-20">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="w-12 tabular-nums text-neutral-500">
        {value}
        {unit}
      </span>
    </label>
  )
}

/** A grey dune landscape: light sky above, dark sand below. */
function GlassBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden bg-gradient-to-b from-neutral-500 via-neutral-400 to-neutral-300">
      <svg className="absolute inset-x-0 bottom-0 h-[55%] w-full" viewBox="0 0 1440 500" preserveAspectRatio="none">
        <path d="M0 140 C 260 90 420 170 640 120 S 1040 20 1240 70 S 1440 110 1440 110 V500 H0Z" fill="#2b2b2b" />
        <path d="M0 230 C 300 170 520 260 820 200 S 1240 150 1440 210 V500 H0Z" fill="#1d1d1d" />
        <path d="M0 340 C 360 290 700 380 1040 320 S 1360 300 1440 330 V500 H0Z" fill="#141414" />
      </svg>
    </div>
  )
}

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

  const glass = glassOn && { blur, opacity, saturation, brightness, tint }

  return (
    <main className={`bg-neutral-50 dark:bg-neutral-950 ${theme === 'dark' ? 'dark' : ''}`}>
      {glassOn && <GlassBackdrop />}
      <div className="relative min-h-screen p-6 font-sans text-neutral-900 sm:p-12 dark:text-neutral-100">
        <div
          className={`mx-auto flex max-w-2xl flex-col gap-10 ${
            glassOn ? 'rounded-2xl bg-white/85 p-8 shadow-xl backdrop-blur dark:bg-neutral-900/85' : ''
          }`}
        >
          <header>
            <h1 className="text-3xl font-semibold tracking-tight">TostackUI</h1>
            <p className="mt-2 text-neutral-500">
              Hover the stack to expand it, swipe a toast to dismiss it, or press Alt+T.
            </p>
          </header>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-neutral-500">Types</h2>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((demo) => (
                <Button key={demo.label} onClick={demo.run}>
                  {demo.label}
                </Button>
              ))}
              <Button onClick={() => toast.dismiss()}>Dismiss all</Button>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-neutral-500">Position</h2>
            <div className="flex flex-wrap gap-2">
              {TOAST_POSITIONS.map((p) => (
                <Button
                  key={p}
                  active={p === position}
                  onClick={() => {
                    setPosition(p)
                    toast('Event has been created', { description: `Position: ${p}` })
                  }}
                >
                  {p}
                </Button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-neutral-500">Theme</h2>
            <div className="flex flex-wrap gap-2">
              {['light', 'dark', 'system'].map((t) => (
                <Button key={t} active={t === theme} onClick={() => setTheme(t)}>
                  {t}
                </Button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-neutral-500">Options</h2>
            <div className="flex flex-wrap gap-5">
              <Toggle label="Rich colors" checked={richColors} onChange={setRichColors} />
              <Toggle label="Close button" checked={closeButton} onChange={setCloseButton} />
              <Toggle label="Always expanded" checked={expand} onChange={setExpand} />
              <Toggle label="Sound" checked={soundOn} onChange={setSoundOn} />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-neutral-500">Liquid glass</h2>
            <Toggle label="Enable liquid glass" checked={glassOn} onChange={setGlassOn} />
            {glassOn && (
              <div className="flex flex-col gap-2">
                <Slider label="Blur" value={blur} min={0} max={40} step={1} unit="px" onChange={setBlur} />
                <Slider label="Opacity" value={opacity} min={0} max={1} step={0.05} onChange={setOpacity} />
                <Slider label="Saturation" value={saturation} min={1} max={3} step={0.1} onChange={setSaturation} />
                <Slider label="Brightness" value={brightness} min={0.5} max={1.5} step={0.02} onChange={setBrightness} />
                <label className="flex items-center gap-3 text-sm">
                  <span className="w-20">Tint</span>
                  <input type="color" value={tint} onChange={(e) => setTint(e.target.value)} />
                  <span className="text-neutral-500">{tint}</span>
                </label>
              </div>
            )}
          </section>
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
    </main>
  )
}

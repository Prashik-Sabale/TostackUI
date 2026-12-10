import { useEffect, useRef, useState } from 'react'
import { toast } from 'tostackui'
import { simulateUpload, wait } from './demos.jsx'
import { Code, CopyButton, Segmented } from './ui.jsx'

/* "Real-world usage": small working app scenes, each firing the toast that fits. */

const cx = (...classes) => classes.filter(Boolean).join(' ')

/* ---------------------------------------------------------------- shared bits */

/** Lets a scene hand its main action (the toast it is about) up to its card. */
function useMainAction(actionRef, action) {
  useEffect(() => {
    actionRef.current = action
  })
}

/** Clicks on the scene's own controls are theirs; anywhere else on the preview runs the main action. */
const OWN_CONTROLS = 'button, a, input, label, select, textarea'

function UsageCard({ title, caption, code, Scene }) {
  const [tab, setTab] = useState('preview')
  const actionRef = useRef(null)
  const run = () => actionRef.current?.()

  return (
    <article className="group flex flex-col rounded-3xl border border-neutral-200 bg-white p-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_12px_32px_rgb(0_0_0/0.07)] dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-700">
      <div
        onClick={(event) => {
          if (tab === 'preview' && !event.target.closest(OWN_CONTROLS)) run()
        }}
        className={cx(
          'relative h-64 overflow-hidden rounded-2xl bg-neutral-50 dark:bg-neutral-950/60',
          tab === 'preview' && 'cursor-pointer',
        )}
      >
        {/* The scene stays mounted on the Code tab, so its state survives the switch. */}
        <div className={cx('flex h-full items-center justify-center p-5', tab !== 'preview' && 'hidden')}>
          <Scene actionRef={actionRef} />
        </div>
        {tab === 'preview' && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-neutral-500 opacity-0 shadow-sm ring-1 ring-neutral-200 transition-opacity duration-300 group-hover:opacity-100 dark:bg-neutral-900/90 dark:text-neutral-400 dark:ring-neutral-700">
            Click to try
          </span>
        )}
        {tab === 'code' && (
          <>
            <CopyButton
              text={code}
              className="absolute top-2 right-2 z-10 bg-white/90 shadow-sm ring-1 ring-neutral-200 backdrop-blur dark:bg-neutral-900/90 dark:ring-neutral-700"
            />
            <Code code={code} className="h-full overflow-auto p-4 pr-10 text-[12px] leading-5" />
          </>
        )}
      </div>
      <div className="px-3 pt-4">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold">
          {title}
          <span className="text-neutral-300 transition-all group-hover:translate-x-0.5 group-hover:text-blue-500 dark:text-neutral-600">
            <ArrowIcon />
          </span>
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">{caption}</p>
      </div>
      {/* Toolbar: what you are looking at on the left, the action on the right. */}
      <div className="mt-auto flex items-center justify-between gap-2 px-1 pt-4 pb-1">
        <Segmented
          label={`${title}: preview or code`}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'preview', label: 'Preview' },
            { value: 'code', label: 'Code' },
          ]}
        />
        <button
          type="button"
          onClick={run}
          className="group/try inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-neutral-900 pr-4 pl-1.5 text-[13px] font-medium text-white shadow-[0_1px_2px_rgb(0_0_0/0.15),inset_0_1px_0_rgb(255_255_255/0.12)] transition-all hover:bg-neutral-800 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600 text-white transition-transform group-hover/try:scale-105">
            <PlayIcon />
          </span>
          Try it
        </button>
      </div>
    </article>
  )
}

/** A small app window for the scenes. */
function Window({ className, children }) {
  return (
    <div
      className={cx(
        'w-full max-w-xs rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_rgb(0_0_0/0.05)] dark:border-neutral-800 dark:bg-neutral-900',
        className,
      )}
    >
      {children}
    </div>
  )
}

function SmallButton({ variant = 'secondary', className, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-neutral-900 text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200',
        variant === 'danger' && 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10',
        variant === 'secondary' &&
          'border border-neutral-200 bg-white hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-700',
        className,
      )}
      {...props}
    />
  )
}

function Avatar({ name, className }) {
  const colours = ['from-sky-400 to-blue-600', 'from-pink-400 to-rose-600', 'from-amber-300 to-orange-500', 'from-emerald-400 to-teal-600']
  const colour = colours[name.charCodeAt(0) % colours.length]
  return (
    <span
      className={cx(
        'flex size-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br text-[11px] font-semibold text-white',
        colour,
        className,
      )}
    >
      {name
        .split(' ')
        .map((part) => part[0])
        .join('')}
    </span>
  )
}

const Icon = ({ d, size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    {d}
  </svg>
)
const TrashIcon = () => <Icon size={16} d={<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />} />
const ClipboardIcon = ({ size }) => (
  <Icon size={size} d={<><rect x="8" y="3" width="8" height="4" rx="1" /><path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /></>} />
)
const UploadIcon = () => <Icon size={18} d={<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />} />
const ArrowIcon = () => <Icon size={16} d={<path d="M5 12h14M13 6l6 6-6 6" />} />
const PlayIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" />
  </svg>
)
const RocketIcon = () => <Icon d={<path d="M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5M14 4c3 0 6 3 6 6l-6 6-6-6 6-6zM10 14l-3 3M15 9h.01" />} />

/* ---------------------------------------------------------------- scenes */

function SaveSettings({ actionRef }) {
  const [name, setName] = useState('Jamie Rivera')
  const save = (event) => {
    event?.preventDefault()
    if (!name.trim()) toast.error('Name is required', { description: 'Add a name before saving.' })
    else toast.success('Profile updated', { description: 'Your changes are live.' })
  }
  useMainAction(actionRef, () => save())
  return (
    <Window>
      <form onSubmit={save} className="flex flex-col gap-3">
        <p className="text-sm font-semibold">Profile</p>
        <label className="flex flex-col gap-1 text-xs text-neutral-500 dark:text-neutral-400">
          Display name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-8 rounded-lg border border-neutral-200 bg-white px-2.5 text-sm text-neutral-900 outline-none focus:border-blue-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
          />
        </label>
        <div className="flex justify-end gap-2">
          <SmallButton onClick={() => setName('')}>Clear</SmallButton>
          <SmallButton type="submit" variant="primary">
            Save changes
          </SmallButton>
        </div>
      </form>
    </Window>
  )
}

const EMAILS = [
  { from: 'Stripe', subject: 'Your invoice is ready' },
  { from: 'Linear', subject: '3 issues assigned to you' },
  { from: 'Vercel', subject: 'Deployment succeeded' },
]

function DeleteWithUndo({ actionRef }) {
  const [emails, setEmails] = useState(EMAILS)
  const remove = (email) => {
    setEmails((list) => list.filter((e) => e !== email))
    toast('Email moved to trash', {
      description: email.subject,
      action: {
        label: 'Undo',
        onClick: () => setEmails((list) => EMAILS.filter((e) => e === email || list.includes(e))),
      },
    })
  }
  // Delete the top email; with an empty inbox, refill it first.
  useMainAction(actionRef, () => {
    if (emails.length === 0) setEmails(EMAILS)
    remove(emails[0] ?? EMAILS[0])
  })
  return (
    <Window className="p-2">
      {emails.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center text-xs text-neutral-500">
          Inbox zero
          <SmallButton onClick={() => setEmails(EMAILS)}>Reset</SmallButton>
        </div>
      ) : (
        emails.map((email) => (
          <div key={email.subject} className="group flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800">
            <Avatar name={email.from} className="size-7" />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold">{email.from}</span>
              <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">{email.subject}</span>
            </span>
            <SmallButton variant="danger" aria-label={`Delete ${email.subject}`} className="w-8 px-0!" onClick={() => remove(email)}>
              <TrashIcon />
            </SmallButton>
          </div>
        ))
      )}
    </Window>
  )
}

function Deploy({ actionRef }) {
  const [fail, setFail] = useState(false)
  const [busy, setBusy] = useState(false)
  const deploy = () => {
    setBusy(true)
    const started = Date.now()
    toast.promise(
      wait(2200, fail).then(() => ({ seconds: ((Date.now() - started) / 1000).toFixed(1) })),
      {
        loading: 'Deploying to production…',
        success: (result) => `Deployed in ${result.seconds}s`,
        error: 'Build failed: missing DATABASE_URL',
      },
      { description: 'acme/web · main · a1b2c3d' },
    )
    setTimeout(() => setBusy(false), 2300)
  }
  useMainAction(actionRef, () => {
    if (!busy) deploy()
  })
  return (
    <Window className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
          <RocketIcon />
        </span>
        <span>
          <span className="block text-sm font-semibold">acme/web</span>
          <span className="block font-mono text-[11px] text-neutral-500">main · a1b2c3d</span>
        </span>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="accent-blue-600" />
        Make the build fail
      </label>
      <SmallButton variant="primary" onClick={deploy} disabled={busy}>
        {busy ? 'Deploying…' : 'Deploy'}
      </SmallButton>
    </Window>
  )
}

function CopyApiKey({ actionRef }) {
  const key = 'tsk_demo_8f3a91c2e7b4'
  const copy = () => {
    navigator.clipboard?.writeText(key).catch(() => {})
    toast('API key copied', { icon: <ClipboardIcon size={16} />, duration: 2000 })
  }
  useMainAction(actionRef, copy)
  return (
    <Window className="flex flex-col gap-2">
      <p className="text-sm font-semibold">API key</p>
      <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 py-1 pr-1 pl-3 dark:border-neutral-700 dark:bg-neutral-800">
        <code className="min-w-0 flex-1 truncate font-mono text-xs">{key.slice(0, 9)}••••••••••</code>
        <SmallButton onClick={copy}>
          <ClipboardIcon /> Copy
        </SmallButton>
      </div>
      <p className="text-[11px] text-neutral-500">A demo key. Nothing secret here.</p>
    </Window>
  )
}

function MessageToast({ id }) {
  return (
    <div className="flex w-full gap-3 rounded-2xl border border-neutral-200 bg-white p-3.5 text-sm text-neutral-900 shadow-[0_4px_12px_rgb(0_0_0/0.1)] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
      <Avatar name="Alex Morgan" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-semibold">Alex Morgan</span>
          <span className="text-[11px] text-neutral-400">now</span>
        </div>
        <p className="mt-0.5 text-[13px] text-neutral-500 dark:text-neutral-400">The design review is done. Free to talk it through?</p>
        <div className="mt-2.5 flex gap-2">
          <SmallButton
            variant="primary"
            className="h-7"
            onClick={() => {
              toast.dismiss(id)
              toast.success('Reply sent to Alex')
            }}
          >
            Reply
          </SmallButton>
          <SmallButton className="h-7" onClick={() => toast.dismiss(id)}>
            Dismiss
          </SmallButton>
        </div>
      </div>
    </div>
  )
}

function NewMessage({ actionRef }) {
  const receive = () => toast.custom((id) => <MessageToast id={id} />, { duration: 8000 })
  useMainAction(actionRef, receive)
  return (
    <Window className="flex flex-col items-center gap-3 py-6 text-center">
      <span className="relative">
        <Avatar name="Alex Morgan" className="size-10 text-sm" />
        <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500 dark:border-neutral-900" />
      </span>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">Alex is typing…</p>
      <SmallButton variant="primary" onClick={receive}>
        Receive message
      </SmallButton>
    </Window>
  )
}

const TEAM = ['Jamie Rivera', 'Sam Lee', 'Priya Shah']

function ConfirmRemove({ actionRef }) {
  const [team, setTeam] = useState(TEAM)
  const confirm = (member) =>
    toast(`Remove ${member.split(' ')[0]} from Acme?`, {
      description: 'They lose access right away.',
      duration: 10000,
      cancel: { label: 'Cancel' },
      action: {
        label: 'Remove',
        onClick: () => {
          setTeam((list) => list.filter((m) => m !== member))
          toast.success(`${member} was removed`)
        },
      },
    })
  // Ask about the first member; with nobody left, bring the team back first.
  useMainAction(actionRef, () => {
    if (team.length === 0) setTeam(TEAM)
    confirm(team[0] ?? TEAM[0])
  })
  return (
    <Window className="p-2">
      {team.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-xs text-neutral-500">
          No members left
          <SmallButton onClick={() => setTeam(TEAM)}>Reset</SmallButton>
        </div>
      ) : (
        team.map((member) => (
          <div key={member} className="flex items-center gap-3 rounded-xl px-2 py-2">
            <Avatar name={member} className="size-7" />
            <span className="flex-1 text-xs font-medium">{member}</span>
            <SmallButton variant="danger" onClick={() => confirm(member)}>
              Remove
            </SmallButton>
          </div>
        ))
      )}
    </Window>
  )
}

function ConnectionLost({ actionRef }) {
  const [online, setOnline] = useState(true)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const goOffline = () => {
    setOnline(false)
    toast.error("You're offline", { id: 'network', description: 'Changes will sync when you reconnect.', duration: Infinity })
    timer.current = setTimeout(() => {
      setOnline(true)
      toast.success('Back online', { id: 'network', description: 'All changes synced.', duration: 3000 })
    }, 3500)
  }
  useMainAction(actionRef, () => {
    if (online) goOffline()
  })
  return (
    <Window className="flex flex-col items-center gap-3 py-6">
      <span
        className={cx(
          'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium',
          online ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
        )}
      >
        <span className={cx('size-2 rounded-full', online ? 'bg-emerald-500' : 'animate-pulse bg-red-500')} />
        {online ? 'Online' : 'Offline · reconnecting'}
      </span>
      <SmallButton onClick={goOffline} disabled={!online}>
        Drop the connection
      </SmallButton>
    </Window>
  )
}

function SessionExpiring({ actionRef }) {
  const [running, setRunning] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearInterval(timer.current), [])

  const start = () => {
    setRunning(true)
    let seconds = 10
    const stop = () => {
      clearInterval(timer.current)
      setRunning(false)
    }
    const options = {
      id: 'session',
      duration: Infinity,
      description: "You've been inactive for a while.",
      onDismiss: stop,
      action: {
        label: 'Stay signed in',
        onClick: () => {
          stop()
          toast.success("You're still signed in")
        },
      },
    }
    toast.warning(`Signing out in ${seconds}s`, options)
    timer.current = setInterval(() => {
      seconds -= 1
      if (seconds > 0) {
        toast.warning(`Signing out in ${seconds}s`, options)
        return
      }
      stop()
      toast.error('Signed out', { id: 'session', description: 'Sign in again to continue.', action: undefined, duration: 4000 })
    }, 1000)
  }
  useMainAction(actionRef, () => {
    if (!running) start()
  })

  return (
    <Window className="flex flex-col items-center gap-3 py-6 text-center">
      <Avatar name="Jamie Rivera" className="size-10 text-sm" />
      <p className="text-xs text-neutral-500 dark:text-neutral-400">Signed in as Jamie</p>
      <SmallButton onClick={start} disabled={running}>
        {running ? 'Counting down…' : 'Go idle'}
      </SmallButton>
    </Window>
  )
}

function FileUpload({ actionRef }) {
  const [busy, setBusy] = useState(false)
  const [files, setFiles] = useState([])
  const upload = () => {
    const name = `report-${files.length + 1}.pdf`
    setBusy(true)
    simulateUpload(name, {
      onDone: () => {
        setBusy(false)
        setFiles((list) => [...list, name])
      },
      onCancel: () => setBusy(false),
    })
  }
  useMainAction(actionRef, () => {
    if (!busy) upload()
  })
  return (
    <Window className="flex flex-col gap-3">
      <button
        type="button"
        onClick={upload}
        disabled={busy}
        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed border-neutral-300 px-3 py-5 text-xs text-neutral-500 transition-colors hover:border-blue-400 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-60 dark:border-neutral-700 dark:hover:bg-blue-500/5"
      >
        <UploadIcon />
        {busy ? 'Uploading…' : 'Click to upload a PDF'}
      </button>
      {files.length > 0 && (
        <p className="truncate text-[11px] text-neutral-500">
          Uploaded: <span className="font-mono">{files.join(', ')}</span>
        </p>
      )}
    </Window>
  )
}

/* ---------------------------------------------------------------- section */

const USE_CASES = [
  {
    title: 'Save a form',
    caption: 'Confirm the save, or say what is missing.',
    Scene: SaveSettings,
    code: `toast.success('Profile updated', {
  description: 'Your changes are live.',
})

// invalid input
toast.error('Name is required', {
  description: 'Add a name before saving.',
})`,
  },
  {
    title: 'Delete with undo',
    caption: 'Act right away, let people take it back.',
    Scene: DeleteWithUndo,
    code: `deleteEmail(email)

toast('Email moved to trash', {
  description: email.subject,
  action: {
    label: 'Undo',
    onClick: () => restoreEmail(email),
  },
})`,
  },
  {
    title: 'Deploy',
    caption: 'One toast from "deploying" to the result.',
    Scene: Deploy,
    code: `toast.promise(deploy(), {
  loading: 'Deploying to production…',
  success: (r) => \`Deployed in \${r.seconds}s\`,
  error: 'Build failed: missing DATABASE_URL',
}, {
  description: 'acme/web · main · a1b2c3d',
})`,
  },
  {
    title: 'File upload',
    caption: 'A live progress bar, then the result.',
    Scene: FileUpload,
    code: `const id = toast.loading('Uploading report.pdf', {
  progress: 0,
})

upload(file, (percent) => {
  toast.loading('Uploading report.pdf', {
    id,
    progress: percent,
  })
}).then(() => {
  toast.success('report.pdf uploaded', { id })
})`,
  },
  {
    title: 'Confirm a risky action',
    caption: 'A light confirm, no modal needed.',
    Scene: ConfirmRemove,
    code: `toast('Remove Sam from Acme?', {
  description: 'They lose access right away.',
  duration: 10000,
  cancel: { label: 'Cancel' },
  action: {
    label: 'Remove',
    onClick: () => removeMember(member),
  },
})`,
  },
  {
    title: 'Incoming message',
    caption: 'Your own layout, inside the toast stack.',
    Scene: NewMessage,
    code: `toast.custom((id) => (
  <MessageToast
    from="Alex Morgan"
    text="The design review is done."
    onReply={() => openChat()}
    onDismiss={() => toast.dismiss(id)}
  />
), { duration: 8000 })`,
  },
  {
    title: 'Copy to clipboard',
    caption: 'A quick, quiet confirmation.',
    Scene: CopyApiKey,
    code: `await navigator.clipboard.writeText(key)

toast('API key copied', {
  icon: <ClipboardIcon />,
  duration: 2000,
})`,
  },
  {
    title: 'Connection lost',
    caption: 'Stays up while offline, then updates in place.',
    Scene: ConnectionLost,
    code: `window.addEventListener('offline', () => {
  toast.error("You're offline", {
    id: 'network',
    duration: Infinity,
  })
})

window.addEventListener('online', () => {
  toast.success('Back online', {
    id: 'network',
    duration: 3000,
  })
})`,
  },
  {
    title: 'Session expiring',
    caption: 'A countdown that updates the same toast.',
    Scene: SessionExpiring,
    code: `const tick = (seconds) =>
  toast.warning(\`Signing out in \${seconds}s\`, {
    id: 'session',
    duration: Infinity,
    action: {
      label: 'Stay signed in',
      onClick: () => keepAlive(),
    },
  })

// call tick(10), tick(9), … every second`,
  },
]

export function UseCases() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {USE_CASES.map(({ title, caption, code, Scene }) => (
        <UsageCard key={title} title={title} caption={caption} code={code} Scene={Scene} />
      ))}
    </div>
  )
}

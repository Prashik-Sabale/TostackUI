import { toast } from 'tostackui'

export const wait = (ms, fail = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error('Network error')) : resolve({ name: 'Report.pdf' })), ms),
  )

/** A fake upload: a progress toast that fills up, then turns into success. */
export function simulateUpload(name, { onDone, onCancel } = {}) {
  let timer
  let finished = false
  // Closing the toast mid-upload stops the updates (otherwise the next one would bring it back).
  const cancel = () => {
    clearInterval(timer)
    if (!finished) onCancel?.()
  }
  const id = toast.loading(`Uploading ${name}`, { progress: 0, description: '0%', onDismiss: cancel })
  let progress = 0
  timer = setInterval(() => {
    progress = Math.min(progress + 6 + Math.random() * 14, 100)
    if (progress >= 100) {
      clearInterval(timer)
      finished = true
      toast.success(`${name} uploaded`, { id, description: '2.4 MB · just now' })
      onDone?.()
      return
    }
    toast.loading(`Uploading ${name}`, { id, progress, description: `${Math.round(progress)}%` })
  }, 350)
  return id
}

/** Every toast demo on the page: what it runs, and the code shown for it. */
export const DEMOS = [
  {
    label: 'Default',
    run: () => toast('Event has been created'),
    code: `toast('Event has been created')`,
  },
  {
    label: 'Description',
    run: () => toast('Event has been created', { description: 'Monday, January 3rd at 6:00pm' }),
    code: `toast('Event has been created', {
  description: 'Monday, January 3rd at 6:00pm',
})`,
  },
  {
    label: 'Success',
    run: () => toast.success('Event has been created'),
    code: `toast.success('Event has been created')`,
  },
  {
    label: 'Info',
    run: () => toast.info('Be at the area 10 minutes before the event time'),
    code: `toast.info('Be at the area 10 minutes before the event time')`,
  },
  {
    label: 'Warning',
    run: () => toast.warning('Event start time cannot be earlier than 8am'),
    code: `toast.warning('Event start time cannot be earlier than 8am')`,
  },
  {
    label: 'Error',
    run: () => toast.error('Event has not been created'),
    code: `toast.error('Event has not been created')`,
  },
  {
    label: 'Action',
    run: () => toast('Event has been created', { action: { label: 'Undo', onClick: () => toast.info('Undone') } }),
    code: `toast('Event has been created', {
  action: { label: 'Undo', onClick: () => undo() },
})`,
  },
  {
    label: 'Cancel',
    run: () =>
      toast('Delete this file?', {
        description: 'This cannot be reversed.',
        cancel: { label: 'Cancel' },
        action: { label: 'Delete', onClick: () => toast.success('File deleted') },
      }),
    code: `toast('Delete this file?', {
  description: 'This cannot be reversed.',
  cancel: { label: 'Cancel' },
  action: { label: 'Delete', onClick: () => deleteFile() },
})`,
  },
  {
    label: 'Promise',
    run: () =>
      toast.promise(wait(2000), {
        loading: 'Uploading…',
        success: (data) => `${data.name} has been uploaded`,
        error: 'Upload failed',
      }),
    code: `toast.promise(uploadFile(), {
  loading: 'Uploading…',
  success: (data) => \`\${data.name} has been uploaded\`,
  error: 'Upload failed',
})`,
  },
  {
    label: 'Promise (fails)',
    run: () =>
      toast.promise(wait(2000, true), {
        loading: 'Uploading…',
        success: 'Uploaded',
        error: (error) => `Upload failed: ${error.message}`,
      }),
    code: `toast.promise(uploadFile(), {
  loading: 'Uploading…',
  success: 'Uploaded',
  error: (error) => \`Upload failed: \${error.message}\`,
})`,
  },
  {
    label: 'Loading → done',
    run: () => {
      const id = toast.loading('Saving changes…')
      setTimeout(() => toast.success('Changes saved', { id }), 1500)
    },
    code: `const id = toast.loading('Saving changes…')
// later: update the same toast
toast.success('Changes saved', { id })`,
  },
  {
    label: 'Progress',
    run: () => simulateUpload('report.pdf'),
    code: `const id = toast.loading('Uploading report.pdf', { progress: 0 })
// as the upload moves on:
toast.loading('Uploading report.pdf', { id, progress: 64 })
// done: no progress, so the bar goes away
toast.success('report.pdf uploaded', { id })`,
  },
  {
    label: 'Timestamp',
    run: () =>
      toast('New message from Maya', {
        description: 'Are we still on for lunch?',
        timestamp: true,
        duration: Infinity,
        closeButton: true,
      }),
    code: `toast('New message from Maya', {
  description: 'Are we still on for lunch?',
  timestamp: true,
  duration: Infinity,
  closeButton: true,
})`,
  },
  {
    label: 'Custom',
    run: () =>
      toast.custom((id) => (
        <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-linear-to-r from-blue-600 to-violet-600 p-4 text-sm text-white shadow-lg">
          <span>A fully custom toast with your own JSX</span>
          <button
            type="button"
            className="cursor-pointer rounded-md bg-white/20 px-2 py-1 text-xs hover:bg-white/30"
            onClick={() => toast.dismiss(id)}
          >
            Close
          </button>
        </div>
      )),
    code: `toast.custom((id) => (
  <MyToast onClose={() => toast.dismiss(id)} />
))`,
  },
  {
    label: 'Custom glass',
    run: () =>
      toast.custom(
        (id) => (
          <div className="flex w-full items-center gap-3 p-4 text-sm">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-base">
              ✨
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">Your own JSX, on glass</p>
              <p className="text-white/65">toast.custom with glass: true</p>
            </div>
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
      ),
    code: `toast.custom((id) => (
  <MyToast onClose={() => toast.dismiss(id)} />
), { glass: true })`,
  },
]

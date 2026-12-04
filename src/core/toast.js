import { createId } from '../utils/create-id.js'
import { toastStore } from './toast-store.js'

function createToast(type, title, options = {}) {
  const id = options.id ?? createId()
  // progress belongs to one call: an update that leaves it out (e.g. the final
  // success) removes the bar instead of keeping the last value.
  toastStore.upsert({ progress: undefined, ...options, id, type, title })
  return id
}

function resolveMessage(message, value) {
  return typeof message === 'function' ? message(value) : message
}

/**
 * Public imperative API. Every call returns the toast id.
 *
 *   toast('Event created')
 *   toast.success('Saved', { description: 'Your changes are live.' })
 *   toast('Deleted', { action: { label: 'Undo', onClick: restore } })
 *   const id = toast.loading('Uploading…')
 *   toast.success('Uploaded', { id })          // updates the same toast
 *   toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: 'Failed' })
 *   toast.custom((id) => <MyToast id={id} />)
 *   toast.dismiss(id)                         // or toast.dismiss() for all
 */
export const toast = Object.assign((title, options) => createToast('default', title, options), {
  success: (title, options) => createToast('success', title, options),
  error: (title, options) => createToast('error', title, options),
  warning: (title, options) => createToast('warning', title, options),
  info: (title, options) => createToast('info', title, options),
  loading: (title, options) => createToast('loading', title, options),

  /** Renders your own JSX inside the toast stack, without the default styling (`glass: true` puts it on glass). */
  custom(content, options = {}) {
    const id = options.id ?? createId()
    toastStore.upsert({ ...options, id, type: 'custom', jsx: typeof content === 'function' ? content(id) : content })
    return id
  },

  /**
   * Shows a loading toast that turns into success or error when the promise settles.
   * success / error can be a value or a function of the result / error.
   * If the resolved message is null or undefined, the toast is dismissed instead.
   * If the user closed the loading toast meanwhile, the result is not shown.
   */
  promise(promise, messages = {}, options = {}) {
    const id = createToast('loading', messages.loading, options)
    const settle = (type, message, value) => {
      const current = toastStore.getSnapshot().find((toast) => toast.id === id)
      if (!current || current.dismissed) return
      const title = resolveMessage(message, value)
      if (title == null) toastStore.dismiss(id)
      else createToast(type, title, { ...options, id })
    }

    Promise.resolve(typeof promise === 'function' ? promise() : promise).then(
      (result) => settle('success', messages.success, result),
      (error) => settle('error', messages.error, error),
    )
    return id
  },

  dismiss: (id) => toastStore.dismiss(id),
})

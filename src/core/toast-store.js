/**
 * Framework-agnostic toast state.
 *
 * A tiny observable store: no React here, so the notification logic stays
 * independent of rendering. The shape (subscribe / getSnapshot) matches
 * React's useSyncExternalStore. The list is replaced on every change, never
 * mutated, so React can compare snapshots by reference.
 *
 * Removal has two steps so the UI can animate the exit:
 *   dismiss(id) -> marks the toast `dismissed` (it starts animating out)
 *   remove(id)  -> deletes it, called by the UI once the exit animation ends
 */
export function createToastStore() {
  let toasts = []
  let version = 0
  const listeners = new Set()

  const emit = () => listeners.forEach((listener) => listener())

  return {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    getSnapshot() {
      return toasts
    },

    /** Adds a toast, or updates the live toast with the same id (e.g. loading -> success). */
    upsert(data) {
      version += 1
      const existing = toasts.find((toast) => toast.id === data.id)

      if (existing && !existing.dismissed) {
        // A new type (loading -> success) is news, so its age starts over; a progress update is not.
        const createdAt = existing.type === data.type ? existing.createdAt : Date.now()
        toasts = toasts.map((toast) => (toast.id === data.id ? { ...toast, ...data, version, createdAt } : toast))
      } else {
        toasts = [
          ...toasts.filter((toast) => toast.id !== data.id),
          { ...data, version, createdAt: Date.now(), dismissed: false },
        ]
      }
      emit()
    },

    /**
     * Starts the exit of one toast, or of all toasts when id is undefined.
     * reason is 'auto' when the timer ran out, 'manual' otherwise.
     */
    dismiss(id, reason = 'manual') {
      const closed = []
      toasts = toasts.map((toast) => {
        if (toast.dismissed || (id !== undefined && toast.id !== id)) return toast
        closed.push(toast)
        return { ...toast, dismissed: reason }
      })
      if (closed.length === 0) return

      emit()
      closed.forEach((toast) => (reason === 'auto' ? toast.onAutoClose?.(toast) : toast.onDismiss?.(toast)))
    },

    remove(id) {
      toasts = toasts.filter((toast) => toast.id !== id)
      emit()
    },
  }
}

/** Shared store: toast() can be called from anywhere, even outside React. */
export const toastStore = createToastStore()

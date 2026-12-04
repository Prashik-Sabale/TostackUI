import { useSyncExternalStore } from 'react'
import { toastStore } from '../core/toast-store.js'

// The server never has toasts, so hydration starts from an empty list too, even if
// toast() ran in the browser before React hydrated.
const EMPTY = Object.freeze([])
const getServerSnapshot = () => EMPTY

/** Subscribes a component to the current list of toasts. */
export function useToasts() {
  return useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, getServerSnapshot)
}

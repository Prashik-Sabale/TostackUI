import { useSyncExternalStore } from 'react'
import { toastStore } from '../core/toast-store.js'

/** Subscribes a component to the current list of toasts. */
export function useToasts() {
  return useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getSnapshot)
}

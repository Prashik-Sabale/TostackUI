let counter = 0

/** Returns a unique, SSR-safe id for a toast (no randomness, no browser APIs). */
export function createId() {
  counter += 1
  return `toast-${counter}`
}

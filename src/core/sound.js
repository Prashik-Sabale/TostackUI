/**
 * Notification sound.
 *
 *   sound={true}                          the built-in tone
 *   sound="/sounds/ping.mp3"              your own file (any URL)
 *   sound={{ src: '/ping.mp3', volume: 0.4 }}
 *   sound={{ volume: 0.3 }}               the built-in tone, quieter
 *
 * The built-in tone is a dynamic import, so it is only downloaded once sound is used.
 */
const DEFAULT_VOLUME = 0.5

let defaultSrc
const loadDefaultSrc = () =>
  (defaultSrc ??= import('../sound/notifi3.mp3').then((module) => module.default))

/** One <audio> per source, reused so repeated toasts don't pile up elements. */
const players = new Map()

export async function playSound(sound) {
  if (!sound || typeof Audio === 'undefined') return

  const config = typeof sound === 'string' ? { src: sound } : sound === true ? {} : sound
  const src = config.src ?? (await loadDefaultSrc())

  let audio = players.get(src)
  if (!audio) {
    audio = new Audio(src)
    players.set(src, audio)
  }
  audio.volume = Math.min(Math.max(config.volume ?? DEFAULT_VOLUME, 0), 1)
  audio.currentTime = 0
  // Browsers block audio until the user has interacted with the page; that is not an error here.
  audio.play().catch(() => {})
}

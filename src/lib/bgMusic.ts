import { loadProfile } from './profile'

// A soft, locally synthesized ambient loop (public/audio/ambient.mp3); no network, keys or user data.
let track: HTMLAudioElement | undefined
let started = false

export function startBgMusic() {
  if (started || loadProfile()?.chime === false) return
  started = true
  track = new Audio(`${import.meta.env.BASE_URL}audio/ambient.mp3`)
  track.loop = true
  track.volume = 0.35
  void track.play().catch(() => { started = false }) // retried on the next gesture
}

export function bgMusicStarted() {
  return started
}

// Pause while the app is in the background, resume when it returns.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!track) return
    if (document.hidden) track.pause()
    else if (started && loadProfile()?.chime !== false) void track.play().catch(() => {})
  })
}

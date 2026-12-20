import { loadProfile } from './profile'

// Soft wooden bars and a singing bowl, calculated by scripts/sounds.mjs (no samples, no licences). All in one key, so sounds that meet fit together.
const FILES = { tap: 'tap.wav', tick: 'tick.wav', success: 'success.mp3', streak: 'streak.mp3', sparkle: 'sparkle.mp3', bell: 'bell.mp3', reminder: 'reminder.mp3' }
export type GameSound = keyof typeof FILES

let context: AudioContext | undefined
const buffers = new Map<GameSound, Promise<AudioBuffer>>()
const playing = new Set<AudioBufferSourceNode>()
const allowed = () => loadProfile()?.chime !== false

const load = (ctx: AudioContext, kind: GameSound) => {
  let buffer = buffers.get(kind)
  if (!buffer) {
    buffer = fetch(`${import.meta.env.BASE_URL}audio/${FILES[kind]}`).then(r => r.arrayBuffer()).then(data => ctx.decodeAudioData(data))
    buffer.catch(() => buffers.delete(kind)) // try again next time
    buffers.set(kind, buffer)
  }
  return buffer
}

/** Browsers start sound only after a touch: call it there, all sounds are then ready. */
export function unlockGameAudio() {
  if (!allowed()) return
  try {
    if (!context) { context = new AudioContext(); for (const kind of Object.keys(FILES) as GameSound[]) load(context, kind).catch(() => {}) }
    if (context.state !== 'running') void context.resume().catch(() => {})
  } catch { /* audio unavailable */ }
}

export function playGameSound(kind: GameSound) {
  if (!allowed()) return
  unlockGameAudio()
  const ctx = context
  if (!ctx) return
  const asked = performance.now()
  load(ctx, kind).then(buffer => {
    // A sound that comes much too late is worse than none.
    if (!allowed() || ctx.state !== 'running' || performance.now() - asked > 1200) return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    // Every touch sounds a little different, like real wood; the steps stay in the scale.
    if (kind === 'tap') source.playbackRate.value = [1, .891, 1.122][Math.floor(Math.random() * 3)]
    source.connect(ctx.destination)
    playing.add(source)
    source.onended = () => { source.disconnect(); playing.delete(source) }
    source.start()
  }).catch(() => { /* audio unavailable */ })
}

export function stopGameAudio() {
  playing.forEach(source => { try { source.stop() } catch { /* already over */ } })
  playing.clear()
}

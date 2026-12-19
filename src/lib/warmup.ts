import { dayArt } from '../data/dayArt'
import { baseVideo, baseExercise } from '../data/program'

// Fetches what the next screens will need while the phone is idle, so the service worker
// has it cached (images CacheFirst, the exercise video as a full 200 response for range playback).
const STATIC = [
  '/vestibu/prep-character.webp', '/vestibu/coach-character.webp', '/vestibu/done-character.webp',
  '/vestibu/bonus-character.webp', '/vestibu/sticker-guide.webp', '/vestibu/sticker-practice.webp',
  '/journal/diff-easier.webp', '/journal/diff-same.webp', '/journal/diff-harder.webp',
  '/videos/workout-sample.webp', '/rewards/chest-closed.webp', '/rewards/chest-open.webp',
]
let done = false
export function warmUp() {
  if (done) return
  done = true
  let completed: number[] = []
  try { completed = JSON.parse(localStorage.getItem('fitjoy.completed') ?? '[]') } catch { /* empty */ }
  const today = Math.min(90, (completed.length ? Math.max(...completed) : 0) + 1)
  const days = [today, today + 1, ...completed.slice(-6)].filter(d => d >= 1 && d <= 90)
  for (const src of [...STATIC, ...days.map(dayArt)]) { const i = new Image(); i.decoding = 'async'; i.src = src }
  const video = baseVideo()
  if (video) fetch(video, { priority: 'low' } as RequestInit).catch(() => {})
  if (video !== baseExercise.video) fetch(baseExercise.video, { priority: 'low' } as RequestInit).catch(() => {})
}

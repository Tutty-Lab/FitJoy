import { dayPictureFiles } from '../components/DayPicture'
import { baseVideo, baseExercise } from '../data/program'

// Fetches what the next screens will need while the phone is idle, so the service worker
// has it cached (images CacheFirst, the exercise video as a full 200 response for range playback).
// The desk room of Home and the poster of the exercise video; below them the drawn scenes of the days.
const STATIC = [`${import.meta.env.BASE_URL}home/study.webp`, `${import.meta.env.BASE_URL}videos/workout-sample.webp`]
let done = false
export function warmUp() {
  if (done) return
  done = true
  let completed: number[] = []
  try { completed = JSON.parse(localStorage.getItem('fitjoy.completed') ?? '[]') } catch { /* empty */ }
  const today = Math.min(90, (completed.length ? Math.max(...completed) : 0) + 1)
  const days = [today, today + 1, ...completed.slice(-6)].filter(d => d >= 1 && d <= 90)
  for (const src of [...STATIC, ...days.flatMap(dayPictureFiles)]) { const i = new Image(); i.decoding = 'async'; i.src = src }
  const video = baseVideo()
  if (video) fetch(video, { priority: 'low' } as RequestInit).catch(() => {})
  if (video !== baseExercise.video) fetch(baseExercise.video, { priority: 'low' } as RequestInit).catch(() => {})
}

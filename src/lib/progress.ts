import { syncWidget } from './widget'
import { dayKey, streakOf } from './game'
import { useEffect, useSyncExternalStore } from 'react'
import { PROGRAM_DAYS, SESSIONS_PER_DAY, TEST_UNLOCK_ALL } from '../data/program'
import { loadProfile, saveProfile } from './profile'
import type { Comparison, DayReflection, Mood } from './profile'
import { pushCompletion } from '../services/remote'

// Completed program days and the dates they were done, cached locally and mirrored to the server when configured.
// A day counts as completed after at least one base-exercise session.
const KEY = 'fitjoy.completed'
const DATES_KEY = 'fitjoy.activeDates'
const listeners = new Set<() => void>()

function read<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as T[]
  } catch {
    return []
  }
}

let cache = { completed: read<number>(KEY), dates: read<string>(DATES_KEY), version: 0 }

export const today = () => dayKey(new Date())

function notify() {
  syncWidget(cache.dates, Boolean(loadProfile()))
  cache = { ...cache, version: cache.version + 1 }
  listeners.forEach(l => l())
}

export function completeDay(day: number) {
  const date = today()
  if (cache.completed.includes(day) && cache.dates.includes(date)) return
  cache = {
    ...cache,
    completed: cache.completed.includes(day) ? cache.completed : [...cache.completed, day].sort((a, b) => a - b),
    dates: cache.dates.includes(date) ? cache.dates : [...cache.dates, date],
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(cache.completed))
    localStorage.setItem(DATES_KEY, JSON.stringify(cache.dates))
  } catch {
    // storage unavailable: keep in-memory
  }
  pushCompletion(day, date)
  notify()
}

// Re-reads the cache after a sign-in pulled this user's history from the server.
export function reloadProgress() {
  cache = { ...cache, completed: read<number>(KEY), dates: read<string>(DATES_KEY) }
  notify()
}

// Number of base-exercise sessions (0–3) done for a program day.
export function sessionsDone(day: number) {
  return (loadProfile()?.lessonCompletions ?? []).filter(k => k.startsWith(`${day}:`)).length
}

// A streak freeze covers yesterday automatically when it was missed but the day before was trained.
export function applyFreeze(dates: string[]) {
  const p = loadProfile()
  if (!p?.freezes) return
  const d = new Date(), y = new Date(d), yy = new Date(d)
  y.setDate(d.getDate() - 1); yy.setDate(d.getDate() - 2)
  const covered = new Set([...dates, ...(p.frozenDates ?? [])])
  if (!covered.has(dayKey(y)) && covered.has(dayKey(yy))) saveProfile({ freezes: p.freezes - 1, frozenDates: [...(p.frozenDates ?? []), dayKey(y)] })
}

/** The day that is open now. */
export function progressNow() {
  const { completed } = cache
  const firstOpen = Array.from({ length: PROGRAM_DAYS }, (_, i) => i + 1).find(d => !completed.includes(d))
  // Advent calendar: the next door opens once the previous day has a session AND a new calendar day has begun.
  const prev = (firstOpen ?? PROGRAM_DAYS + 1) - 1
  const waiting = firstOpen !== undefined && prev >= 1 && loadProfile()?.dayDates?.[prev] === today()
  return { completed, waiting, current: firstOpen === undefined ? PROGRAM_DAYS : waiting ? prev : firstOpen }
}

export function useCompleted() {
  useEffect(() => {
    let last = today()
    applyFreeze(cache.dates)
    const refresh = () => { if (today() !== last) { last = today(); applyFreeze(cache.dates); notify() } }
    const interval = window.setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => { window.clearInterval(interval); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  const { completed, dates } = useSyncExternalStore(
    cb => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => cache,
  )
  const { waiting, current } = progressNow()
  const statusOf = (day: number) =>
    (TEST_UNLOCK_ALL && !completed.includes(day) ? 'current' : day === current && !completed.includes(day) ? 'current' : completed.includes(day) ? 'completed' : 'locked') as 'completed' | 'current' | 'locked'
  return {
    completed,
    dates,
    current,
    // True when today's door is done and tomorrow's is still closed.
    waitingForTomorrow: waiting,
    finished: completed.length >= PROGRAM_DAYS,
    statusOf,
    streak: streakOf([...dates, ...(loadProfile()?.frozenDates ?? [])]),
    doneToday: dates.includes(today()),
  }
}

// Records one session (1–3) of the base exercise; the first one completes and dates the day.
export function completeLesson(day: number, session: number) {
  if (!Number.isInteger(day) || day < 1 || day > PROGRAM_DAYS || !Number.isInteger(session) || session < 1 || session > SESSIONS_PER_DAY) return
  const p = loadProfile()
  const key = `${day}:${Math.min(SESSIONS_PER_DAY, Math.max(1, session))}`
  if (p?.lessonCompletions?.includes(key)) return
  const dayDates = { ...(p?.dayDates ?? {}) }
  dayDates[day] ??= today()
  saveProfile({ lessonCompletions: [...new Set([...(p?.lessonCompletions ?? []), key])], dayDates })
  // First valid completion of a minute earns one heart (spec §6). Idempotent.
  addHeart(day, Math.min(SESSIONS_PER_DAY, Math.max(1, session)) as 1 | 2 | 3, 'minute')
  completeDay(day)
  notify()
}

// ----- V3 resolve-heart model (tim quyết tâm) -----
// Hearts only ever increase. Each key `dayId:minuteSlot:type` can fire at most once,
// so double-clicks, retries, refreshes and multiple tabs never double-count.
export type HeartType = 'minute' | 'resolve'
const heartKey = (day: number, slot: 1 | 2 | 3, type: HeartType) => `${day}:${slot}:${type}`

// Adds a heart event if new. Returns true when a heart was actually added (drive the fly-in on true).
export function addHeart(day: number, slot: 1 | 2 | 3, type: HeartType): boolean {
  if (!Number.isInteger(day) || day < 1 || day > PROGRAM_DAYS) return false
  const p = loadProfile()
  const key = heartKey(day, slot, type)
  const events = p?.heartEvents ?? []
  const date = today()
  if (events.some(e => e.split('@')[0] === key) || dailyHeartCount(date) >= SESSIONS_PER_DAY) return false
  saveProfile({ heartEvents: [...events, key + '@' + date] })
  notify()
  return true
}

export function hasHeart(day: number, slot: 1 | 2 | 3, type: HeartType) {
  return Boolean(loadProfile()?.heartEvents?.some(e => e.split('@')[0] === heartKey(day, slot, type)))
}

// Total resolve hearts = every valid heart event (the HUD wallet count).
function dailyHeartCount(date: string) {
  const profile = loadProfile()
  return (profile?.heartEvents ?? []).filter(event => {
    if (event.includes('@')) return event.endsWith('@' + date)
    if (event.includes(':checkin:')) return event.endsWith(':' + date)
    return profile?.dayDates?.[Number(event.split(':')[0])] === date
  }).length
}

export function checkInToday(day: number) {
  const events = loadProfile()?.heartEvents ?? []
  const suffix = ':checkin:' + today()
  if (dailyHeartCount(today()) >= SESSIONS_PER_DAY || events.some(key => key.endsWith(suffix))) return false
  saveProfile({ heartEvents: [...events, day + suffix] })
  notify()
  return true
}

export function heartsTotal() {
  return (loadProfile()?.heartEvents ?? []).length
}

// Hearts earned on a single program day.
export function heartsOnDay(day: number) {
  return (loadProfile()?.heartEvents ?? []).filter(k => k.startsWith(`${day}:`)).length
}

// ----- V3 voluntary daily reflection (mood + comparison) -----
export function reflectionOf(day: number): DayReflection {
  return loadProfile()?.reflections?.[day] ?? {}
}

function patchReflection(day: number, patch: Partial<DayReflection>) {
  const p = loadProfile()
  const reflections = { ...(p?.reflections ?? {}) }
  reflections[day] = { ...reflections[day], ...patch }
  saveProfile({ reflections })
  notify()
}

export const setMood = (day: number, mood: Mood | null) => patchReflection(day, { mood })
export const setComparison = (day: number, comparison: Comparison | null) => patchReflection(day, { comparison })
export const markReflectionOffered = (day: number) => patchReflection(day, { offered: true })

// Subscribe to any store change (completion, hearts, reflection). Used by useHearts and screens.
export function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

// Live total resolve hearts, re-rendering whenever the store changes.
export function useHearts() {
  return useSyncExternalStore(subscribe, heartsTotal, heartsTotal)
}

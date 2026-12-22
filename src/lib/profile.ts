import { syncWidget } from './widget'
import { pushProfile } from '../services/remote'

// Local cache of the user's profile; mirrored to Supabase when it is configured (services/remote.ts).
export type Profile = {
  gameOnboarded?: boolean
  /** Guests only: completed days when Vestibu last offered to save the progress in an account. */
  saveAsked?: number
  streakGoal?: number
  xp?: number
  /** Streak freezes bought in the shop, and the days they covered. */
  freezes?: number
  /** Workouts left that earn double diamonds (shop booster). */
  boost?: number
  frozenDates?: string[]
  introSeen?: boolean
  /** ISO time the user asked to be reminded about the first self-test. */
  checkReminderAt?: string
  /** User chose "Später fortsetzen" before finishing the first self-test. */
  checkPostponed?: boolean
  lessonCompletions?: string[]
  /** V3 resolve-heart events, idempotency keys `dayId:minuteSlot:type` (type = resolve | minute). */
  heartEvents?: string[]
  /** V3 voluntary daily reflection: mood + comparison, keyed by program day (1..90). */
  reflections?: Record<number, DayReflection>
  /** Favourite bonus exercise picked on every 7th day, and the one drawn in the weekly game (day → exercise id). */
  favorites?: Record<number, string>
  games?: Record<number, string>
  puzzles?: Record<number, { order: number[]; placed: number[] }>
  /** Milestone days whose lucky-wheel spin has been claimed. */
  spins?: number[]
  /** Chapter indices (0-8) whose treasure chest has been opened. */
  treasures?: number[]
  /** Days whose piece of the treasure map has been put in place (1..90); a completed day not in here still waits. */
  mapPieces?: number[]
  /** The chest at the end of the map has been opened. */
  codeOpened?: boolean
  // Date (YYYY-MM-DD) each day was first completed; drives the advent-calendar unlock.
  dayDates?: Record<number, string>
  name: string
  email: string
  username?: string
  access?: {active:boolean; source?:string; valid_until?:string|null; organization?:string|null}
  goal?: string
  activity?: string
  focus?: string[]
  height?: number
  weight?: number
  waist?: number
  goalWeight?: number
  hip?: number
  workoutTime?: string
  reminders?: boolean[]
  onboarded?: boolean
  pushAlerts?: boolean
  chime?: boolean
  reminderTimes?: string[]
  history?: Measurement[]
  photos?: { before?: string; after?: string }
  role?: 'user' | 'admin'
  checks?: { start?: import('./checks').Check; end?: import('./checks').Check }
  daily?: Record<string, boolean[]>
}

export type Mood = 'uncomfortable' | 'tired' | 'neutral' | 'okay' | 'great'
export type Comparison = 'harder' | 'same' | 'easier'
export type DayReflection = { mood?: Mood | null; comparison?: Comparison | null; offered?: boolean }

export type Measurement = { date: string; weight: number; waist: number; hip: number }

// Records today's body measurements, replacing any entry already logged today.
export function logMeasurement(m: Omit<Measurement, 'date'>): Profile {
  const date = new Date().toISOString().slice(0, 10)
  const history = (loadProfile()?.history ?? []).filter(h => h.date !== date)
  return saveProfile({ ...m, history: [...history, { date, ...m }] })
}

const KEY = 'fitjoy.profile'

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Profile) : null
  } catch {
    return null
  }
}

/** Guests use the app without an account; their progress stays on this device. */
export const hasAccount = (p = loadProfile()) => Boolean(p?.username || p?.email)

export function saveProfile(patch: Partial<Profile>): Profile {
  const next = { ...(loadProfile() ?? { name: '', email: '' }), ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // storage unavailable: keep going in-memory
  }
  pushProfile(next)
  return next
}

export function signOut() {
  syncWidget([], false)
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

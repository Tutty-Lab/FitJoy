import { syncWidget } from '../lib/widget'
import { api, apiEnabled, getToken, setToken } from '../lib/api'
import { mergeGuest } from '../lib/mergeGuest'

// Server adapter (FitJoy API on Vercel + Neon). The app reads from localStorage as a fast local
// cache; these functions keep that cache and the database in step. Every function is a no-op
// when the API is not enabled.

const KEYS = { profile: 'fitjoy.profile', completed: 'fitjoy.completed', dates: 'fitjoy.activeDates', catalog: 'fitjoy.catalog', guest: 'fitjoy.guest' }

type ServerUser = { access?: import('../lib/profile').Profile['access']; username?: string | null; email: string | null; name: string; role: 'user' | 'admin'; data: Record<string, unknown> }

type Me = { user: ServerUser; completed: number[]; dates: string[] }
type Guest = { profile: Record<string, unknown>; completed: number[]; dates: string[] }

const stored = <T,>(key: string, fallback: T): T => { try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback } catch { return fallback } }
const signedIn = () => apiEnabled && !!getToken()

let profileTimer: ReturnType<typeof setTimeout> | undefined
// Debounced so rapid +/- taps send one write. Photos stay on the device (too big for a row).
export function pushProfile(p: { name: string; email: string; photos?: unknown } & Record<string, unknown>) {
  if (!signedIn()) return
  clearTimeout(profileTimer)
  profileTimer = setTimeout(() => {
    const { photos: _photos, role: _role, email: _email, ...data } = p
    api('me', { method: 'PUT', body: { name: p.name, data } }).catch(console.error)
  }, 600)
}

export async function pushCompletion(day: number, date: string) {
  if (!signedIn()) return
  await api('completions', { method: 'POST', body: { day, date } }).catch(console.error)
}

// Writes a signed-in user's server state into the local cache.
export function cacheUser(user: ServerUser, completed: number[] = [], dates: string[] = []) {
  const local = JSON.parse(localStorage.getItem(KEYS.profile) ?? '{}')
  localStorage.setItem(KEYS.profile, JSON.stringify({ ...user.data, photos: local.photos, name: user.name, username: user.username ?? '', email: user.email ?? '', role: user.role, access: user.access }))
  localStorage.setItem(KEYS.completed, JSON.stringify(completed))
  localStorage.setItem(KEYS.dates, JSON.stringify(dates))
  syncWidget(dates, true)
}

/** What was done on this device without an account; null when an account is in use. Read it before signing in. */
export function guestProgress(): Guest | null {
  const profile = stored<Guest['profile'] | null>(KEYS.profile, null)
  if (!profile || profile.username || profile.email) return null
  return { profile, completed: stored<number[]>(KEYS.completed, []), dates: stored<string[]>(KEYS.dates, []) }
}
/** Holds a guest's progress until the server has it (see pullUser). */
export const holdGuest = (guest: Guest) => localStorage.setItem(KEYS.guest, JSON.stringify(guest))

async function addGuest(me: Me, guest: Guest): Promise<Me> {
  const { name: _n, email: _e, username: _u, role: _r, access: _a, photos: _p, ...mine } = guest.profile
  const data = mergeGuest(me.user.data ?? {}, mine)
  const dayDates = (mine.dayDates ?? {}) as Record<number, string>
  const days = guest.completed.map(day => ({ day, date: dayDates[day] ?? guest.dates.at(-1) }))
  try {
    await api('me', { method: 'PUT', body: { name: me.user.name, data, days, dates: guest.dates } })
    localStorage.removeItem(KEYS.guest)
  } catch (e) {
    console.error(e) // still held on the device: the next start tries again
  }
  return { user: { ...me.user, data }, completed: [...new Set([...me.completed, ...guest.completed])].sort((a, b) => a - b), dates: [...new Set([...me.dates, ...guest.dates])].sort() }
}

// Refreshes the cache from the server. Returns the user's role, or null if signed out.
export async function pullUser(): Promise<'user' | 'admin' | null> {
  if (!signedIn()) return null
  try {
    let me = await api<Me>('me')
    const guest = stored<Guest | null>(KEYS.guest, null)
    if (guest) me = await addGuest(me, guest)
    cacheUser(me.user, me.completed, me.dates)
    return me.user.role
  } catch (e) {
    // An expired or revoked token signs the device out.
    if ((e as { status?: number }).status === 401) {
      setToken(null)
      clearLocalUser()
    }
    return null
  }
}

export async function pullCatalog() {
  if (!apiEnabled) return
  try {
    localStorage.setItem(KEYS.catalog, JSON.stringify(await api('catalog')))
  } catch {
    // keep the cached catalog when offline
  }
}

export async function pushCatalog(day: number, data: object | null) {
  if (!apiEnabled) return
  if (data === null) await api(`catalog?day=${day}`, { method: 'DELETE' })
  else await api('catalog', { method: 'PUT', body: { day, data } })
}

export function clearLocalUser() {
  syncWidget([], false)
  for (const k of [KEYS.profile, KEYS.completed, KEYS.dates, KEYS.guest]) localStorage.removeItem(k)
}

import { L } from '../lib/i18n'
import { api, apiEnabled, getToken, setToken } from '../lib/api'
import { gameKey } from '../lib/puzzle'
import { loadProfile, saveProfile } from '../lib/profile'
import { reloadProgress } from '../lib/progress'
import { applyTheme } from '../lib/theme'
import { clearLocalUser, guestProgress, holdGuest, pullUser } from './remote'

// Username/password accounts in Neon; legacy emails still work for sign-in.

export type AuthResult = { ok: true } | { ok: false; error: string }
type AuthResponse = { token: string }

const message = (e: unknown) => (e instanceof Error ? e.message : L('Etwas ist schiefgelaufen', 'Đã có lỗi xảy ra'))

export async function signIn(username: string, password: string): Promise<AuthResult> {
  if (!apiEnabled) {
    saveProfile({ username, email: '', name: username })
    return { ok: true }
  }
  return openSession('auth/login', { username, password })
}

/** Signs in with the ID token Google returned; the server creates the account on first use. */
export const signInWithGoogleToken = (token: string, nonce: string) => openSession('auth/google', { token, nonce })

async function openSession(path: string, body: object): Promise<AuthResult> {
  const guest = guestProgress()
  try {
    const r = await api<AuthResponse>(path, { method: 'POST', body })
    setToken(r.token)
    if (guest) holdGuest(guest) // pullUser adds it to the account
    if (!await pullUser()) {
      setToken(null)
      return { ok: false, error: L('Konto konnte nicht geladen werden. Bitte melde dich erneut an.', 'Không tải được tài khoản. Vui lòng đăng nhập lại.') }
    }
    applyTheme()
    reloadProgress()
    return { ok: true }
  } catch (e) {
    return { ok: false, error: message(e) }
  }
}

/** After signing in: redeem a waiting invitation, then say which screen comes next. */
export async function afterSignIn(search: string): Promise<{ ok: true; to: string } | { ok: false; error: string }> {
  const invite = new URLSearchParams(search).get('invite')
  if (invite) {
    try { await api('redeem', { method: 'POST', body: { code: invite } }); await pullUser() }
    catch (e) { return { ok: false, error: e instanceof Error ? e.message : L('Einladung konnte nicht eingelöst werden', 'Không thể dùng mã mời') } }
  }
  const p = loadProfile()
  return { ok: true, to: p?.role === 'admin' ? '/admin' : !p?.gameOnboarded ? '/onboarding' : p.checks?.start || p.checkPostponed ? '/' : '/check/start' }
}

export async function signUp(name: string, username: string, password: string): Promise<AuthResult> {
  if (!apiEnabled) {
    saveProfile({ name, username: username.trim().toLowerCase(), email: '' })
    return { ok: true }
  }
  return openSession('auth/signup', { name, username, password })
}

// Permanently deletes the account on the server (when signed in there), then this device's copy.
export async function deleteAccount(): Promise<AuthResult> {
  try {
    if (apiEnabled && getToken()) await api('me', { method: 'DELETE' })
    setToken(null)
    for (const game of ['memory', 'lotus', 'puzzle0', 'puzzle1', 'puzzle2']) localStorage.removeItem(gameKey(game))
    clearLocalUser()
    localStorage.removeItem('fitjoy.firedReminders')
    reloadProgress()
    return { ok: true }
  } catch (e) {
    return { ok: false, error: message(e) }
  }
}

// Tokens are stateless, so signing out is dropping it from this device.
export async function signOutEverywhere() {
  setToken(null)
  clearLocalUser()
  reloadProgress()
}

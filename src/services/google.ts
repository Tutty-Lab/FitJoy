import { Capacitor } from '@capacitor/core'
import { apiEnabled } from '../lib/api'
import { L } from '../lib/i18n'
import { signInWithGoogleToken, type AuthResult } from './auth'

// Google sign-in by redirect: this page → accounts.google.com → /auth/google with a signed ID token,
// which api/auth/_google.ts checks. The client id is public; there is no secret in this flow.
const CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
const ready = apiEnabled && !!CLIENT_ID
const KEY = 'fitjoy.google'

// Google blocks its sign-in inside app web views, so the iOS app needs a native plugin first.
// Without a client id the button only shows in development.
export const googleVisible = !Capacitor.isNativePlatform() && (ready || import.meta.env.DEV)

const failed = () => L('Die Anmeldung mit Google hat nicht geklappt. Bitte versuch es noch einmal.', 'Đăng nhập với Google chưa được. Bạn thử lại nhé.', 'Google sign-in did not work. Please try again.')

/** Leaves for Google. Returns a message when that is not possible yet. */
export function startGoogle(): string {
  if (!ready) return L('Google ist noch nicht verbunden (Client-ID fehlt).', 'Chưa kết nối với Google (còn thiếu mã Client ID).', 'Google is not connected yet (client ID missing).')
  const nonce = crypto.randomUUID(), state = crypto.randomUUID()
  sessionStorage.setItem(KEY, JSON.stringify({ nonce, state, search: location.search }))
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: `${location.origin}/auth/google`, response_type: 'id_token',
    scope: 'openid email profile', prompt: 'select_account', nonce, state,
  }))
  return ''
}

async function finish(): Promise<AuthResult & { search: string }> {
  const answer = new URLSearchParams(location.hash.slice(1))
  history.replaceState(history.state, '', location.pathname) // keep the token out of the history
  let sent: { nonce?: string; state?: string; search?: string } = {}
  try { sent = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') } catch { /* treated as failed below */ }
  sessionStorage.removeItem(KEY)
  const search = sent.search ?? '', token = answer.get('id_token')
  if (answer.get('error') === 'access_denied') return { ok: false, error: '', search }
  if (!token || !sent.nonce || !sent.state || answer.get('state') !== sent.state) return { ok: false, error: failed(), search }
  return { ...await signInWithGoogleToken(token, sent.nonce), search }
}

let pending: ReturnType<typeof finish> | undefined
/** Handles Google's answer once, also when React mounts the page twice. */
export const finishGoogle = () => (pending ??= finish())

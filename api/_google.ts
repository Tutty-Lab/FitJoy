import { createPublicKey, verify } from 'node:crypto'

// Checks a Google ID token (RS256) against Google's public keys. No client secret is needed for this flow.
const KEYS_URL = 'https://www.googleapis.com/oauth2/v3/certs'
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com']

type Jwk = { kid: string; kty: string; n: string; e: string }
export type GoogleUser = { sub: string; email: string; name: string }

let cache: { keys: Jwk[]; until: number } | undefined
async function googleKey(kid: string) {
  if (!cache || cache.until < Date.now() || !cache.keys.some(k => k.kid === kid)) {
    const res = await fetch(KEYS_URL)
    if (!res.ok) throw new Error(`Google keys: ${res.status}`)
    cache = { keys: ((await res.json()) as { keys: Jwk[] }).keys, until: Date.now() + 36e5 }
  }
  return cache.keys.find(k => k.kid === kid)
}

const part = (s: string) => JSON.parse(Buffer.from(s, 'base64url').toString()) as Record<string, unknown>

/** The Google user, or null when the token is not a valid, current one made for this app and this sign-in (nonce). */
export async function verifyGoogleToken(token: string, nonce: string, clientId: string): Promise<GoogleUser | null> {
  const [head, payload, signature, rest] = token.split('.')
  if (!head || !payload || !signature || rest !== undefined || !nonce || !clientId) return null
  let h: Record<string, unknown>, c: Record<string, unknown>
  try { h = part(head); c = part(payload) } catch { return null }
  if (h.alg !== 'RS256' || typeof h.kid !== 'string') return null
  if (c.aud !== clientId || !ISSUERS.includes(String(c.iss)) || c.nonce !== nonce) return null
  if (typeof c.exp !== 'number' || c.exp * 1000 < Date.now()) return null
  if (typeof c.sub !== 'string' || !c.sub || typeof c.email !== 'string' || c.email_verified !== true) return null
  const jwk = await googleKey(h.kid)
  if (!jwk) return null
  const key = createPublicKey({ key: { kty: jwk.kty, n: jwk.n, e: jwk.e }, format: 'jwk' })
  if (!verify('RSA-SHA256', Buffer.from(`${head}.${payload}`), key, Buffer.from(signature, 'base64url'))) return null
  return { sub: c.sub, email: c.email.toLowerCase(), name: typeof c.name === 'string' ? c.name.trim().slice(0, 120) : '' }
}

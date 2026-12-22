import { body, issueToken, route, sql } from '../_lib.js'
import { verifyGoogleToken } from '../_google.js'

// Signs in with a Google ID token and creates the account on first use.
export default route({
  async POST(req, res) {
    const clientId = process.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) return res.status(503).json({ error: 'Google sign-in is not set up yet' })
    const { token, nonce } = body<{ token?: string; nonce?: string }>(req)
    const g = await verifyGoogleToken(String(token ?? ''), String(nonce ?? ''), clientId)
    if (!g) return res.status(401).json({ error: 'Google sign-in failed. Please try again.' })
    const [known] = await sql`select id, username, email, name, role, data from users where google_sub = ${g.sub}`
    const [user] = known ? [known] : await sql`insert into users (google_sub, email, name) values (${g.sub}, ${g.email}, ${g.name || g.email.split('@')[0]}) on conflict do nothing returning id, username, email, name, role, data`
    // Never attach Google to an existing password account by e-mail alone: that address was not verified at sign-up.
    if (!user) return res.status(409).json({ error: 'This e-mail already has an account. Please sign in with your password.' })
    return { token: issueToken(user.id, user.role), user }
  },
})

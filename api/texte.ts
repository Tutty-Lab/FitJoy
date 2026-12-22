import { createHash } from 'node:crypto'
import { body, route, sql } from './_lib.js'

// What the client writes on the page /texte/: one row per text or note, so two devices never overwrite each other's work.
// Only the code in their link opens it. This file is public, so it holds just the hash of each code.
const SPACES: Record<string, string> = {
  '5a6c87577dc4ad93963ef146543beb1e272f9dd97d3deed4e0707c9a15dc2425': 'michaela',
  'f23cf02f2f5d36c50a4a85f3d64b07a47e00c9f9dcce42afb49119d83f2ed9e1': 'probe',
}
const MAX_ROWS = 4000
type Change = [entry: string, value: string | null]

// Same as db/migrations/0007_review_texts.sql; made on first use, so nobody has to run it by hand.
let table: Promise<unknown> | undefined
const ready = () => (table ??= sql`create table if not exists review_texts (space text not null, id text not null, entry text not null, value text, updated_at bigint not null, primary key (space, id))`.catch(e => { table = undefined; throw e }))

const valid = (c: unknown): c is Change => Array.isArray(c) && typeof c[0] === 'string' && /^(text|note|pins|ok|brand)\|/.test(c[0]) && c[0].length <= 2000 && (c[1] === null || (typeof c[1] === 'string' && c[1].length <= 20000))

export default route({
  // `set` holds the changes to save (null takes one back); the answer holds everything changed since `since`.
  async POST(req, res) {
    const { code, set = [], since = 0 } = body<{ code?: string; set?: Change[]; since?: number }>(req) ?? {}
    const space = SPACES[createHash('sha256').update(String(code ?? '')).digest('hex')]
    if (!space) return res.status(403).json({ error: 'Unknown link' })
    if (!Array.isArray(set) || set.length > 200 || !set.every(valid)) return res.status(400).json({ error: 'Invalid changes' })
    await ready()
    const now = Date.now()
    if (set.length) {
      const [{ n }] = await sql`select count(*) as n from review_texts where space = ${space}`
      if (Number(n) + set.length > MAX_ROWS) return res.status(413).json({ error: 'Too many entries' })
      await sql.transaction(set.map(([entry, value]) => sql`insert into review_texts (space, id, entry, value, updated_at) values (${space}, ${createHash('sha256').update(entry).digest('hex')}, ${entry}, ${value}, ${now})
        on conflict (space, id) do update set value = excluded.value, updated_at = excluded.updated_at`))
    }
    const rows = await sql`select entry, value, updated_at from review_texts where space = ${space} and updated_at > ${Number(since) || 0} order by updated_at`
    res.setHeader('Cache-Control', 'no-store')
    return { now, rows: rows.map(r => [r.entry, r.value, Number(r.updated_at)]) }
  },
})

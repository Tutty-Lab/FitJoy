type Data = Record<string, unknown>
const isMap = (v: unknown): v is Data => typeof v === 'object' && v !== null && !Array.isArray(v)
// Lists that only ever grow. Other lists (reminder times, focus…) are settings: the account's version wins.
const GROWING = ['lessonCompletions', 'heartEvents', 'treasures', 'mapPieces', 'spins', 'frozenDates']
// Heart events end in "@date"; the part before it may count only once.
const idOf = (v: unknown) => String(v).split('@')[0]

/** Adds what a guest did to an account. Where both have an answer, the account's stays. */
export function mergeGuest(account: Data, guest: Data): Data {
  const out: Data = { ...guest, ...account }
  for (const [key, mine] of Object.entries(guest)) {
    const theirs = account[key]
    if (GROWING.includes(key) && Array.isArray(theirs) && Array.isArray(mine)) {
      const have = new Set(theirs.map(idOf))
      out[key] = [...theirs, ...mine.filter(v => !have.has(idOf(v)))]
    } else if (isMap(theirs) && isMap(mine)) out[key] = { ...mine, ...theirs }
  }
  return out
}

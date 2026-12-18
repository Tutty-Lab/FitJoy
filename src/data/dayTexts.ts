// Admin overrides for the texts people see each day (Home title, Home question, journal story),
// per language. Stored with the program catalog (`texts` on each day) and synced from /api/catalog.
export type TextLang = 'de' | 'vi' | 'en'
export type TextKey = 'title' | 'invite' | 'story' | 'spot'
export type DayTexts = Partial<Record<TextKey, Partial<Record<TextLang, string>>>>

let raw = '', parsed: Record<string, { texts?: DayTexts }> = {}
export function dayTexts(day: number): DayTexts {
  try {
    const now = localStorage.getItem('fitjoy.catalog') ?? '{}'
    if (now !== raw) { raw = now; parsed = JSON.parse(now) }
    return parsed[day]?.texts ?? {}
  } catch { return {} }
}

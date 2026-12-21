import { dayStory } from './storyDays'
// Der Gleichgewichts-Code: 90-day plan. Texts come from Michaela's Excel via
// vestibu-inhalte.json (regenerate with scripts/import-vestibu.py, no code changes needed).
import content from './vestibu-inhalte.json'
import contentVi from './vestibu-inhalte.vi.json'
import daily from './bonusDays.de.json'
import { bonusVi } from './bonusDays.vi'
import { bonusKind, FAVORITE_DAYS, GAME_DAYS } from './bonusSchedule'
import { L, lang, uiLang } from '../lib/i18n'

export const PROGRAM_DAYS = 90
/** Days open without access. Provisional until the client decides; keep FREE_DAYS in api/_access.ts the same. */
export const FREE_DAYS = 3
export const SESSIONS_PER_DAY = 3
export const PRACTICE_SECONDS = 60

// TEMP for customer testing: every day is open. Set back to false to restore the advent-calendar unlock.
// Local dev only: every day is open for reviewing screens. Production builds stay locked.
export const TEST_UNLOCK_ALL = import.meta.env.DEV

export type BonusCategory = 'Gleichgewicht' | 'Wahrnehmung' | 'Entspannung' | 'Bewegung' | 'Ergänzung'
export type BonusExercise = { id: string; nr?: string; kategorie?: BonusCategory; titel: string; anleitung: string }
export type ProgramDay = { tag: number; phase: string; begruessung: string; affirmation: string; bonusImpuls: string; bonusUebung: string | null }

export const programDays = content.tage as ProgramDay[]
export const bonusExercises = content.bonusUebungen as BonusExercise[]

// The one base exercise, identical for all 90 days and done up to three times a day.
export const baseExercise = {
  title: 'Grundübung',
  original:
    'Stell dich aufrecht hin, oder setze dich aufrecht auf einen stabilen Stuhl mit beiden Füße am Boden. Hebe ein Knie langsam an und neige gleichzeitig den Kopf behutsam in seine Richtung. Nähere beide nur so weit einander an, wie es angenehm bleibt, halte die Position während du deine Affirmation sprichst und kehre langsam in die aufrechte Ausgangsposition zurück. Wechsle die Seite und führe die Bewegung abwechselnd zweimal mit jedem Knie aus.',
  steps: [
    'Stell dich aufrecht hin oder setz dich aufrecht auf einen stabilen Stuhl, beide Füße am Boden.',
    'Hebe ein Knie langsam an und neige gleichzeitig den Kopf behutsam in seine Richtung.',
    'Nähere Kopf und Knie nur so weit an, wie es angenehm bleibt.',
    'Halte die Position, während du deine Affirmation laut sprichst.',
    'Kehre langsam in die aufrechte Ausgangsposition zurück.',
    'Wechsle die Seite – abwechselnd zweimal mit jedem Knie.',
  ],
  // AI-generated video to be supplied; placeholder until then.
  video: '/videos/workout-sample.mp4',
}

const clampDay = (day: number) => Math.min(PROGRAM_DAYS, Math.max(1, Math.floor(day)))

// Admin edits live in the shared catalog cache (fitjoy.catalog, mirrored to workout_overrides):
// day 1–90 = per-day text overrides, day 0 = program-wide settings (base exercise video).
type Overrides = Record<number, Partial<ProgramDay> & { video?: string }>
export const CATALOG_KEY = 'fitjoy.catalog'
export function readOverrides(): Overrides {
  try {
    return JSON.parse(localStorage.getItem(CATALOG_KEY) ?? '{}') as Overrides
  } catch {
    return {}
  }
}
const pickText = (o: Partial<ProgramDay> = {}) => Object.fromEntries((['begruessung', 'affirmation', 'bonusImpuls', 'bonusUebung'] as const).filter(k => o[k] !== undefined).map(k => [k, o[k]]))

export const excelDay = (day: number): ProgramDay => programDays[clampDay(day) - 1]
export const dayContent = (day: number): ProgramDay => ({ ...excelDay(day), ...pickText(readOverrides()[clampDay(day)]) })
export const baseVideo = () => readOverrides()[0]?.video || baseExercise.video

export const phaseIndex = (day: number) => Math.ceil(clampDay(day) / 30)

// One bonus exercise per day (customer file of 29.11.2026, bonusDays.de.json). Category and Vietnamese text
// come from the older exercise library when the title is the same there.
const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const inLibrary = (titel: string) => bonusExercises.find(b => plain(b.titel) === plain(titel))
// An exercise that is also in the library takes the library's id, so its demo clip (bonusVideos.ts) and admin picks match.
export const dailyExercises: BonusExercise[] = daily.days.map(({ id, titel, anleitung }) => { const l = inLibrary(titel); return { id: l?.id ?? id, titel, anleitung, kategorie: l?.kategorie } })
/** The id in the customer file (bonusDays.*), which keys the Vietnamese texts. */
const fileId = new Map(dailyExercises.map((b, i) => [b.id, daily.days[i].id]))
const byFileId = new Map([...fileId].map(([id, file]) => [file, id]))
export const exerciseById = (id?: string | null): BonusExercise | undefined => { const real = id ? byFileId.get(id) ?? id : undefined; return real ? dailyExercises.find(b => b.id === real) ?? bonusExercises.find(b => b.id === real) : undefined }

// Days for choosing a favourite or playing a game have no exercise of their own, unless the admin sets one.
export function bonusFor(day: number): BonusExercise | undefined {
  const d = clampDay(day)
  return exerciseById(dayContent(d).bonusUebung) ?? (bonusKind(d) === 'exercise' ? dailyExercises[d - 1] : undefined)
}

// ---- User-facing, language-aware views (admin keeps working on the German originals above) ----
type ViDay = { begruessung: string; bonusImpuls: string; phase: string; affirmation?: string }
const viDays = contentVi.tage as ViDay[]

// Per-day affirmation: German from the companion story, Vietnamese from the vi content file; fall back to a default.
export const affirmationFor = (day: number) => readOverrides()[clampDay(day)]?.affirmation || (lang === 'vi'
  ? viDays[clampDay(day) - 1]?.affirmation || dayContent(day).affirmation
  : dayStory(day)?.affirmation || dayContent(day).affirmation)
  || L('Ich stehe sicher. Mein Gleichgewicht wird jeden Tag stärker.', 'Tôi đứng vững. Sự thăng bằng của tôi mỗi ngày một mạnh hơn.')
const viBonus = contentVi.bonusUebungen as Record<string, { titel: string; anleitung: string }>

export const localDay = (day: number): ProgramDay => (lang === 'vi' ? { ...dayContent(day), ...viDays[clampDay(day) - 1], ...pickText(readOverrides()[clampDay(day)]) } : dayContent(day))
export function localExercise(b: BonusExercise): BonusExercise {
  if (lang !== 'vi') return b
  const library = inLibrary(b.titel)
  return { ...b, ...(bonusVi[fileId.get(b.id) ?? b.id] ?? viBonus[b.id] ?? (library && viBonus[library.id])) }
}
export function localBonusFor(day: number): BonusExercise | undefined {
  const b = bonusFor(day)
  return b && localExercise(b)
}
// The six bonus exercises before a "Lieblingsübung" day.
export const weekExercises = (day: number) => Array.from({ length: 6 }, (_, i) => localBonusFor(day - 6 + i)).filter(b => b !== undefined)
// What a game can draw: the user's favourites plus the exercises that special days no longer show.
// Until there are six, the latest bonus exercises fill up. The customer has not fixed this rule yet.
export function gamePool(day: number, favorites: string[]): BonusExercise[] {
  const freed = [...FAVORITE_DAYS, ...Object.keys(GAME_DAYS).map(Number)].filter(d => d <= day).sort((a, b) => a - b).map(d => dailyExercises[d - 1].id)
  const latest = Array.from({ length: day - 1 }, (_, i) => bonusFor(day - 1 - i)?.id)
  const wanted = [...new Set([...favorites, ...freed])]
  for (const id of latest) if (id && wanted.length < 6 && !wanted.includes(id)) wanted.push(id)
  return wanted.map(exerciseById).filter(b => b !== undefined).map(localExercise)
}
// Distinct bonus exercises already unlocked by day 1..day — the pool the reward wheel draws from.
export function bonusesUpTo(day: number): BonusExercise[] {
  const seen = new Map<string, BonusExercise>()
  for (let d = 1; d <= clampDay(day); d++) { const b = localBonusFor(d); if (b) seen.set(b.id, b) }
  return [...seen.values()]
}
const categoryVi: Record<BonusCategory, string> = { Gleichgewicht: 'Thăng bằng', Wahrnehmung: 'Cảm nhận', Entspannung: 'Thư giãn', Bewegung: 'Vận động', Ergänzung: 'Bổ trợ' }
const categoryEn: Record<BonusCategory, string> = { Gleichgewicht: 'Balance', Wahrnehmung: 'Awareness', Entspannung: 'Relaxation', Bewegung: 'Movement', Ergänzung: 'Extra' }
export const categoryLabel = (c?: BonusCategory) => c ? L(c, categoryVi[c] ?? c, categoryEn[c] ?? c) : L('Bonusübung', 'Bài bonus', 'Bonus exercise')

// Base exercise steps per language; the admin can replace them (catalog day 0 → steps).
export const baseStepsOriginal: Record<'de' | 'vi' | 'en', string[]> = {
  de: baseExercise.steps,
  vi: [
        'Đứng thẳng hoặc ngồi thẳng trên một chiếc ghế chắc chắn, hai bàn chân đặt trên sàn.',
        'Nâng chậm một đầu gối, đồng thời nghiêng đầu nhẹ nhàng về phía đầu gối đó.',
        'Đưa đầu và đầu gối lại gần nhau chỉ trong mức còn dễ chịu.',
        'Giữ tư thế trong khi đọc to câu khẳng định của bạn.',
        'Từ từ trở về tư thế đứng/ngồi thẳng ban đầu.',
        'Đổi bên – luân phiên mỗi đầu gối hai lần.',
  ],
  en: [
        'Stand tall or sit upright on a sturdy chair with both feet on the floor.',
        'Slowly raise one knee and gently tilt your head toward it.',
        'Bring your head and knee closer only as far as feels comfortable.',
        'Hold the position as you say your affirmation aloud.',
        'Slowly return to your upright starting position.',
        'Alternate sides, repeating twice with each knee.',
  ],
}
const baseTitles = { de: baseExercise.title, vi: 'Bài tập cơ bản', en: 'Basic exercise' }
const textLang = () => (uiLang === 'vi' ? 'vi' : uiLang === 'en' ? 'en' : 'de') as 'de' | 'vi' | 'en'
export const baseSteps = (l: 'de' | 'vi' | 'en') => { const o = (readOverrides()[0] as { steps?: Partial<Record<string, string[]>> } | undefined)?.steps?.[l]; return o?.length ? o : baseStepsOriginal[l] }
export const baseText = {
  get title() { return baseTitles[textLang()] },
  get steps() { return baseSteps(textLang()) },
}

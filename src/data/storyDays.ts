import { dayTexts } from './dayTexts'
// "Schatzsuche – Momente sammeln": official 90-day companion story (one short story per day, read after the exercise).
// Source: Vestibu_90_Tage_Begleitgeschichte.xlsx, sheet "Vestibu · 90 Tagesfolgen". Vietnamese: storyDays.vi.json.
import data from './storyDays.de.json'
import dataVi from './storyDays.vi.json'
import { L } from '../lib/i18n'

export type DayStory = { day: number; phase: string; story: string; affirmation: string }
const days = data.days as DayStory[]

export const storyIntro = data.intro as string
export const dayStory = (day: number): DayStory | undefined => days[day - 1]
// The same full story in both languages.
export const baseDayStory = (day: number) => ({ de: days[day - 1]?.story ?? '', vi: dataVi.days[day - 1] ?? '', en: '' })
export const dayStoryText = (day: number) => { const b = baseDayStory(day), o = dayTexts(day).story; return L(o?.de || b.de, o?.vi || b.vi, o?.en || o?.de || b.de) }

const phaseVi: Record<string, string> = {
  'Ankommen und bemerken': 'Bắt đầu và để ý',
  'Spuren im Alltag verbinden': 'Nối các dấu vết thường ngày',
  'Regelmäßig tun und weiter entdecken': 'Đều đặn và khám phá tiếp',
}
export const phaseTitle = (day: number) => { const p = dayStory(day)?.phase ?? ''; return L(p, phaseVi[p] ?? p) }

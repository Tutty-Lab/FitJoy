import { PROGRAM_DAYS, taskText, tasks } from '../data/balanceCheck'
import { avgSafety, type Check } from './checks'
import { locale } from './i18n'
import { loadProfile, saveProfile } from './profile'
import { sessionsDone } from './progress'

// The treasure at the end: the map leads to a chest by the lighthouse, the second self-test opens it, and inside lies
// the person's own balance code – what they practised and what they have gained since day 1.

/** Chapters (0–8) whose ten days are all done; each brings one sign of the code. */
export const signsFound = (completed: number[]) => Array.from({ length: 9 }, (_, c) => c).filter(c => Array.from({ length: 10 }, (_, i) => c * 10 + i + 1).every(d => completed.includes(d)))

export type ChestState = 'far' | 'test' | 'ready' | 'open'
/** far: still practising · test: 90 days done, the second self-test is missing · ready: can be opened · open: has been opened */
export function chestState(completed: number[]): ChestState {
  const p = loadProfile()
  if (completed.length < PROGRAM_DAYS) return 'far'
  if (!p?.checks?.start || !p.checks.end) return 'test'
  return p.codeOpened ? 'open' : 'ready'
}
export const markOpened = () => { if (!loadProfile()?.codeOpened) saveProfile({ codeOpened: true }) }

export type Gain = { title: string; unit: string; from: string; to: string }
export type BalanceCode = { name: string; days: number; minutes: number; date: string; steady?: [number, number]; gains: Gain[]; sample?: boolean }

const num = (c: Check, id: string) => { const v = c.entries[id]?.value.trim().replace(',', '.'); return v ? Number(v) : NaN }
const say = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 })
/** Only what grew is written down, the biggest steps first: nobody finds a loss in the chest. All values are on the results page. */
export function gainsOf(start?: Check, end?: Check) {
  if (!start || !end) return { gains: [] as Gain[] }
  const gains = tasks.map(t => ({ t, from: num(start, t.id), to: num(end, t.id), goal: Number(t.detail.match(/\d+/)?.[0] ?? 10) }))
    .filter(g => Number.isFinite(g.from) && Number.isFinite(g.to) && g.to > g.from)
    .sort((a, b) => (b.to - b.from) / b.goal - (a.to - a.from) / a.goal).slice(0, 3)
    .map(({ t }) => ({ title: taskText(t).title, unit: taskText(t).unit, from: say(num(start, t.id)), to: say(num(end, t.id)) }))
  const a = avgSafety(start), b = avgSafety(end), one = (n: number) => Math.round(n * 10) / 10
  return { gains, steady: a !== undefined && b !== undefined && one(b) > one(a) ? [one(a), one(b)] as [number, number] : undefined }
}
export function balanceCode(completed: number[]): BalanceCode {
  const p = loadProfile()
  return { name: p?.name?.trim() ?? '', days: completed.length, minutes: completed.reduce((n, d) => n + Math.max(1, sessionsDone(d)), 0), date: p?.checks?.end?.date ?? '', ...gainsOf(p?.checks?.start, p?.checks?.end) }
}
/** Demo only: an example to show the end without 90 days. Marked as an example on the paper, nothing is saved. */
export const sampleCode = (): BalanceCode => {
  const at = (v: Record<string, string>, safety: number): Check => ({ date: '', entries: Object.fromEntries(tasks.map(t => [t.id, { value: v[t.id] ?? '', safety, notes: [], comment: '' }])) })
  return { name: loadProfile()?.name?.trim() ?? '', days: 90, minutes: 254, date: new Date().toLocaleDateString('en-CA'), sample: true,
    ...gainsOf(at({ 'flamingo-r': '8', tandem: '12', 'toes-fwd': '1.5' }, 5), at({ 'flamingo-r': '25', tandem: '28', 'toes-fwd': '3' }, 8)) }
}

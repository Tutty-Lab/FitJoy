import { loadProfile, saveProfile } from './profile'
import { PROGRAM_DAYS, tasks } from '../data/balanceCheck'
import { L } from './i18n'

export type Entry = { adventureSaved?: boolean; value: string; safety: number | null; notes: string[]; comment: string }
export type Check = { date: string; entries: Record<string, Entry> }
export type Phase = 'start' | 'end'

export const emptyEntry = (): Entry => ({ value: '', safety: null, notes: [], comment: '' })
/** How steady all answered tasks felt on average, 1–10. */
export const avgSafety = (c?: Check) => {
  const v = tasks.map(t => c?.entries[t.id]?.safety).filter((n): n is number => typeof n === 'number')
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined
}
export const todayKey = () => new Date().toLocaleDateString('en-CA')

/** Answers of an unfinished self-test stay on the device under this key. */
export const draftKey = (p: Phase) => `fitjoy.checkDraft.${p}`
export function readDraft(p: Phase): Record<string, Entry> {
  try { return JSON.parse(localStorage.getItem(draftKey(p)) ?? '{}') } catch { return {} }
}
export const answered = (e?: Entry) => !!e?.adventureSaved || !!e && e.value.trim() !== '' && Number.isFinite(Number(e.value.replace(',', '.'))) && Number(e.value.replace(',', '.')) >= 0 && e.safety !== null

/** The first self-test comes before any exercise: until it is done, every way into an exercise leads to the test. */
export const testDone = () => Boolean(loadProfile()?.checks?.start)
export const testTasks = () => Object.values(readDraft('start')).filter(answered).length

/** The 18 tasks come in 3 parts of 6 with a pause after each: in one go or later, as people like. Practising still opens only after all 18. */
export const PART_SIZE = 6
export const PARTS = Math.ceil(tasks.length / PART_SIZE)
export const partOf = (index: number) => Math.floor(index / PART_SIZE)
const partTasks = (part: number) => tasks.slice(part * PART_SIZE, (part + 1) * PART_SIZE)
/** Parts of a self-test already done, in order (all of them once it is saved). */
export function partsDone(phase: Phase = 'start') {
  if (loadProfile()?.checks?.[phase]) return PARTS
  const draft = readDraft(phase)
  let n = 0
  while (n < PARTS && partTasks(n).every(t => answered(draft[t.id]))) n++
  return n
}
export function testLabel() {
  const part = partsDone(), draft = readDraft('start'), begun = partTasks(part).some(t => answered(draft[t.id]))
  if (!part && !begun) return L('Selbsttest starten', 'Làm bài tự kiểm tra', 'Start self-test')
  return begun ? L(`Teil ${part + 1} fortsetzen`, `Làm tiếp phần ${part + 1}`, `Continue part ${part + 1}`) : L(`Selbsttest · Teil ${part + 1}`, `Tự kiểm tra · phần ${part + 1}`, `Self-test · part ${part + 1}`)
}

export function saveCheck(phase: Phase, check: Check) {
  const checks = { ...(loadProfile()?.checks ?? {}), [phase]: check }
  return saveProfile({ checks, onboarded: true })
}

// Program day (1–90) counted from the date of the first check.
export function programDay() {
  const start = loadProfile()?.checks?.start?.date
  if (!start) return 0
  const diff = Math.floor((new Date(todayKey()).getTime() - new Date(start).getTime()) / 86400000)
  return Math.min(PROGRAM_DAYS, diff + 1)
}

export function toggleDaily(slot: number) {
  const daily = { ...(loadProfile()?.daily ?? {}) }
  const d = [...(daily[todayKey()] ?? [false, false, false])]
  d[slot] = !d[slot]
  daily[todayKey()] = d
  return saveProfile({ daily })
}

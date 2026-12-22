import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { tasks } from '../../data/balanceCheck'
import { answered, draftKey, emptyEntry, PART_SIZE, partOf, readDraft, saveCheck, todayKey, type Entry, type Phase } from '../../lib/checks'
import { loadProfile, saveProfile } from '../../lib/profile'
import { useCompleted } from '../../lib/progress'
import { L } from '../../lib/i18n'
import CheckDone, { CheckAgain, PartDone } from './CheckDone'
import CheckTask from './CheckTask'
import './check.css'
import { demoMode } from '../../lib/demo'

// Self-test on day 1 (phase "start") and after day 90 (phase "end"). Answers are kept as a draft until all 18 tasks are done.
// The tasks come in 3 parts of 6 with a pause after each part; people go on at once or later from Home.

// Development only: /check/start?show=finish opens the closing story without doing the test; nothing is saved.
const showEnd = () => import.meta.env.DEV && new URLSearchParams(location.search).get('show') === 'finish'

export default function BalanceCheck() {
  const { phase } = useParams() as { phase: Phase }
  const navigate = useNavigate()
  const { finished } = useCompleted()
  const isStart = phase === 'start'
  const [entries, setEntries] = useState<Record<string, Entry>>(() => readDraft(phase))
  const [stage, setStage] = useState<'welcome' | 'prep' | 'tasks' | 'part' | 'finish'>(isStart && showEnd() ? 'finish' : !isStart ? (Object.values(entries).some(answered) ? 'tasks' : 'welcome') : loadProfile()?.introSeen ? 'tasks' : 'prep')
  const [page, setPage] = useState(() => { const open = tasks.findIndex(t => !answered(entries[t.id])); return open < 0 ? tasks.length - 1 : open })
  // Saving the last task updates state first; finish once that entry is committed.
  const [finishing, setFinishing] = useState(false)
  useEffect(() => {
    if (!finishing) return
    setFinishing(false)
    const open = tasks.findIndex(t => !answered(entries[t.id]))
    // a task of this part still open: back to it; this part done: the pause before the next one
    if (open >= 0) { if (partOf(open) === partOf(page)) setPage(open); else setStage('part'); return }
    saveCheck(phase, { date: todayKey(), entries })
    localStorage.removeItem(draftKey(phase))
    if (isStart) setStage('finish'); else navigate('/treasure', { replace: true })
  }, [finishing]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.scrollTo(0, 0) }, [stage, page])

  if ((!isStart && phase !== 'end') || (phase === 'end' && !finished)) return <Navigate to="/" replace />
  if (isStart && !loadProfile()?.gameOnboarded) return <Navigate to="/onboarding" replace />
  // Getting ready for the first test and the safety advice are told by Vestibu's story.
  if (isStart && stage === 'prep') return <Navigate to="/onboarding?test=1" replace />

  const leave = () => { if (!loadProfile()?.checks?.start) saveProfile({ checkPostponed: true }); navigate('/', { replace: true }) }
  const update = (id: string, patch: Partial<Entry>) => setEntries(prev => {
    const next = { ...prev, [id]: { ...(prev[id] ?? emptyEntry()), ...patch } }
    try { localStorage.setItem(draftKey(phase), JSON.stringify(next)) } catch { /* storage full: keep going in memory */ }
    return next
  })

  // Demo only, like the skip key of the exercise: fills the open tasks and ends the test.
  const skipAll = demoMode ? () => {
    setEntries(prev => Object.fromEntries(tasks.map(t => [t.id, answered(prev[t.id]) ? prev[t.id] : { ...emptyEntry(), notes: ['Abbruch'], adventureSaved: true }])))
    setFinishing(true)
  } : undefined

  if (stage === 'welcome') return <CheckAgain leave={leave} start={() => { saveProfile({ introSeen: true }); setStage('tasks') }} />

  if (stage === 'part') return <PartDone part={partOf(page)} isStart={isStart} later={leave} go={() => { setPage(Math.max(0, tasks.findIndex(t => !answered(entries[t.id])))); setStage('tasks') }} />

  // After the day-1 test: appreciation and hand-over to the daily minutes.
  if (stage === 'finish') return <CheckDone leave={() => navigate('/', { replace: true })} />

  const endsPart = (page + 1) % PART_SIZE === 0 || page === tasks.length - 1
  return <CheckTask key={page} index={page} last={endsPart} entry={entries[tasks[page].id] ?? emptyEntry()}
    update={patch => update(tasks[page].id, patch)} leave={leave} skipAll={skipAll}
    back={() => page % PART_SIZE ? setPage(page - 1) : leave()}
    next={() => endsPart ? setFinishing(true) : setPage(page + 1)} />
}

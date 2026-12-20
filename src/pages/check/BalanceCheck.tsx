import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ChairProp, GoldButton, Page, Plain, RulerProp, Says, Stopwatch, TopBar } from '../../components/Adventure'
import { PauseCoin } from '../../components/adventureArt'
import { RemindLater } from '../../components/RemindLater'
import { tasks } from '../../data/balanceCheck'
import { answered, draftKey, emptyEntry, PART_SIZE, partOf, readDraft, saveCheck, todayKey, type Entry, type Phase } from '../../lib/checks'
import { loadProfile, saveProfile } from '../../lib/profile'
import { useCompleted } from '../../lib/progress'
import { L } from '../../lib/i18n'
import CheckDone, { PartDone } from './CheckDone'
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
  const [remind, setRemind] = useState(false)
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
    if (isStart) setStage('finish'); else navigate('/compare', { replace: true })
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

  if (stage === 'welcome') return <Page className="is-quest">
    <TopBar onBack={leave} title={L('Nach 90 Tagen', 'Sau 90 ngày', 'After 90 days')} />
    <Says as="cheer" className="is-tall"><h1>{L('Dein stiller Regisseur zieht den Hut vor dir!', 'Người đạo diễn thầm lặng ngả mũ trước bạn!')}</h1></Says>
    <section className="adv-card">
      <p>{L('Drei Monate lang hast du dir immer wieder deine persönlichen Minuten geschenkt und deinem Gleichgewichtssystem wertvolle Aufmerksamkeit gegeben.', 'Suốt ba tháng, bạn đã đều đặn dành cho mình những phút riêng và dành cho hệ thăng bằng sự quan tâm quý giá.')}</p>
      <p>{L('Jetzt nehmen wir uns Zeit für eine neue Standortbestimmung: Wie fühlt sich deine Balance heute im Vergleich zu vor 90 Tagen an?', 'Giờ hãy dành thời gian xem lại bạn đang ở đâu: hôm nay bạn cảm thấy thăng bằng thế nào so với 90 ngày trước?')}</p>
      <p>{L('Lass uns das mit einem zweiten Selbsttest gemeinsam anschauen. Ganz ohne Leistungsdruck – es geht nicht um „besser“ oder „schlechter“, sondern darum, wo du heute stehst.', 'Hãy cùng xem qua bài tự kiểm tra lần hai. Hoàn toàn không áp lực – không phải chuyện “tốt hơn” hay “kém hơn”, mà là hôm nay bạn đang ở đâu.')}</p>
    </section>
    <div className="adv-foot"><GoldButton onClick={() => setStage('prep')}>{L('Jetzt Selbsttest starten', 'Bắt đầu tự kiểm tra')}</GoldButton></div>
  </Page>

  if (stage === 'prep') return <Page className="is-quest">
    <TopBar onBack={isStart ? leave : () => setStage('welcome')} title={L('Dein Selbsttest', 'Bài tự kiểm tra', 'Your self-test')} />
    <Says className="is-tall"><h1>{isStart ? L('Schön, dass du dir Zeit für dich nimmst!', 'Thật tốt khi bạn dành thời gian cho mình!') : L('Bereit für deinen Vorher-Nachher-Vergleich?', 'Sẵn sàng so sánh trước và sau?')}</h1></Says>
    <section className="adv-card is-kit">
      <h2>{isStart ? L('Das brauchst du für deinen Selbsttest:', 'Bạn cần chuẩn bị cho bài tự kiểm tra:') : L('Damit wir deine Werte von heute mit Tag 1 vergleichen können, gelten dieselben Bedingungen wie beim ersten Mal:', 'Để so sánh kết quả hôm nay với ngày 1, điều kiện sẽ giống như lần đầu:')}</h2>
      <ul className="chk-needs">
        <li><span><Stopwatch /></span>{L('Pro Teil etwa 10 ruhige Minuten – 3 Teile, mit Pausen dazwischen.', 'Mỗi phần khoảng 10 phút yên tĩnh – 3 phần, nghỉ giữa các phần.', 'About 10 quiet minutes per part – 3 parts, with breaks in between.')}</li>
        <li><span><RulerProp /></span>{L('Eine frei begehbare Fläche von ca. 3 Metern, damit du dich sicher bewegen kannst.', 'Một khoảng trống khoảng 3 mét để bạn di chuyển an toàn.')}</li>
        <li><span><ChairProp /></span>{L('Einen stabilen Stuhl für die Übungen und deine Sicherheit.', 'Một chiếc ghế chắc chắn cho bài tập và sự an toàn của bạn.')}</li>
      </ul>
      <p className="adv-thought">{L('Kein Wettkampf. Bei Schwindel Pause machen und hinsetzen.', 'Không phải cuộc thi. Chóng mặt thì nghỉ và ngồi xuống.')}</p>
    </section>
    <div className="adv-foot">
      <GoldButton onClick={() => { saveProfile({ introSeen: true }); setStage('tasks') }}>{isStart ? L('Alles bereit – los geht’s!', 'Sẵn sàng – bắt đầu thôi!') : L('Alles bereit – Vergleich starten!', 'Sẵn sàng – bắt đầu so sánh!')}</GoldButton>
      {isStart && <Plain onClick={() => setRemind(true)}><PauseCoin />{L('Später erinnern', 'Nhắc tôi sau')}</Plain>}
    </div>
    {remind && <RemindLater t={(de, en, vi) => L(de, vi, en)} onClose={() => setRemind(false)} onDone={leave} />}
  </Page>

  if (stage === 'part') return <PartDone part={partOf(page)} isStart={isStart} later={leave} go={() => { setPage(Math.max(0, tasks.findIndex(t => !answered(entries[t.id])))); setStage('tasks') }} />

  // After the day-1 test: appreciation and hand-over to the daily minutes.
  if (stage === 'finish') return <CheckDone leave={() => navigate('/', { replace: true })} />

  const endsPart = (page + 1) % PART_SIZE === 0 || page === tasks.length - 1
  return <CheckTask key={page} index={page} last={endsPart} entry={entries[tasks[page].id] ?? emptyEntry()}
    update={patch => update(tasks[page].id, patch)} leave={leave} skipAll={skipAll}
    back={() => page % PART_SIZE ? setPage(page - 1) : leave()}
    next={() => endsPart ? setFinishing(true) : setPage(page + 1)} />
}

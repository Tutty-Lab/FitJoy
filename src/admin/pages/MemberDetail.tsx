import { ChevronLeft, Pencil } from 'lucide-react'
import MemberEditor from '../MemberEditor'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../lib/api'
import { L } from '../../lib/i18n'
import { tasks, taskText, obsLabel } from '../../data/balanceCheck'
import type { Check } from '../../lib/checks'
import type { DayReflection } from '../../lib/profile'

type Detail = {
  id: string; login: string; name: string; role: string; joined: string; organization?: string; validUntil?: string
  days: { day: number; date: string }[]; activeDates: string[]; sessions: number
  reflections: Record<string, DayReflection>; checks: { start?: Check; end?: Check }
  reminders: { times: string[]; on: boolean[] }
}

const MOOD: Record<string, [string, string]> = {
  uncomfortable: ['😣', L('Unwohl', 'Khó chịu')], tired: ['😪', L('Müde', 'Hơi mệt')], neutral: ['😐', L('Normal', 'Bình thường')],
  okay: ['🙂', L('Ganz gut', 'Khá ổn')], great: ['😄', L('Sehr gut', 'Rất tốt')],
}
const MOOD_SCORE: Record<string, number> = { uncomfortable: 1, tired: 2, neutral: 3, okay: 4, great: 5 }
const COMPARE: Record<string, string> = { harder: L('Schwerer', 'Khó hơn'), same: L('Wie zuvor', 'Như lần trước'), easier: L('Leichter', 'Dễ hơn') }
const card = 'rounded-xl border border-slate-200 bg-white p-5'

// One member in full: 90-day progress, how each day felt, self-test start vs end, reminders.
export default function MemberDetail() {
  const { id } = useParams()
  const [d, setD] = useState<Detail | null>(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [rev, setRev] = useState(0)
  useEffect(() => { if (id) api<Detail>('admin/members?id=' + id).then(setD).catch(e => setError(e.message)) }, [id, rev])
  if (error) return <p className="text-red-600">{error}</p>
  if (!d) return <p className="text-slate-500">{L('Wird geladen…', 'Đang tải…')}</p>

  const done = new Map(d.days.map(x => [x.day, x.date]))
  const moods = Object.entries(d.reflections).filter(([, r]) => r.mood).map(([day, r]) => ({ day: Number(day), ...r })).sort((a, b) => a.day - b.day)
  const avg = moods.length ? moods.reduce((s, m) => s + (MOOD_SCORE[m.mood!] ?? 0), 0) / moods.length : 0
  const compares = Object.values(d.reflections).map(r => r.comparison).filter(Boolean) as string[]
  const count = (k: string) => compares.filter(c => c === k).length

  return <div className="flex flex-col gap-6">
    {editing && <MemberEditor member={{ id: d.id, name: d.name, login: d.login, organization: d.organization, validUntil: d.validUntil ?? null, hasAccess: !!d.organization }} onClose={() => setEditing(false)} onSaved={() => setRev(n => n + 1)} />}
    <div className="flex items-start gap-3">
      <Link to="/admin/users" aria-label={L('Zurück zu Mitgliedern', 'Về danh sách thành viên')} className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><ChevronLeft className="size-5" aria-hidden="true" /></Link>
      <div className="min-w-0 flex-1">
      <h1 className="text-xl font-semibold tracking-tight">{d.name || d.login}</h1>
      <p className="text-sm text-slate-500">{d.login} · {L('Beigetreten', 'Tham gia')} {d.joined}{d.organization ? ' · ' + d.organization : ''} · {d.validUntil ? L('Zugang bis ', 'Truy cập đến ') + d.validUntil : L('Kein Ablauf', 'Không hết hạn')}</p>
      </div>
      <button type="button" onClick={() => setEditing(true)} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"><Pencil className="size-4" aria-hidden="true" />{L('Bearbeiten', 'Sửa')}</button>
    </div>

    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[[L('Tage geschafft', 'Ngày đã tập'), `${d.days.length}/90`], [L('Übungseinheiten', 'Lượt tập'), d.sessions], [L('Aktive Tage', 'Ngày hoạt động'), d.activeDates.length],
        [L('Ø Stimmung', 'Cảm xúc TB'), moods.length ? avg.toFixed(1) + ' / 5' : '—']].map(([label, value]) =>
        <div key={String(label)} className={card}><p className="truncate text-sm text-slate-500">{label}</p><p className="whitespace-nowrap pt-1 text-2xl font-black tabular-nums">{value}</p></div>)}
    </div>

    <section className={card}>
      <h2 className="mb-3 font-semibold">{L('90-Tage-Verlauf', 'Tiến độ 90 ngày')}</h2>
      <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))]">
        {Array.from({ length: 90 }, (_, i) => i + 1).map(day => {
          const r = d.reflections[day]
          return <div key={day} title={`${L('Tag', 'Ngày')} ${day}${done.get(day) ? ' · ' + done.get(day) : ''}${r?.mood ? ' · ' + MOOD[r.mood][1] : ''}`}
            className={`grid aspect-square place-items-center rounded-lg text-xs font-bold ${done.has(day) ? 'bg-[#58cc02] text-white' : 'bg-slate-100 text-slate-400'}`}>
            {r?.mood ? MOOD[r.mood][0] : day}
          </div>
        })}
      </div>
      <p className="mt-3 text-xs text-slate-500">{L('Grün = geschafft. Emoji = eingetragene Stimmung.', 'Xanh = đã tập. Biểu tượng = cảm xúc đã ghi.')}</p>
    </section>

    <div className="grid gap-6 md:grid-cols-2">
      <section className={card}>
        <h2 className="mb-3 font-semibold">{L('Stimmung im Tagebuch', 'Cảm xúc trong nhật ký')}</h2>
        {moods.length ? <ul className="max-h-72 divide-y overflow-auto text-sm">{moods.slice().reverse().map(m =>
          <li key={m.day} className="flex items-center justify-between py-2"><span>{L('Tag', 'Ngày')} {m.day}</span>
            <span>{MOOD[m.mood!][0]} {MOOD[m.mood!][1]}{m.comparison ? ' · ' + COMPARE[m.comparison] : ''}</span></li>)}</ul>
          : <p className="text-sm text-slate-500">{L('Noch keine Einträge.', 'Chưa ghi cảm xúc nào.')}</p>}
      </section>
      <section className={card}>
        <h2 className="mb-3 font-semibold">{L('Im Vergleich zum letzten Mal', 'So với lần trước')}</h2>
        {compares.length ? <div className="flex flex-col gap-2 text-sm">{(['easier', 'same', 'harder'] as const).map(k =>
          <div key={k} className="flex items-center gap-3"><span className="w-28">{COMPARE[k]}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${k === 'easier' ? 'bg-[#58cc02]' : k === 'same' ? 'bg-[#ffd23f]' : 'bg-[#ff9b6a]'}`} style={{ width: `${count(k) / compares.length * 100}%` }} /></div>
            <span className="w-8 text-right tabular-nums">{count(k)}</span></div>)}</div>
          : <p className="text-sm text-slate-500">{L('Noch keine Angaben.', 'Chưa có đánh giá.')}</p>}
        <h2 className="mb-2 mt-6 font-semibold">{L('Erinnerungen', 'Giờ nhắc tập')}</h2>
        <p className="text-sm">{d.reminders.times.length ? d.reminders.times.map((t, i) => <span key={i} className={`mr-2 inline-block rounded-full px-2.5 py-1 ${d.reminders.on[i] === false ? 'bg-slate-100 text-slate-400 line-through' : 'bg-[#fff4c2]'}`}>{t}</span>) : L('Standard', 'Mặc định')}</p>
      </section>
    </div>

    <section className={card}>
      <h2 className="mb-3 font-semibold">{L('Selbsttest: Start und Ende', 'Bài tự kiểm tra: đầu và cuối')}</h2>
      {d.checks.start || d.checks.end ? <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <thead><tr className="border-b text-xs uppercase text-slate-500"><th className="p-2">{L('Aufgabe', 'Bài')}</th>
          <th className="p-2">{L('Start', 'Đầu')} {d.checks.start?.date ?? ''}</th><th className="p-2">{L('Ende', 'Cuối')} {d.checks.end?.date ?? ''}</th></tr></thead>
        <tbody>{tasks.map(t => {
          const cell = (c?: Check) => { const e = c?.entries[t.id]; if (!e || (!e.value && e.safety == null)) return '—'
            return <>{e.value ? <b>{e.value} {taskText(t).unit}</b> : <span className="text-slate-400">{L('nicht gemacht', 'không làm')}</span>}
              {e.safety != null && <span className="ml-2 text-slate-500">· {L('Sicherheit', 'vững')} {e.safety}/10</span>}
              {e.notes.length > 0 && <div className="text-xs text-slate-500">{e.notes.map(obsLabel).join(', ')}</div>}</> }
          return <tr key={t.id} className="border-t border-slate-100 align-top"><td className="p-2">{taskText(t).title}</td><td className="p-2">{cell(d.checks.start)}</td><td className="p-2">{cell(d.checks.end)}</td></tr>
        })}</tbody></table></div>
        : <p className="text-sm text-slate-500">{L('Noch kein Selbsttest.', 'Chưa làm bài tự kiểm tra.')}</p>}
    </section>
  </div>
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Search, Video } from 'lucide-react'
import { dayTitle } from '../../data/story'
import { homeInvite } from '../../data/homeInvite'
import { L as tr } from '../../lib/i18n'
import { baseExercise, baseVideo, bonusFor, dayContent, PROGRAM_DAYS } from '../../data/program'
import { L } from '../../lib/i18n'

import { getDayOverride } from '../../services/catalog'

const phases = ['Alle', 'P1', 'P2', 'P3'] as const

// Program overview: 90 days with greeting, affirmation and bonus; base exercise shared by all days.
export default function Workouts() {
  const [phase, setPhase] = useState<(typeof phases)[number]>('Alle')
  const [q, setQ] = useState('')
  const rows = useMemo(() => Array.from({ length: PROGRAM_DAYS }, (_, i) => {
    const day = i + 1
    const c = dayContent(day)
    const t = dayTitle(day), inv = homeInvite(day)
    return { day, c, title: tr(t.de, t.vi, t.en), invite: tr(inv.de, inv.vi, inv.en), bonus: bonusFor(day), edited: Object.keys(getDayOverride(day)).length > 0 }
  }), [])
  const shown = rows.filter(r =>
    (phase === 'Alle' || r.c.phase.startsWith(phase)) &&
    (!q || `${r.day} ${r.title} ${r.invite} ${r.bonus?.titel}`.toLowerCase().includes(q.toLowerCase())))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{L('Programm · 90 Tage', 'Chương trình · 90 ngày')}</h1>
        </div>
      </div>

      <Link to="/admin/workouts/0" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
        <Video className="size-5 text-[#58cc02]" aria-hidden="true" />
        <span className="min-w-0 flex-1"><b className="text-sm">{L('Basisübung · alle Tage', 'Bài nền · mọi ngày')}</b> <span className="text-sm text-slate-500">· {baseExercise.title} · {baseVideo() === baseExercise.video ? L('Beispielvideo', 'Video mẫu') : L('Eigenes Video', 'Video riêng')}</span></span>
        <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Phase" className="flex rounded-lg border border-slate-200 bg-white p-0.5">
          {phases.map(p => <button key={p} type="button" aria-pressed={phase === p} onClick={() => setPhase(p)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${phase === p ? 'bg-[#13707e] text-white' : 'text-slate-600'}`}>{p === 'Alle' ? L('Alle', 'Tất cả') : p}</button>)}
        </div>
        <label className="relative">
          <Search aria-hidden="true" className="absolute top-2.5 left-2.5 size-4 text-slate-400" />
          <input aria-label={L('Tage suchen', 'Tìm ngày')} value={q} onChange={e => setQ(e.target.value)} placeholder={L('Text oder Tag suchen', 'Tìm văn bản hoặc ngày')} className="h-9 rounded-lg border border-slate-200 bg-white pr-3 pl-8 text-sm" />
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="text-left text-xs font-semibold text-slate-500 uppercase">
            <tr><th className="px-4 py-3">{L('Tag', 'Ngày')}</th><th className="px-4 py-3">{L('Titel', 'Tiêu đề')}</th><th className="px-4 py-3">{L('Frage von Vestibu', 'Câu hỏi của Vestibu')}</th><th className="px-4 py-3">{L('Bonus', 'Bonus')}</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {shown.map(r => (
              <tr key={r.day} className={`border-t border-slate-100 align-top hover:bg-slate-50 ${(r.day - 1) % 3 === 0 ? 'border-t-slate-300' : ''}`}>
                <td className="px-4 py-3 whitespace-nowrap"><span className="font-semibold tabular-nums">{L(`Tag ${r.day}`, `Ngày ${r.day}`)}</span>{r.edited && <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">{L('Geändert', 'Đã sửa')}</span>}</td>
                <td className="max-w-56 px-4 py-3 font-semibold"><p className="line-clamp-2">{r.title}</p></td>
                <td className="max-w-72 px-4 py-3 text-slate-600"><p className="line-clamp-2">{r.invite}</p></td>
                <td className="px-4 py-3">{r.bonus?.titel}<p className="text-xs text-slate-500">{r.bonus?.kategorie}</p></td>
                <td className="px-4 py-3 text-right"><Link to={`/admin/workouts/${r.day}`} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-brand-deep">{L('Bearbeiten', 'Sửa')}</Link></td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">{L('Keine Tage gefunden.', 'Không có ngày nào khớp.')}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

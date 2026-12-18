import IssueCodes from '../../components/IssueCodes'
import LicenseBatchDetails from '../../components/LicenseBatchDetails'
import MemberEditor, { type EditableMember } from '../MemberEditor'
import { CalendarClock, Check, ChevronLeft, Pencil, Ticket, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../lib/api'
import { L } from '../../lib/i18n'

type Detail = {
  organization: { id: string; name: string; created_at: string }
  batches: Array<{ id: string; seats: number; redeemed: number; available: number; valid_until: string }>
  members: Array<{ id: string; login: string; name: string; completed: number; last_active?: string; valid_until?: string }>
}
const today = () => new Date().toISOString().slice(0, 10)
const plus = (months: number) => { const d = new Date(); d.setMonth(d.getMonth() + months); return d.toISOString().slice(0, 10) }
const card = 'rounded-xl border border-slate-200 bg-white p-5'

export default function OrganizationDetail() {
  const { id } = useParams()
  const [d, setD] = useState<Detail | null>(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState('')
  const [until, setUntil] = useState<string | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [editing, setEditing] = useState<EditableMember | null>(null)
  const reload = () => setRevision(n => n + 1)
  useEffect(() => { if (id) api<Detail>('admin/organizations?id=' + id).then(setD).catch(e => setError(e.message)) }, [id, revision])

  async function patch(body: Record<string, unknown>, done: string) {
    setBusy(true); setError('')
    try { await api('admin/organizations', { method: 'PATCH', body: { id, ...body } }); setNote(done); reload(); return true }
    catch (e) { setError(e instanceof Error ? e.message : L('Speichern fehlgeschlagen', 'Lưu thất bại')); return false }
    finally { setBusy(false) }
  }

  if (!d) return error ? <p role="alert" className="text-[#ba1a1a]">{error}</p> : <p role="status" className="text-slate-500">{L('Wird geladen…', 'Đang tải…')}</p>
  const seats = d.batches.reduce((n, b) => n + b.seats, 0), redeemed = d.batches.reduce((n, b) => n + b.redeemed, 0), available = d.batches.reduce((n, b) => n + b.available, 0)
  const chip = (label: string, value: string | null) => <button type="button" onClick={() => setUntil(value)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${until === value ? 'border-[#58cc02] bg-[#eaf9dc] text-[#58a700]' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{label}</button>

  return <div className="flex flex-col gap-5">
    {editing && <MemberEditor member={editing} onClose={() => setEditing(null)} onSaved={reload} />}

    <div className="flex items-center gap-3">
      <Link to="/admin/organizations" aria-label={L('Zurück zu Organisationen', 'Về danh sách tổ chức')} className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><ChevronLeft className="size-5" aria-hidden="true" /></Link>
      {renaming
        ? <form className="flex min-w-0 flex-1 items-center gap-2" onSubmit={async e => { e.preventDefault(); if (await patch({ name }, L('Name gespeichert.', 'Đã đổi tên.'))) setRenaming(false) }}>
            <input autoFocus required maxLength={120} value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') setRenaming(false) }} aria-label={L('Name der Organisation', 'Tên tổ chức')} className="h-10 min-w-0 flex-1 rounded-xl border border-[#58cc02] bg-white px-3 text-lg font-semibold outline-none ring-2 ring-[#58cc02]/25" />
            <button disabled={busy} aria-label={L('Speichern', 'Lưu')} className="grid size-10 place-items-center rounded-xl bg-[#58cc02] text-white shadow-[0_3px_0_#58a700]"><Check className="size-5" /></button>
            <button type="button" onClick={() => setRenaming(false)} aria-label={L('Abbrechen', 'Hủy')} className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500"><X className="size-5" /></button>
          </form>
        : <div className="flex min-w-0 flex-1 items-center gap-2">
            <h1 className="truncate text-xl font-semibold tracking-tight">{d.organization.name}</h1>
            <button type="button" onClick={() => { setName(d.organization.name); setRenaming(true); setNote('') }} aria-label={L('Umbenennen', 'Đổi tên')} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><Pencil className="size-4" /></button>
          </div>}
    </div>
    {error && <p role="alert" className="text-sm text-[#ba1a1a]">{error}</p>}
    {note && <p role="status" className="text-sm font-semibold text-[#58a700]">{note}</p>}

    <div className="grid gap-3 sm:grid-cols-3">
      {([[L('Gekaufte Plätze', 'Chỗ đã mua'), seats, Users], [L('Aktiviert', 'Đã kích hoạt'), redeemed, Check], [L('Freie Codes', 'Mã còn trống'), available, Ticket]] as const).map(([label, value, Icon]) =>
        <div key={label} className={`${card} flex items-center gap-3`}><span className="grid size-10 place-items-center rounded-xl bg-[#eaf9dc] text-[#58a700]"><Icon className="size-5" aria-hidden="true" /></span><div><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-black tabular-nums">{value}</p></div></div>)}
    </div>

    <section className={`${card} flex flex-col gap-3`}>
      <h2 className="flex items-center gap-2 text-base font-bold"><CalendarClock className="size-[18px] text-[#1cb0f6]" aria-hidden="true" />{L('Zugang für alle Mitglieder', 'Truy cập cho cả tổ chức')}</h2>
      <div className="flex flex-wrap items-center gap-2">
        {chip(L('+3 Monate', '+3 tháng'), plus(3))}{chip(L('+1 Jahr', '+1 năm'), plus(12))}{chip(L('Kein Ablauf', 'Không hết hạn'), null)}
        <input type="date" min={today()} value={until ?? ''} onChange={e => setUntil(e.target.value || undefined)} aria-label={L('Datum wählen', 'Chọn ngày')} className="h-9 rounded-full border border-slate-200 px-3 text-sm" />
        <button type="button" disabled={until === undefined || busy || !d.members.length} onClick={async () => { if (await patch({ validUntil: until }, L(`Zugang für ${d.members.length} Mitglieder geändert.`, `Đã đổi hạn truy cập cho ${d.members.length} thành viên.`))) setUntil(undefined) }} className="h-9 rounded-full bg-[#58cc02] px-4 text-sm font-bold text-white shadow-[0_3px_0_#58a700] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none">{L('Übernehmen', 'Áp dụng')}</button>
      </div>
    </section>

    <section className={card}>
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold"><Users className="size-[18px] text-[#58cc02]" aria-hidden="true" />{L('Mitglieder', 'Thành viên')} <span className="text-sm font-semibold text-slate-400">{d.members.length}</span></h2>
      {d.members.length ? <ul className="divide-y divide-slate-100">
        {d.members.map(m => { const locked = !!m.valid_until && m.valid_until.slice(0, 10) <= today(); return <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
          <Link to={`/admin/users/${m.id}`} className="min-w-40 flex-1"><b className="text-[#13707e] hover:underline">{m.name || m.login}</b><p className="text-xs text-slate-500">{m.login}</p></Link>
          <div className="flex w-36 items-center gap-2 text-sm tabular-nums"><div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#58cc02]" style={{ width: `${(m.completed / 90) * 100}%` }} /></div>{m.completed}/90</div>
          <span className="w-32 text-xs">{locked ? <span className="rounded-full bg-red-50 px-2 py-0.5 font-bold text-[#ba1a1a]">{L('Gesperrt', 'Đã khoá')}</span> : <span className="text-slate-500">{m.valid_until ? L('bis ', 'đến ') + new Date(m.valid_until).toLocaleDateString() : L('kein Ablauf', 'không hết hạn')}</span>}</span>
          <button type="button" onClick={() => setEditing({ id: m.id, name: m.name, login: m.login, organization: d.organization.name, validUntil: m.valid_until ? m.valid_until.slice(0, 10) : null, hasAccess: true })} aria-label={L(`${m.name} bearbeiten`, `Sửa ${m.name}`)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><Pencil className="size-4" /></button>
        </li> })}
      </ul> : <p className="py-4 text-center text-sm text-slate-500">{L('Noch niemand hat einen Code eingelöst.', 'Chưa ai kích hoạt mã.')}</p>}
    </section>

    <section className={`${card} flex flex-col gap-3`}>
      <IssueCodes organizationId={d.organization.id} organizationName={d.organization.name} onIssued={reload} />
      {d.batches.map(b => <LicenseBatchDetails key={`${b.id}-${revision}`} id={b.id} inline onChanged={reload} />)}
    </section>
  </div>
}

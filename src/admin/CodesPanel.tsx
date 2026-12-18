import { useState } from 'react'
import { Building2, CalendarDays, Check, Copy, Download, Ticket, Users } from 'lucide-react'
import SidePanel, { panelInput, panelPrimary, panelSecondary } from './SidePanel'
import { api } from '../lib/api'
import { L } from '../lib/i18n'

const yearFromNow = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10) }
const plus = (months: number) => { const d = new Date(); d.setMonth(d.getMonth() + months); return d.toISOString().slice(0, 10) }

// Right-hand panel for a sale: a new organization with its users, or more codes for an existing one.
// After creating, the same panel shows the codes once, with download and copy.
export default function CodesPanel({ organization, onClose, onCreated }: { organization?: { id: string; name: string }; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('')
  const [seats, setSeats] = useState(10)
  const [expiry, setExpiry] = useState(yearFromNow)
  const [codes, setCodes] = useState<string[]>([])
  const [orgName, setOrgName] = useState(organization?.name ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)

  async function create() {
    setBusy(true); setError('')
    try {
      let id = organization?.id
      if (!id) id = (await api<{ organization: { id: string } }>('admin/licenses', { method: 'POST', body: { name } })).organization.id
      const result = await api<{ codes: string[] }>('admin/licenses', { method: 'POST', body: { organizationId: id, seats, validUntil: new Date(expiry + 'T23:59:59').toISOString() } })
      setOrgName(organization?.name ?? name.trim()); setCodes(result.codes); onCreated()
    } catch (e) { setError(e instanceof Error ? e.message : L('Erstellen fehlgeschlagen', 'Tạo thất bại')) }
    finally { setBusy(false) }
  }
  function download() {
    const url = URL.createObjectURL(new Blob(['code\n' + codes.join('\n')], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = `${orgName || 'codes'}-aktivierungscodes.csv`.replace(/\s+/g, '-'); a.click(); URL.revokeObjectURL(url); setSaved(true)
  }
  const close = () => { if (codes.length && !saved && !window.confirm(L('Die Codes sind danach nicht mehr sichtbar. Trotzdem schließen?', 'Sau khi đóng sẽ không xem lại được mã. Vẫn đóng?'))) return; onClose() }
  const chip = (label: string, value: string) => <button type="button" onClick={() => setExpiry(value)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${expiry === value ? 'border-[#58cc02] bg-[#eaf9dc] text-[#58a700]' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{label}</button>

  if (codes.length) return <SidePanel title={L(`${codes.length} Codes erstellt`, `Đã tạo ${codes.length} mã`)} subtitle={orgName} icon={<Check className="size-5" />} onClose={close}
    footer={<button type="button" onClick={close} className={panelPrimary}>{L('Fertig', 'Xong')}</button>}>
    <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-800">{L('Jetzt speichern: jeder Code gilt einmal und ist später nicht mehr abrufbar.', 'Lưu ngay: mỗi mã dùng một lần, đóng khung này là không xem lại được.')}</p>
    <div className="flex gap-2">
      <button type="button" onClick={download} className={`${panelSecondary} flex items-center justify-center gap-2`}><Download className="size-4" />{L('CSV herunterladen', 'Tải CSV')}</button>
      <button type="button" onClick={() => { void navigator.clipboard.writeText(codes.join('\n')).then(() => { setCopied(true); setSaved(true); setTimeout(() => setCopied(false), 1500) }) }} className={`${panelSecondary} flex items-center justify-center gap-2`}><Copy className="size-4" />{copied ? L('Kopiert', 'Đã chép') : L('Alle kopieren', 'Chép tất cả')}</button>
    </div>
    <ol className="grid gap-1.5">{codes.map((c, i) => <li key={c} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm"><span className="w-6 text-right text-xs text-slate-400">{i + 1}</span>{c}</li>)}</ol>
  </SidePanel>

  const valid = seats >= 1 && seats <= 1000 && !!expiry && (!!organization || !!name.trim())
  return <SidePanel title={organization ? L('Codes hinzufügen', 'Thêm mã kích hoạt') : L('Neue Organisation', 'Tổ chức mới')} subtitle={organization?.name} icon={organization ? <Ticket className="size-5" /> : <Building2 className="size-5" />} onClose={onClose}
    footer={<><button type="button" onClick={onClose} className={panelSecondary}>{L('Abbrechen', 'Hủy')}</button><button type="button" disabled={!valid || busy} onClick={create} className={panelPrimary}>{busy ? L('Wird erstellt…', 'Đang tạo…') : L(`${seats} Codes erstellen`, `Tạo ${seats} mã`)}</button></>}>
    {!organization && <label className="grid gap-1.5 text-sm font-semibold text-slate-600"><span className="flex items-center gap-2"><Building2 className="size-4 text-[#1cb0f6]" />{L('Name der Organisation', 'Tên tổ chức')}</span><input autoFocus maxLength={120} value={name} onChange={e => setName(e.target.value)} placeholder={L('z. B. Seniorenzentrum Lindenhof', 'VD: Seniorenzentrum Lindenhof')} className={panelInput} /></label>}
    <div className="grid gap-1.5 text-sm font-semibold text-slate-600">
      <span className="flex items-center gap-2"><Users className="size-4 text-[#58cc02]" />{L('Anzahl Nutzer', 'Số người dùng')}</span>
      <div className="flex items-center gap-2">
        <button type="button" aria-label="−" onClick={() => setSeats(s => Math.max(1, s - 1))} className="grid size-11 place-items-center rounded-xl border border-slate-200 text-xl font-bold text-slate-600 hover:bg-slate-50">−</button>
        <input type="number" min={1} max={1000} value={seats} onChange={e => setSeats(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))} aria-label={L('Anzahl Nutzer', 'Số người dùng')} className={`${panelInput} text-center text-lg font-bold`} />
        <button type="button" aria-label="+" onClick={() => setSeats(s => Math.min(1000, s + 1))} className="grid size-11 place-items-center rounded-xl border border-slate-200 text-xl font-bold text-slate-600 hover:bg-slate-50">+</button>
      </div>
      <span className="text-xs font-normal text-slate-500">{L('Ein Aktivierungscode pro Person.', 'Mỗi người một mã kích hoạt.')}</span>
    </div>
    <div className="grid gap-1.5 text-sm font-semibold text-slate-600">
      <span className="flex items-center gap-2"><CalendarDays className="size-4 text-amber-500" />{L('Codes einlösbar bis', 'Mã dùng được đến')}</span>
      <div className="flex flex-wrap gap-2">{chip(L('6 Monate', '6 tháng'), plus(6))}{chip(L('1 Jahr', '1 năm'), plus(12))}{chip(L('2 Jahre', '2 năm'), plus(24))}</div>
      <input type="date" value={expiry} min={new Date().toISOString().slice(0, 10)} onChange={e => setExpiry(e.target.value)} aria-label={L('Datum', 'Ngày')} className={panelInput} />
    </div>
    {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-[#ba1a1a]">{error}</p>}
  </SidePanel>
}

import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import Organizations from './Organizations'
import { Button } from '../../components/ui/button'
import { api } from '../../lib/api'
import { L } from '../../lib/i18n'

export default function Licenses() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [seats, setSeats] = useState(10)
  const [expiry, setExpiry] = useState(() => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10) })
  const [codes, setCodes] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  async function create(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      // One sale = organization + number of users + one activation code per user.
      const { organization } = await api<{ organization: { id: string } }>('admin/licenses', { method: 'POST', body: { name } })
      const result = await api<{ codes: string[] }>('admin/licenses', { method: 'POST', body: { organizationId: organization.id, seats, validUntil: new Date(expiry + 'T23:59:59').toISOString() } })
      setCodes(result.codes); setName(''); setOpen(false); setRevision(n => n + 1)
    } catch (e) { setError(e instanceof Error ? e.message : L('Organisation konnte nicht erstellt werden. Bitte erneut versuchen.', 'Không tạo được tổ chức. Vui lòng thử lại.')) }
    finally { setBusy(false) }
  }
  return <div className="flex flex-col gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>{L('Organisationen', 'Tổ chức')}</h1>
      </div>
      <Button variant="outline" aria-expanded={open} onClick={() => setOpen(!open)} disabled={busy}><Plus aria-hidden="true" />{L('Neue Organisation', 'Tổ chức mới')}</Button>
    </div>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {open && <form onSubmit={create} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <label className="grid min-w-60 flex-1 basis-60 gap-1.5 text-sm font-medium">{L('Name der Organisation', 'Tên tổ chức')}<input autoFocus required maxLength={120} value={name} onChange={e => setName(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3" /></label>
      <label className="grid gap-1.5 text-sm font-medium">{L('Anzahl Nutzer', 'Số người dùng')}<input type="number" min={1} max={1000} required value={seats} onChange={e => setSeats(Number(e.target.value))} className="h-10 w-28 rounded-lg border border-slate-200 px-3" /></label>
      <label className="grid gap-1.5 text-sm font-medium">{L('Gültig bis', 'Hiệu lực đến')}<input type="date" required value={expiry} onChange={e => setExpiry(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3" /></label>
      <Button type="submit" disabled={busy}>{busy ? L('Wird erstellt…', 'Đang tạo…') : L('Organisation erstellen', 'Tạo tổ chức')}</Button>
      <Button type="button" variant="outline" disabled={busy} onClick={() => { setOpen(false); setError('') }}>{L('Abbrechen', 'Hủy')}</Button>
    </form>}
    {codes.length > 0 && <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-semibold">{L(`${codes.length} Aktivierungscodes erstellt – jetzt speichern, sie sind später nicht abrufbar.`, `Đã tạo ${codes.length} mã kích hoạt – lưu ngay, sau này không xem lại được.`)}</p>
      <textarea readOnly value={codes.join('\n')} aria-label={L('Neue Codes', 'Mã mới')} className="h-32 w-full rounded-md border bg-white p-2 font-mono text-xs" />
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => { const url = URL.createObjectURL(new Blob(['code\n' + codes.join('\n')], { type: 'text/csv' })); const a = document.createElement('a'); a.href = url; a.download = 'activation-codes.csv'; a.click(); URL.revokeObjectURL(url) }}>{L('CSV herunterladen', 'Tải CSV')}</Button>
        <Button variant="outline" onClick={() => void navigator.clipboard.writeText(codes.join('\n'))}>{L('Kopieren', 'Sao chép')}</Button>
        <Button variant="ghost" onClick={() => setCodes([])}>{L('Schließen', 'Đóng')}</Button>
      </div>
    </div>}
    <Organizations key={revision} embedded />
  </div>
}

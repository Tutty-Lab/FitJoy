import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import Organizations from './Organizations'
import { Button } from '../../components/ui/button'
import { api } from '../../lib/api'
import { L } from '../../lib/i18n'

export default function Licenses() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  async function create(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      await api('admin/licenses', { method: 'POST', body: { name } })
      setName(''); setOpen(false); setRevision(n => n + 1)
    } catch (e) { setError(e instanceof Error ? e.message : L('Organisation konnte nicht erstellt werden. Bitte erneut versuchen.', 'Không tạo được tổ chức. Vui lòng thử lại.')) }
    finally { setBusy(false) }
  }
  return <div className="flex flex-col gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>{L('Organisationen & Einladungen', 'Tổ chức & lời mời')}</h1>
        <p className="text-sm text-slate-500">{L('Organisationen anlegen, Plätze vergeben und Einladungscodes ausgeben.', 'Tạo tổ chức, cấp chỗ và phát mã mời.')}</p>
      </div>
      <Button variant="outline" aria-expanded={open} onClick={() => setOpen(!open)} disabled={busy}><Plus aria-hidden="true" />{L('Neue Organisation', 'Tổ chức mới')}</Button>
    </div>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {open && <form onSubmit={create} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <label className="grid min-w-0 flex-1 gap-1.5 text-sm font-medium">{L('Name der Organisation', 'Tên tổ chức')}<input autoFocus required maxLength={120} value={name} onChange={e => setName(e.target.value)} className="h-10 rounded-lg border border-slate-200 px-3" /></label>
      <Button type="submit" disabled={busy}>{busy ? L('Wird erstellt…', 'Đang tạo…') : L('Organisation erstellen', 'Tạo tổ chức')}</Button>
      <Button type="button" variant="outline" disabled={busy} onClick={() => { setOpen(false); setError('') }}>{L('Abbrechen', 'Hủy')}</Button>
    </form>}
    <Organizations key={revision} embedded />
  </div>
}

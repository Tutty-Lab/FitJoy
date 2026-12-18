import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import { Button } from '../../components/ui/button'
import { useMemo, useState } from 'react'
import { type Member } from '../../services/adminApi'
import { useMembers } from '../useMembers'
import { L } from '../../lib/i18n'

type Sort = 'joined' | 'completed' | 'lastActive' | 'name'

export default function Users() {
  const { members, error, refresh } = useMembers()
  const [editing, setEditing] = useState<Member | null>(null)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return
    setBusy(true); setMessage('')
    try {
      await api('admin/members', { method: 'PATCH', body: { id: editing.id, name: editing.name, username: editing.email, ...(password ? { password } : {}) } })
      setEditing(null); setPassword(''); await refresh(); setMessage(L('Mitglied gespeichert.', 'Đã lưu thành viên.'))
    } catch (e) { setMessage(e instanceof Error ? e.message : L('Speichern fehlgeschlagen', 'Lưu thất bại')) }
    finally { setBusy(false) }
  }
  const all = useMemo(() => members ?? [], [members])
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('joined')

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase()
    return all
      .filter(m => !query || `${m.name} ${m.email}`.toLowerCase().includes(query))
      .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'completed' ? b.completed - a.completed : b[sort].localeCompare(a[sort])))
  }, [all, q, sort])

  if (error) return <p role="alert" className="text-red-600">{error}</p>
  if (!members) return <p role="status" className="text-sm text-slate-500">{L('Mitglieder werden geladen…', 'Đang tải thành viên…')}</p>
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{L('Mitglieder', 'Thành viên')}</h1>
        <p className="text-sm text-slate-500">{L('Alle Teilnehmenden, ihr Fortschritt und ihre Serie.', 'Tất cả người tham gia, tiến độ và chuỗi ngày của họ.')}</p>
      </div>

      {message && <p role="status" className="text-sm text-[#13707e]">{message}</p>}
      {editing && <form aria-label={L(`${editing.name} bearbeiten`, `Sửa ${editing.name}`)} onSubmit={save} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-medium">{L('Name', 'Tên')}<input required maxLength={120} className="h-10 rounded-lg border px-3" value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})}/></label>
        <label className="grid gap-1 text-sm font-medium">{L('Benutzername', 'Tên đăng nhập')}<input required maxLength={64} className="h-10 rounded-lg border px-3" value={editing.email} onChange={e=>setEditing({...editing,email:e.target.value})}/></label>
        <label className="grid gap-1 text-sm font-medium">{L('Neues Passwort (optional)', 'Mật khẩu mới (tùy chọn)')}<input type="password" autoComplete="new-password" minLength={8} maxLength={128} className="h-10 rounded-lg border px-3" value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <div className="flex gap-2"><Button disabled={busy}>{busy?L('Speichern…','Đang lưu…'):L('Speichern','Lưu')}</Button><Button type="button" variant="outline" disabled={busy} onClick={()=>{setEditing(null);setPassword('')}}>{L('Abbrechen','Hủy')}</Button></div>
      </form>}
      <div className="flex flex-wrap gap-2">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder={L('Name oder Benutzername suchen', 'Tìm tên hoặc tên đăng nhập')}
          aria-label={L('Mitglieder suchen', 'Tìm thành viên')}
          className="h-10 min-w-56 flex-1 rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-brand"
        />
        <select value={sort} onChange={e => setSort(e.target.value as Sort)} aria-label={L('Sortieren nach', 'Sắp xếp theo')} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <option value="joined">{L('Neueste', 'Mới nhất')}</option>
          <option value="lastActive">{L('Zuletzt aktiv', 'Hoạt động gần đây')}</option>
          <option value="completed">{L('Meister Fortschritt', 'Tiến độ nhiều nhất')}</option>
          <option value="name">{L('Name A–Z', 'Tên A–Z')}</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs font-bold tracking-[0.48px] text-[#6f7472] uppercase">
            <tr>
              <th className="px-4 py-3">{L('Mitglied', 'Thành viên')}</th>
              <th className="px-4 py-3">{L('Fortschritt', 'Tiến độ')}</th>
              <th className="px-4 py-3">{L('Serie', 'Chuỗi')}</th>
              <th className="px-4 py-3">{L('Zuletzt aktiv', 'Hoạt động cuối')}</th>
              <th className="px-4 py-3">{L('Beigetreten', 'Tham gia')}</th><th><span className="sr-only">{L('Aktionen', 'Thao tác')}</span></th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map(m => (
              <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link to={`/admin/users/${m.id}`} className="font-semibold text-brand-deep hover:underline">{m.name}</Link>
                  <div className="text-[#6f7472]">{m.email}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${(m.completed / 90) * 100}%` }} />
                    </div>
                    {m.completed}/90
                  </div>
                </td>
                <td className="px-4 py-3">{m.streak || '—'}</td>
                <td className="px-4 py-3">{m.lastActive}</td>
                <td className="px-4 py-3">{m.joined}</td><td className="px-4 py-3"><Button variant="outline" size="sm" onClick={()=>{setEditing({...m});setPassword('');setMessage('')}}>{L('Bearbeiten','Sửa')}</Button></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-[#6f7472]">{L('Keine Mitglieder gefunden.', 'Không có thành viên nào khớp.')}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

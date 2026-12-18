import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import MemberEditor from '../MemberEditor'
import { useMemo, useState } from 'react'
import { type Member } from '../../services/adminApi'
import { useMembers } from '../useMembers'
import { L } from '../../lib/i18n'

type Sort = 'joined' | 'completed' | 'lastActive' | 'name'

export default function Users() {
  const { members, error, refresh } = useMembers()
  const [editing, setEditing] = useState<Member | null>(null)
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
        
      </div>

      {editing && <MemberEditor member={{ id: editing.id, name: editing.name, login: editing.email, organization: editing.organization, validUntil: editing.validUntil, hasAccess: editing.hasAccess }} onClose={() => setEditing(null)} onSaved={() => void refresh()} />}
      <div className="flex flex-wrap gap-2">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder={L('Name oder Benutzername suchen', 'Tìm tên hoặc tên đăng nhập')}
          aria-label={L('Mitglieder suchen', 'Tìm thành viên')}
          className="h-10 min-w-56 flex-1 rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#f5b82e]"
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
              <th className="px-4 py-3">{L('Zugang', 'Truy cập')}</th>
              <th className="px-4 py-3">{L('Zuletzt aktiv', 'Hoạt động cuối')}</th>
              <th className="px-4 py-3">{L('Beigetreten', 'Tham gia')}</th><th><span className="sr-only">{L('Aktionen', 'Thao tác')}</span></th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map(m => (
              <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link to={`/admin/users/${m.id}`} className="font-semibold text-[#c98a00] hover:underline">{m.name}</Link>
                  <div className="text-[#6f7472]">{m.email}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#ffd23f]" style={{ width: `${(m.completed / 90) * 100}%` }} />
                    </div>
                    {m.completed}/90
                  </div>
                </td>
                <td className="px-4 py-3">{!m.hasAccess ? <span className="text-slate-400">—</span> : m.validUntil && m.validUntil <= new Date().toISOString().slice(0, 10) ? <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-[#ba1a1a]">{L('Gesperrt', 'Đã khoá')}</span> : <span className="block min-w-40 text-xs"><span className="block max-w-52 truncate font-semibold text-[#3c3c3c]">{m.organization}</span><span className="text-slate-500">{m.validUntil ? L('bis ', 'đến ') + m.validUntil : L('kein Ablauf', 'không hết hạn')}</span></span>}</td>
                <td className="px-4 py-3">{m.lastActive}</td>
                <td className="px-4 py-3">{m.joined}</td><td className="px-4 py-3 text-right"><button type="button" onClick={() => setEditing(m)} aria-label={L(`${m.name} bearbeiten`, `Sửa ${m.name}`)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"><Pencil className="size-3.5" aria-hidden="true" />{L('Bearbeiten', 'Sửa')}</button></td>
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

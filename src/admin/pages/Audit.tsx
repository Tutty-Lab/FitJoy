import { useEffect, useState } from 'react'
import { Building2, KeyRound, Ticket, UserCheck, UserCog, XCircle, type LucideIcon } from 'lucide-react'
import { api } from '../../lib/api'
import { L, locale } from '../../lib/i18n'

type Event = { id: string; action: string; entity_type: string; created_at: string; username?: string; email?: string; organization?: string; metadata: Record<string, unknown> }

// Turns a stored event into one plain sentence the customer can read.
function describe(e: Event): { icon: LucideIcon; tone: string; text: string } {
  const m = e.metadata ?? {}, org = e.organization ?? L('eine Organisation', 'một tổ chức'), n = Number(m.seats ?? m.count ?? 0)
  switch (e.action) {
    case 'organization.created': return { icon: Building2, tone: 'bg-[#e7f6fd] text-[#1899d6]', text: m.demo ? L(`Demo-Organisation „${org}“ angelegt`, `Đã tạo tổ chức mẫu “${org}”`) : L(`Organisation „${org}“ angelegt`, `Đã tạo tổ chức “${org}”`) }
    case 'seed.created': return { icon: Building2, tone: 'bg-[#e7f6fd] text-[#1899d6]', text: L(`Demo-Daten für ${org} angelegt`, `Đã tạo dữ liệu mẫu cho ${org}`) }
    case 'organization.updated': return { icon: Building2, tone: 'bg-[#e7f6fd] text-[#1899d6]', text: L(`Organisation umbenannt in „${String(m.name ?? org)}“`, `Đã đổi tên tổ chức thành “${String(m.name ?? org)}”`) }
    case 'licenses.issued': return { icon: Ticket, tone: 'bg-[#eaf9dc] text-[#58a700]', text: L(`${n} Aktivierungscodes für ${org} erstellt`, `Đã tạo ${n} mã kích hoạt cho ${org}`) }
    case 'licenses.revoked': return { icon: XCircle, tone: 'bg-red-50 text-[#ba1a1a]', text: L(`${n} ungenutzte Codes von ${org} widerrufen`, `Đã thu hồi ${n} mã chưa dùng của ${org}`) }
    case 'invitation.revoked': return { icon: XCircle, tone: 'bg-red-50 text-[#ba1a1a]', text: L(`Ein Code von ${org} widerrufen`, `Đã thu hồi một mã của ${org}`) }
    case 'invitation.redeemed': return { icon: UserCheck, tone: 'bg-[#eaf9dc] text-[#58a700]', text: L(`Konto mit Code von ${org} aktiviert`, `Đã kích hoạt tài khoản bằng mã của ${org}`) }
    case 'user.password_reset': return { icon: KeyRound, tone: 'bg-amber-50 text-amber-700', text: L('Passwort eines Mitglieds zurückgesetzt', 'Đã đặt lại mật khẩu của một thành viên') }
    case 'user.updated': return { icon: UserCog, tone: 'bg-amber-50 text-amber-700', text: L('Mitgliedsdaten geändert', 'Đã sửa thông tin thành viên') }
    default: return { icon: UserCog, tone: 'bg-slate-100 text-slate-600', text: e.action }
  }
}

export default function Audit() {
  const [rows, setRows] = useState<Event[]>([]), [error, setError] = useState(''), [loading, setLoading] = useState(true)
  useEffect(() => { api<Event[]>('admin/audit?limit=100').then(setRows).catch(e => setError(e.message)).finally(() => setLoading(false)) }, [])
  return <div className="flex flex-col gap-5">
    <h1 className="text-xl font-semibold tracking-tight">{L('Protokoll', 'Nhật ký')}</h1>
    {error && <p role="alert" className="text-sm text-[#ba1a1a]">{error}</p>}
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
      {rows.map(r => { const d = describe(r), who = r.username || r.email; return <li key={r.id} className="flex items-center gap-3 px-4 py-3">
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${d.tone}`}><d.icon className="size-[18px]" aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#3c3c3c]">{d.text}</p>
          <p className="text-xs text-slate-500">{who ? L(`von ${who}`, `bởi ${who}`) : L('automatisch', 'tự động')}</p>
        </div>
        <time dateTime={r.created_at} className="shrink-0 text-right text-xs whitespace-nowrap text-slate-500">{new Date(r.created_at).toLocaleString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
      </li> })}
      {!loading && !rows.length && <li className="p-8 text-center text-slate-500">{L('Noch keine Ereignisse.', 'Chưa có sự kiện nào.')}</li>}
    </ul>
  </div>
}

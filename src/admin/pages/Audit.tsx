import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Building2, KeyRound, Ticket, UserCheck, UserCog, XCircle, type LucideIcon } from 'lucide-react'
import { api } from '../../lib/api'
import { L, locale } from '../../lib/i18n'

type Event = {
  id: string; action: string; entity_type: string; created_at: string; metadata: Record<string, unknown>
  username?: string; email?: string; actor_name?: string; actor_role?: string
  organization?: string; target_name?: string; target_login?: string
}
type Kind = 'org' | 'codes' | 'members'

const B = ({ children }: { children: ReactNode }) => <b className="font-bold text-[#3c3c3c]">{children}</b>

// One plain sentence per event: who did what, to whom.
function describe(e: Event): { icon: LucideIcon; tone: string; kind: Kind; text: ReactNode } {
  const m = e.metadata ?? {}, n = Number(m.seats ?? m.count ?? 0)
  const who = e.actor_role === 'admin' ? L('Admin', 'Admin') : e.actor_name || e.username || e.email
  const actor = who ? <B>{who}</B> : L('Das System', 'Hệ thống')
  const org = <B>{e.organization ?? L('eine Organisation', 'một tổ chức')}</B>
  const member = <B>{e.target_name || e.target_login || (m.email as string | undefined) || L('ein Mitglied', 'một thành viên')}</B>
  const blue = 'bg-[#e7f6fd] text-[#1899d6]', green = 'bg-[#eaf9dc] text-[#58a700]', red = 'bg-red-50 text-[#ba1a1a]', amber = 'bg-amber-50 text-amber-700'
  switch (e.action) {
    case 'organization.created': return { icon: Building2, tone: blue, kind: 'org', text: <>{actor} {L('hat die Organisation', 'đã tạo tổ chức')} {org}{L(' angelegt', '')}{m.demo ? L(' (Demo)', ' (mẫu)') : ''}.</> }
    case 'seed.created': return { icon: Building2, tone: blue, kind: 'org', text: <>{actor} {L('hat Demo-Daten für', 'đã tạo dữ liệu mẫu cho')} {org}{L(' angelegt', '')}.</> }
    case 'organization.updated': return { icon: Building2, tone: blue, kind: 'org', text: <>{actor} {L('hat die Organisation umbenannt in', 'đã đổi tên tổ chức thành')} <B>{String(m.name ?? e.organization ?? '')}</B>.</> }
    case 'licenses.issued': return { icon: Ticket, tone: green, kind: 'codes', text: <>{actor} {L('hat', 'đã tạo')} <B>{L(`${n} Aktivierungscodes`, `${n} mã kích hoạt`)}</B> {L('für', 'cho')} {org}{L(' erstellt', '')}.</> }
    case 'licenses.revoked': return { icon: XCircle, tone: red, kind: 'codes', text: <>{actor} {L('hat', 'đã thu hồi')} <B>{L(`${n} ungenutzte Codes`, `${n} mã chưa dùng`)}</B> {L('von', 'của')} {org}{L(' widerrufen', '')}.</> }
    case 'invitation.revoked': return { icon: XCircle, tone: red, kind: 'codes', text: <>{actor} {L('hat', 'đã thu hồi')} <B>{L('einen Code', 'một mã')}</B> {L('von', 'của')} {org}{L(' widerrufen', '')}.</> }
    case 'invitation.redeemed': return { icon: UserCheck, tone: green, kind: 'members', text: <>{actor} {L('ist mit einem Code von', 'đã kích hoạt tài khoản bằng mã của')} {org}{L(' beigetreten', '')}.</> }
    case 'user.password_reset': return { icon: KeyRound, tone: amber, kind: 'members', text: <>{actor} {L('hat das Passwort von', 'đã đặt lại mật khẩu cho')} {member}{L(' zurückgesetzt', '')}.</> }
    case 'user.locked': return { icon: XCircle, tone: red, kind: 'members', text: <>{actor} {L('hat das Konto von', 'đã khoá tài khoản của')} {member}{L(' gesperrt', '')}.</> }
    case 'user.access': return { icon: UserCheck, tone: green, kind: 'members', text: <>{actor} {L('hat den Zugang von', 'đã đổi hạn truy cập của')} {member} {m.validUntil ? L(`bis ${m.validUntil} gesetzt`, `thành đến ${m.validUntil}`) : L('ohne Ablauf gesetzt', 'thành không hết hạn')}.</> }
    case 'organization.access': return { icon: Building2, tone: blue, kind: 'org', text: <>{actor} {L('hat den Zugang aller', 'đã đổi hạn truy cập của')} <B>{L(`${n} Mitglieder`, `${n} thành viên`)}</B> {L('von', 'trong')} {org} {m.validUntil ? L(`bis ${m.validUntil} gesetzt`, `thành đến ${m.validUntil}`) : L('ohne Ablauf gesetzt', 'thành không hết hạn')}.</> }
    case 'user.updated': return { icon: UserCog, tone: amber, kind: 'members', text: <>{actor} {L('hat die Daten von', 'đã sửa thông tin của')} {member}{L(' geändert', '')}.</> }
    default: return { icon: UserCog, tone: 'bg-slate-100 text-slate-600', kind: 'org', text: <>{actor} · {e.action}</> }
  }
}

function dayLabel(iso: string) {
  const d = new Date(iso), today = new Date(), y = new Date(); y.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return L('Heute', 'Hôm nay')
  if (d.toDateString() === y.toDateString()) return L('Gestern', 'Hôm qua')
  return d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export default function Audit() {
  const [rows, setRows] = useState<Event[]>([]), [error, setError] = useState(''), [loading, setLoading] = useState(true)
  const [kind, setKind] = useState<Kind | 'all'>('all')
  useEffect(() => { api<Event[]>('admin/audit?limit=100').then(setRows).catch(e => setError(e.message)).finally(() => setLoading(false)) }, [])
  const groups = useMemo(() => {
    const out: { label: string; items: (Event & { d: ReturnType<typeof describe> })[] }[] = []
    for (const r of rows) {
      const d = describe(r)
      if (kind !== 'all' && d.kind !== kind) continue
      const label = dayLabel(r.created_at)
      if (out.at(-1)?.label !== label) out.push({ label, items: [] })
      out.at(-1)!.items.push({ ...r, d })
    }
    return out
  }, [rows, kind])
  const filters: [Kind | 'all', string][] = [['all', L('Alle', 'Tất cả')], ['org', L('Organisationen', 'Tổ chức')], ['codes', L('Codes', 'Mã kích hoạt')], ['members', L('Mitglieder', 'Thành viên')]]
  return <div className="flex flex-col gap-5">
    <h1 className="text-xl font-semibold tracking-tight">{L('Protokoll', 'Nhật ký')}</h1>
    <div role="group" className="flex w-fit flex-wrap rounded-lg border border-slate-200 bg-white p-0.5">
      {filters.map(([k, label]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${kind === k ? 'bg-[#ffd23f] text-[#3c3c3c]' : 'text-slate-600'}`}>{label}</button>)}
    </div>
    {error && <p role="alert" className="text-sm text-[#ba1a1a]">{error}</p>}
    {groups.map(g => <section key={g.label} className="flex flex-col gap-2">
      <h2 className="text-xs font-bold tracking-wide text-slate-500 uppercase first-letter:uppercase">{g.label}</h2>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {g.items.map(r => <li key={r.id} className="flex items-center gap-3 px-4 py-3">
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${r.d.tone}`}><r.d.icon className="size-[18px]" aria-hidden="true" /></span>
          <p className="min-w-0 flex-1 text-sm leading-6 text-slate-600">{r.d.text}</p>
          <time dateTime={r.created_at} className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">{new Date(r.created_at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}</time>
        </li>)}
      </ul>
    </section>)}
    {!loading && !groups.length && <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">{L('Noch keine Ereignisse.', 'Chưa có sự kiện nào.')}</p>}
  </div>
}

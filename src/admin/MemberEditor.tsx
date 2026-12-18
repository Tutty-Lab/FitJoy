import { useEffect, useState, type ReactNode } from 'react'
import { Copy, KeyRound, Lock, LockOpen, ShieldCheck, Sparkles, UserRound, X } from 'lucide-react'
import { api } from '../lib/api'
import { L } from '../lib/i18n'

export type EditableMember = { id: string; name: string; login: string; organization?: string; validUntil?: string | null; hasAccess?: boolean }

const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] outline-none focus:border-[#58cc02] focus:ring-2 focus:ring-[#58cc02]/25'
const today = () => new Date().toISOString().slice(0, 10)
const plus = (months: number, from?: string | null) => { const d = from && from > today() ? new Date(from) : new Date(); d.setMonth(d.getMonth() + months); return d.toISOString().slice(0, 10) }
// Easy to read aloud on the phone: no 0/O, 1/l.
const newPassword = () => Array.from(crypto.getRandomValues(new Uint32Array(8)), n => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join('')

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return <section className="flex flex-col gap-3 border-t border-slate-100 pt-5 first:border-0 first:pt-0">
    <h3 className="flex items-center gap-2 text-sm font-bold text-[#3c3c3c]">{icon}{title}</h3>
    {children}
  </section>
}

// Side panel to change a member: name and login, how long their access lasts (or lock it), and a new password.
export default function MemberEditor({ member, onClose, onSaved }: { member: EditableMember; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(member.name)
  const [login, setLogin] = useState(member.login)
  const [until, setUntil] = useState<string | null>(member.validUntil ?? null)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; addEventListener('keydown', esc); return () => removeEventListener('keydown', esc) }, [onClose])

  const locked = !!until && until <= today()
  const accessChanged = (until ?? null) !== (member.validUntil ?? null)
  const dirty = name.trim() !== member.name || login.trim().toLowerCase() !== member.login.toLowerCase() || !!password || accessChanged

  async function save() {
    setBusy(true); setError('')
    try {
      await api('admin/members', { method: 'PATCH', body: {
        id: member.id,
        ...(name.trim() !== member.name ? { name } : {}),
        ...(login.trim().toLowerCase() !== member.login.toLowerCase() ? { username: login } : {}),
        ...(password ? { password } : {}),
        ...(accessChanged ? { validUntil: until && until <= today() ? 'now' : until } : {}),
      } })
      onSaved(); onClose()
    } catch (e) { setError(e instanceof Error ? e.message : L('Speichern fehlgeschlagen', 'Lưu thất bại')) }
    finally { setBusy(false) }
  }

  const chip = (label: string, value: string | null) => <button type="button" onClick={() => setUntil(value)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${until === value ? 'border-[#58cc02] bg-[#eaf9dc] text-[#58a700]' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{label}</button>

  return <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <aside role="dialog" aria-modal="true" aria-label={L('Mitglied bearbeiten', 'Sửa thành viên')} className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-[fj-slide-in_.25s_ease-out]">
      <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <span className="grid size-11 place-items-center rounded-full bg-[#eaf9dc] text-lg font-black text-[#58a700]">{(member.name || member.login).slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0 flex-1"><h2 className="truncate text-lg font-bold">{member.name || member.login}</h2><p className="truncate text-sm text-slate-500">{member.organization ?? L('Ohne Organisation', 'Chưa thuộc tổ chức')}</p></div>
        <button type="button" onClick={onClose} aria-label={L('Schließen', 'Đóng')} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="size-5" /></button>
      </header>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
        <Section icon={<UserRound className="size-4 text-[#1cb0f6]" />} title={L('Angaben', 'Thông tin')}>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-600">{L('Name', 'Tên hiển thị')}<input className={input} maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-600">{L('Benutzername zum Anmelden', 'Tên đăng nhập')}<input className={input} maxLength={64} autoCapitalize="none" spellCheck={false} value={login} onChange={e => setLogin(e.target.value)} /></label>
        </Section>

        <Section icon={<ShieldCheck className="size-4 text-[#58cc02]" />} title={L('Zugang', 'Quyền truy cập')}>
          {member.hasAccess ? <>
            <div className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${locked ? 'bg-red-50 text-[#ba1a1a]' : 'bg-[#eaf9dc] text-[#58a700]'}`}>
              {locked ? <Lock className="size-4" /> : <LockOpen className="size-4" />}
              {locked ? L('Gesperrt – kann die App nicht nutzen', 'Đã khoá – không dùng được app') : until ? L(`Aktiv bis ${new Date(until).toLocaleDateString()}`, `Đang dùng được đến ${new Date(until).toLocaleDateString('vi-VN')}`) : L('Aktiv, ohne Ablauf', 'Đang dùng được, không hết hạn')}
            </div>
            {!locked && <>
              <div className="flex flex-wrap gap-2">{chip(L('+3 Monate', '+3 tháng'), plus(3, member.validUntil))}{chip(L('+1 Jahr', '+1 năm'), plus(12, member.validUntil))}{chip(L('Kein Ablauf', 'Không hết hạn'), null)}</div>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-600">{L('Oder Datum wählen', 'Hoặc chọn ngày')}<input type="date" min={today()} className={input} value={until ?? ''} onChange={e => setUntil(e.target.value || null)} /></label>
            </>}
            {locked
              ? <button type="button" onClick={() => setUntil(member.validUntil && member.validUntil > today() ? member.validUntil : plus(12))} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-bold text-[#58a700] hover:bg-[#eaf9dc]"><LockOpen className="size-4" />{L('Wieder freischalten', 'Mở khoá lại')}</button>
              : <button type="button" onClick={() => setUntil(today())} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-bold text-[#ba1a1a] hover:bg-red-50"><Lock className="size-4" />{L('Konto sperren', 'Khoá tài khoản')}</button>}
          </> : <p className="rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-500">{L('Noch kein Code eingelöst.', 'Chưa kích hoạt mã nào.')}</p>}
        </Section>

        <Section icon={<KeyRound className="size-4 text-amber-500" />} title={L('Passwort', 'Mật khẩu')}>
          {password ? <div className="flex items-center gap-2">
            <input className={`${input} font-mono tracking-wider`} value={password} onChange={e => setPassword(e.target.value)} aria-label={L('Neues Passwort', 'Mật khẩu mới')} />
            <button type="button" onClick={() => { void navigator.clipboard.writeText(password).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) }) }} className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"><Copy className="size-4" />{copied ? L('Kopiert', 'Đã chép') : L('Kopieren', 'Chép')}</button>
          </div> : <button type="button" onClick={() => setPassword(newPassword())} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 text-sm font-bold text-[#c98a00] hover:bg-slate-50"><Sparkles className="size-4" />{L('Neues Passwort erstellen', 'Tạo mật khẩu mới')}</button>}
          {password && <p className="text-xs text-slate-500">{L('Gilt nach dem Speichern. Gib es dem Mitglied weiter.', 'Có hiệu lực sau khi lưu. Hãy gửi cho thành viên.')}</p>}
        </Section>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-[#ba1a1a]">{error}</p>}
      </div>

      <footer className="flex gap-2 border-t border-slate-100 px-5 py-4">
        <button type="button" onClick={onClose} className="h-11 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50">{L('Abbrechen', 'Hủy')}</button>
        <button type="button" disabled={!dirty || busy || !name.trim() || !login.trim()} onClick={save} className="h-11 flex-1 rounded-xl bg-[#58cc02] text-sm font-bold text-white shadow-[0_3px_0_#58a700] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none">{busy ? L('Speichern…', 'Đang lưu…') : L('Speichern', 'Lưu')}</button>
      </footer>
    </aside>
  </div>
}

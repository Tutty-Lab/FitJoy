import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthTabs from './AuthTabs'
import { signUp } from '../../services/auth'
import { api } from '../../lib/api'
import icLeaf from '../../assets/auth/s-leaf.svg'
import { ArrowRight, ChevronRight } from 'lucide-react'
import icUser from '../../assets/auth/s-user.svg'
import icOk from '../../assets/auth/s-ok.svg'
import icVerified from '../../assets/auth/s-verified.svg'
import icLock from '../../assets/auth/s-lock.svg'
import icLockReset from '../../assets/auth/s-lockreset.svg'
import icEye from '../../assets/auth/eye.svg'
import icShield from '../../assets/auth/s-shield.svg'
import icMatch from '../../assets/auth/s-match.svg'
import { L } from '../../lib/i18n'

function Field({ icon, children, trailing }: { label: string; aside?: ReactNode; icon: ReactNode; children: ReactNode; trailing?: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="auth-field">
        {icon}
        {children}
        {trailing}
      </span>
    </label>
  )
}

const input = 'min-w-0 flex-1 bg-transparent px-3 py-2 text-base leading-6 outline-none'

export default function SignUp() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [show, setShow] = useState(false)
  const [show2, setShow2] = useState(false)
  const [agree, setAgree] = useState(false)

  const usernameOk = username.trim().length > 0 && username.trim().length <= 64
  const match = pw2.length > 0 && pw === pw2
  const canSubmit = name.trim() && usernameOk && pw.length > 0 && match && agree

  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit || busy) return
    setBusy(true)
    setError('')
    const res = await signUp(name.trim(), username, pw)
    setBusy(false)
    if (!res.ok) return setError(res.error)
    const invite = new URLSearchParams(location.search).get('invite')
    if (invite) { try { await api('redeem', { method: 'POST', body: { code: invite } }) } catch (e) { return setError(e instanceof Error ? e.message : L('Einladung konnte nicht eingelöst werden', 'Không thể dùng mã mời')) } }
    navigate('/onboarding')
  }

  const okMark = <img src={icOk} alt="" style={{ width: 17.583, height: 14.021 }} />

  return (
    <div className="auth-page stagger">
      <section className="auth-hero">
        <img src="/vestibu/wave-cut.webp" alt="Vestibu" className="auth-hero-art" />
        <h1 className="auth-title">{L('Erstelle dein Konto!', 'Tạo tài khoản của bạn!')}</h1>
      </section>

      <AuthTabs active="signup" />

      <form onSubmit={submit} className="auth-form">
        <Field
          label="Full Name"
          aside={name.trim() && (
            <span className="flex items-center gap-0.5 text-[11px] leading-4 font-medium tracking-[0.48px] text-[var(--ui-accent)]">
              <ChevronRight aria-hidden="true" className="size-3" />{L('Profil bereit', 'Hồ sơ sẵn sàng')}
            </span>
          )}
          icon={<img src={icUser} alt="" style={{ width: 21.333, height: 13.333 }} />}
          trailing={name.trim() ? okMark : null}
        >
          <input className={input} value={name} onChange={e => setName(e.target.value)} autoComplete="name" required placeholder={L('Vollständiger Name', 'Họ và tên')} aria-label={L('Vollständiger Name', 'Họ và tên')} />
        </Field>

        <Field
          label="Username"
          icon={<img src={icUser} alt="" style={{ width: 24.667, height: 16.667 }} />}
          trailing={usernameOk ? <img src={icVerified} alt="" style={{ width: 18.333, height: 17.5 }} /> : null}
        >
          <input className={input} type="text" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={64} required placeholder={L('Benutzername', 'Tên đăng nhập')} aria-label={L('Benutzername', 'Tên đăng nhập')} />
        </Field>

        <div className="flex flex-col gap-1">
          <Field
            label="Create Password"
            icon={<img src={icLock} alt="" style={{ width: 21.333, height: 17.5 }} />}
            trailing={
              <button type="button" aria-label={L('Passwort anzeigen', 'Hiện mật khẩu')} onClick={() => setShow(v => !v)} className="p-1">
                <img src={icEye} alt="" style={{ width: 18.333, height: 12.5 }} />
              </button>
            }
          >
            <input className={`${input} font-mono tracking-[1.6px]`} type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" required placeholder={L('Passwort', 'Mật khẩu')} aria-label={L('Passwort', 'Mật khẩu')} />
          </Field>
        </div>

        <div className="flex flex-col gap-1">
          <Field
            label="Confirm Password"
            icon={<img src={icLockReset} alt="" style={{ width: 24.667, height: 16.667 }} />}
            trailing={
              <>
                <button type="button" aria-label={L('Passwort anzeigen', 'Hiện mật khẩu')} onClick={() => setShow2(v => !v)} className="p-1 pr-2">
                  <img src={icEye} alt="" style={{ width: 18.333, height: 12.5 }} />
                </button>
                {match && okMark}
              </>
            }
          >
            <input className={`${input} font-mono tracking-[1.6px]`} type={show2 ? 'text' : 'password'} value={pw2} onChange={e => setPw2(e.target.value)} autoComplete="new-password" required placeholder={L('Passwort bestätigen', 'Xác nhận mật khẩu')} aria-label={L('Passwort bestätigen', 'Xác nhận mật khẩu')} />
          </Field>
          {pw2 && (
            <span className={`flex items-center gap-1 px-2 text-[11px] leading-6 ${match ? 'text-[var(--ui-accent)]' : 'text-red-600'}`}>
              {match && <img src={icMatch} alt="" className="size-[10.833px]" />}
              {match ? L('Passwörter stimmen überein', 'Mật khẩu khớp') : L('Passwörter stimmen nicht überein', 'Mật khẩu không khớp')}
            </span>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 px-1 pt-1 text-sm leading-[17.5px] text-[#3f4a4b]">
          <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="size-5 shrink-0 rounded-md accent-[var(--ui-action)]" />
          <span>{L('Ich stimme den ', 'Tôi đồng ý với ')}<a href="#" className="text-[var(--ui-accent)] underline">{L('Nutzungsbedingungen', 'Điều khoản sử dụng')}</a>{L(' und der ', ' và ')}<Link to="/privacy" className="text-[var(--ui-accent)] underline">{L('Datenschutzerklärung', 'Chính sách bảo mật')}</Link>{L(' zu', '')}</span>
        </label>

        {error && <p role="alert" className="text-sm text-[#ba1a1a]">{error}</p>}
        {notice && <p role="status" className="text-sm font-semibold text-[var(--ui-accent)]">{notice}</p>}
        <button
          type="submit"
          disabled={!canSubmit || busy}
          className="auth-btn"
        >
          {L('90-Tage-Reise starten', 'Bắt đầu hành trình 90 ngày')}
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </form>
    </div>
  )
}

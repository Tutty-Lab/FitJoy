import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadProfile } from '../../lib/profile'
import { afterSignIn, signUp } from '../../services/auth'
import { Check, Eye, EyeOff, Lock, LockKeyhole, Smile, User } from 'lucide-react'
import { GoogleButton } from './GoogleButton'
import { Brand, Field, GoldButton, IslandScene, pose } from '../../components/Adventure'
import { L } from '../../lib/i18n'

const ok = <span className="adv-ok" aria-hidden="true"><Check size={15} strokeWidth={4} /></span>

function PasswordEye({ shown, toggle }: { shown: boolean; toggle: () => void }) {
  return (
    <button type="button" aria-label={shown ? L('Passwort verbergen', 'Ẩn mật khẩu') : L('Passwort anzeigen', 'Hiện mật khẩu')} onClick={toggle}>
      {shown ? <EyeOff size={22} strokeWidth={2.4} aria-hidden /> : <Eye size={22} strokeWidth={2.4} aria-hidden />}
    </button>
  )
}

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

  // Says why the button is still inactive: first what to do, then only what is left.
  const missing = [
    !name.trim() && L('Name', 'họ và tên', 'name'),
    !usernameOk && L('Benutzername', 'tên đăng nhập', 'username'),
    !pw && L('Passwort', 'mật khẩu', 'password'),
    !match && L('Passwort bestätigen', 'xác nhận mật khẩu', 'confirm password'),
    !agree && L('Zustimmung', 'tích đồng ý', 'agreement'),
  ].filter(Boolean)
  const hint = missing.length === 5
    ? L('Fülle alle 4 Felder aus und setze das Häkchen.', 'Điền đủ 4 ô và tích đồng ý nhé.', 'Fill in all 4 fields and tick the box.')
    : missing.length ? `${L('Es fehlt noch', 'Còn thiếu', 'Still missing')}: ${missing.join(', ')}` : ''

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit || busy) return
    setBusy(true)
    setError('')
    const res = await signUp(name.trim(), username, pw)
    const next = res.ok ? await afterSignIn(location.search) : res
    setBusy(false)
    if (!next.ok) return setError(next.error)
    navigate(next.to, { replace: true })
  }

  // Guests come here to keep what they have already done.
  const [guest] = useState(() => Boolean(loadProfile()?.gameOnboarded))

  return (
    <IslandScene compact onBack={guest ? () => navigate('/', { replace: true }) : undefined}>
      <Brand />
      <img src={pose('cheer')} alt="Vestibu" className="adv-hero" />
      <h1 className="adv-bubble">{guest ? L('Sichere deine Reise!', 'Lưu hành trình của bạn!', 'Save your journey!') : L('Erstelle dein Konto!', 'Tạo tài khoản của bạn!')}</h1>

      <form onSubmit={submit} className="adv-form">
        <Field icon={Smile}>
          <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" required placeholder={L('Vollständiger Name', 'Họ và tên')} aria-label={L('Vollständiger Name', 'Họ và tên')} />
          {name.trim() && ok}
        </Field>

        <Field icon={User}>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={64} required placeholder={L('Benutzername', 'Tên đăng nhập')} aria-label={L('Benutzername', 'Tên đăng nhập')} />
          {usernameOk && ok}
        </Field>

        <Field icon={Lock}>
          <input type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" required placeholder={L('Passwort', 'Mật khẩu')} aria-label={L('Passwort', 'Mật khẩu')} />
          <PasswordEye shown={show} toggle={() => setShow(v => !v)} />
        </Field>

        <Field icon={LockKeyhole}>
          <input type={show2 ? 'text' : 'password'} value={pw2} onChange={e => setPw2(e.target.value)} autoComplete="new-password" required placeholder={L('Passwort bestätigen', 'Xác nhận mật khẩu')} aria-label={L('Passwort bestätigen', 'Xác nhận mật khẩu')} />
          <PasswordEye shown={show2} toggle={() => setShow2(v => !v)} />
          {match && ok}
        </Field>
        {pw2 && (
          <p role="status" className={`adv-match ${match ? '' : 'is-wrong'}`}>
            {match ? L('Passwörter stimmen überein', 'Mật khẩu khớp') : L('Passwörter stimmen nicht überein', 'Mật khẩu không khớp')}
          </p>
        )}

        <label className="adv-consent">
          <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
          <span>{L('Ich stimme den ', 'Tôi đồng ý với ')}<a href="#">{L('Nutzungsbedingungen', 'Điều khoản sử dụng')}</a>{L(' und der ', ' và ')}<Link to="/privacy">{L('Datenschutzerklärung', 'Chính sách bảo mật')}</Link>{L(' zu', '')}</span>
        </label>

        <p role="status" className="adv-missing">{hint}</p>
        {error && <p role="alert" className="adv-error">{error}</p>}
        <GoldButton type="submit" disabled={!canSubmit} busy={busy}>{guest ? L('Fortschritt sichern', 'Lưu tiến trình', 'Save my progress') : L('90-Tage-Reise starten', 'Bắt đầu hành trình 90 ngày')}</GoldButton>
        <GoogleButton onError={setError} blocked={agree ? '' : L('Setze zuerst das Häkchen bei den Nutzungsbedingungen.', 'Bạn tích đồng ý điều khoản trước nhé.', 'Please tick the terms first.')} />
      </form>

      <Link to={`/login${location.search}`} className="adv-link">
        {L('Schon ein Konto?', 'Đã có tài khoản?', 'Already have an account?')} <u>{L('Zum Login', 'Vào đăng nhập', 'Go to login')}</u>
      </Link>
    </IslandScene>
  )
}

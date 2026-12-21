import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoldButton } from '../../components/Adventure'
import { InkLock, InkLocks, InkPerson, InkTag, InkTick } from '../../components/inkIcons'
import { VestibuMotion } from '../../components/VestibuMotion'
import { PROGRAM_DAYS } from '../../data/program'
import { L } from '../../lib/i18n'
import { loadProfile } from '../../lib/profile'
import { useCompleted } from '../../lib/progress'
import { afterSignIn, signUp } from '../../services/auth'
import { AuthPage, InkField, PasswordField } from './AuthParts'
import { GoogleButton } from './GoogleButton'

const ok = <InkTick className="au-ok" />
/** What was written, while people read the privacy policy and come back. Never the password. */
let draft = { name: '', username: '', agree: false }

/** A travel pass that fills in while people write; the stamp lands when everything is there. */
export default function SignUp() {
  const navigate = useNavigate()
  const { completed } = useCompleted()
  const [name, setName] = useState(draft.name)
  const [username, setUsername] = useState(draft.username)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [agree, setAgree] = useState(draft.agree)
  useEffect(() => { draft = { name, username, agree } }, [name, username, agree])

  const usernameOk = username.trim().length > 0 && username.trim().length <= 64
  const match = pw2.length > 0 && pw === pw2
  const wrong = !pw.startsWith(pw2)
  const canSubmit = Boolean(name.trim() && usernameOk && pw.length > 0 && match && agree)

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
    draft = { name: '', username: '', agree: false }
    navigate(next.to, { replace: true })
  }

  // Guests come here to keep what they have already done.
  const [guest] = useState(() => Boolean(loadProfile()?.gameOnboarded))
  const days = completed.length

  return <AuthPage className="au-pass" onBack={guest ? () => navigate('/', { replace: true }) : undefined}>
    <h1>{guest ? L('Sichere deine Reise!', 'Lưu hành trình của bạn!', 'Save your journey!') : L('Erstelle dein Konto!', 'Tạo tài khoản của bạn!')}</h1>

    <form onSubmit={submit} className="au-form">
      <div className="au-card">
        <span className="st-tag" aria-hidden="true">{L('Reisepass', 'Hộ chiếu', 'Travel pass')}</span>
        <div className="au-id" aria-hidden="true">
          <div className="au-photo"><VestibuMotion act="wave" /></div>
          <dl>
            <div><dt>{L('Name', 'Tên', 'Name')}</dt><dd>{name}</dd></div>
            <div><dt>{L('Mit dabei', 'Đi cùng', 'With')}</dt><dd>Vestibu</dd></div>
            <div>{guest && days
              ? <><dt>{L('Geschafft', 'Đã tập', 'Done')}</dt><dd>{days} {days === 1 ? L('Tag', 'ngày', 'day') : L('Tage', 'ngày', 'days')}</dd></>
              : <><dt>{L('Ziel', 'Đích đến', 'Going to')}</dt><dd>{L('Tag', 'Ngày', 'Day')} {PROGRAM_DAYS}</dd></>}</div>
          </dl>
          {canSubmit && <svg className="au-stamp" viewBox="0 0 64 64" fill="none" stroke="#a8401f"><circle cx="32" cy="32" r="29" strokeWidth="3" /><circle cx="32" cy="32" r="23.500" strokeWidth="1.600" strokeDasharray="3 3" /><path d="M20 33Q26 37 29 43Q34 28 45 21" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
        </div>

        <InkField icon={<InkPerson />} label={L('Vollständiger Name', 'Họ và tên')} value={name} onChange={setName} autoComplete="name" enterKeyHint="next" end={name.trim() && ok} />
        <InkField icon={<InkTag />} label={L('Benutzername', 'Tên đăng nhập')} value={username} onChange={setUsername} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={64} enterKeyHint="next" end={usernameOk && ok} />
        <PasswordField icon={<InkLock />} label={L('Passwort', 'Mật khẩu')} value={pw} onChange={setPw} autoComplete="new-password" enterKeyHint="next" />
        <PasswordField icon={<InkLocks />} label={wrong ? L('Passwörter stimmen nicht überein', 'Mật khẩu không khớp') : L('Passwort bestätigen', 'Xác nhận mật khẩu')} wrong={wrong} value={pw2} onChange={setPw2} autoComplete="new-password" enterKeyHint="done" end={match && ok} />
      </div>
      <p role="status" className="sr-only">{match ? L('Passwörter stimmen überein', 'Mật khẩu khớp') : wrong ? L('Passwörter stimmen nicht überein', 'Mật khẩu không khớp') : ''}</p>

      <label className="au-consent">
        <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
        <span>{L('Ich stimme den ', 'Tôi đồng ý với ')}<a href="#">{L('Nutzungsbedingungen', 'Điều khoản sử dụng')}</a>{L(' und der ', ' và ')}<Link to="/privacy">{L('Datenschutzerklärung', 'Chính sách bảo mật')}</Link>{L(' zu', '')}</span>
      </label>

      {error ? <p role="alert" className="au-error">{error}</p> : <p role="status" className="au-missing">{hint}</p>}
      <GoldButton type="submit" next disabled={!canSubmit} busy={busy}>{guest ? L('Fortschritt sichern', 'Lưu tiến trình', 'Save my progress') : L('90-Tage-Reise starten', 'Bắt đầu hành trình 90 ngày')}</GoldButton>
      <GoogleButton onError={setError} blocked={agree ? '' : L('Setze zuerst das Häkchen bei den Nutzungsbedingungen.', 'Bạn tích đồng ý điều khoản trước nhé.', 'Please tick the terms first.')} />
    </form>

    <Link to={`/login${location.search}`} className="au-link">
      {L('Schon ein Konto?', 'Đã có tài khoản?', 'Already have an account?')} <u>{L('Zum Login', 'Vào đăng nhập', 'Go to login')}</u>
    </Link>
  </AuthPage>
}

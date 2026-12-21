import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoldButton } from '../../components/Adventure'
import { InkLock, InkTag } from '../../components/inkIcons'
import { VestibuMotion } from '../../components/VestibuMotion'
import { L } from '../../lib/i18n'
import { loadProfile } from '../../lib/profile'
import { afterSignIn, signIn } from '../../services/auth'
import { AuthPage, InkField, PasswordField } from './AuthParts'
import { GoogleButton } from './GoogleButton'

/** Vestibu waves from behind the sheet; while the password is typed he keeps it secret: "psst". */
export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [secret, setSecret] = useState(false)

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const res = await signIn(username, password)
    const next = res.ok ? await afterSignIn(location.search) : res
    setBusy(false)
    if (!next.ok) return setError(next.error)
    navigate(next.to, { replace: true })
  }

  // Guests come here from inside the app; everyone else may start without an account.
  const guest = Boolean(loadProfile()?.gameOnboarded)
  const toSignUp = guest || new URLSearchParams(location.search).has('invite')

  return <AuthPage onBack={guest ? () => navigate('/profile', { replace: true }) : undefined}>
    <h1 className="adv-bubble au-hi">{L('Willkommen zurück!', 'Chào mừng bạn quay lại!')}</h1>
    <div className="au-stage"><VestibuMotion act={secret ? 'quiet' : 'wave'} canvas={[20, -16, 440, 420]} /></div>

    <form onSubmit={submit} className="au-form">
      <div className="st-list">
        <InkField icon={<InkTag />} label={L('Benutzername', 'Tên đăng nhập')} value={username} onChange={setUsername} autoComplete="username" autoCapitalize="none" spellCheck={false} enterKeyHint="next" />
        <PasswordField icon={<InkLock />} label={L('Passwort', 'Mật khẩu')} value={password} onChange={setPassword} autoComplete="current-password" enterKeyHint="go" onFocus={() => setSecret(true)} onBlur={() => setSecret(false)} />
      </div>
      {error && <p role="alert" className="au-error">{error}</p>}
      <GoldButton type="submit" next busy={busy}>{busy ? L('Einen Moment…', 'Chờ chút nhé…', 'One moment…') : L('Los geht’s!', 'Vào thôi!', 'Let’s go!')}</GoldButton>
      <GoogleButton onError={setError} note />
    </form>

    <Link to={toSignUp ? `/signup${location.search}` : '/'} className="au-link">
      {toSignUp ? L('Noch kein Konto?', 'Chưa có tài khoản?', 'No account yet?') : L('Neu hier?', 'Bạn mới đến?', 'New here?')} <u>{toSignUp ? L('Konto erstellen', 'Tạo tài khoản', 'Create an account') : L('Einfach loslegen', 'Bắt đầu ngay', 'Just start')}</u>
    </Link>
  </AuthPage>
}

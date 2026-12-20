import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadProfile } from '../../lib/profile'
import { afterSignIn, signIn } from '../../services/auth'
import { Eye, EyeOff, Lock, User, X } from 'lucide-react'
import { GoogleButton } from './GoogleButton'
import { Brand, Field, GoldButton, IslandScene, pose } from '../../components/Adventure'
import { L } from '../../lib/i18n'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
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

  return (
    <IslandScene compact={guest} onBack={guest ? () => navigate('/profile', { replace: true }) : undefined}>
      <Brand />
      <img src={pose('wave')} alt="Vestibu" className="adv-hero" />
      <h1 className="adv-bubble">{L('Willkommen zurück!', 'Chào mừng bạn quay lại!')}</h1>

      <form onSubmit={submit} className="adv-form">
        <Field icon={User}>
          <input
            type="text"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder={L('Benutzername', 'Tên đăng nhập')}
            aria-label={L('Benutzername', 'Tên đăng nhập')}
          />
          {username && (
            <button type="button" aria-label={L('Benutzername löschen', 'Xóa tên đăng nhập')} onClick={() => setUsername('')}>
              <X size={20} strokeWidth={2.6} aria-hidden />
            </button>
          )}
        </Field>

        <Field icon={Lock}>
          <input
            id="pw"
            type={showPw ? 'text' : 'password'}
            required
            autoComplete="current-password"
            placeholder={L('Passwort', 'Mật khẩu')}
            aria-label={L('Passwort', 'Mật khẩu')}
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <button type="button" aria-label={showPw ? L('Passwort verbergen', 'Ẩn mật khẩu') : L('Passwort anzeigen', 'Hiện mật khẩu')} onClick={() => setShowPw(v => !v)}>
            {showPw ? <EyeOff size={22} strokeWidth={2.4} aria-hidden /> : <Eye size={22} strokeWidth={2.4} aria-hidden />}
          </button>
        </Field>

        {error && <p role="alert" className="adv-error">{error}</p>}
        <GoldButton type="submit" busy={busy}>
          {busy ? L('Einen Moment…', 'Chờ chút nhé…', 'One moment…') : L('Los geht’s!', 'Vào thôi!', 'Let’s go!')}
        </GoldButton>
        <GoogleButton onError={setError} note />
      </form>

      <Link to={toSignUp ? `/signup${location.search}` : '/'} className="adv-link">
        {toSignUp ? L('Noch kein Konto?', 'Chưa có tài khoản?', 'No account yet?') : L('Neu hier?', 'Bạn mới đến?', 'New here?')} <u>{toSignUp ? L('Konto erstellen', 'Tạo tài khoản', 'Create an account') : L('Einfach loslegen', 'Bắt đầu ngay', 'Just start')}</u>
      </Link>
    </IslandScene>
  )
}

import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadProfile } from '../../lib/profile'
import { signIn } from '../../services/auth'
import { api } from '../../lib/api'
import AuthTabs from './AuthTabs'
import icClear from '../../assets/auth/l-clear.svg'
import icEye from '../../assets/auth/eye.svg'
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
    setBusy(false)
    if (!res.ok) return setError(res.error)
    const invite = new URLSearchParams(location.search).get('invite')
    if (invite) { try { await api('redeem', { method: 'POST', body: { code: invite } }) } catch (e) { return setError(e instanceof Error ? e.message : L('Einladung konnte nicht eingelöst werden', 'Không thể dùng mã mời')) } }
    const profile = loadProfile()
    navigate(profile?.role === 'admin' ? '/admin' : !profile?.gameOnboarded ? '/onboarding' : profile?.checks?.start || profile?.checkPostponed ? '/' : '/check/start', { replace: true })
  }

  return (
    <div className="auth-page stagger">
      <section className="auth-hero">
        <img src="/vestibu/wave-cut.webp" alt="Vestibu" className="auth-hero-art" />
        <h1 className="auth-title">{L('Willkommen zurück!', 'Chào mừng bạn quay lại!')}</h1>
      </section>
      <AuthTabs active="signin" />

      <form onSubmit={submit} className="auth-form">
        <div className="flex flex-col gap-1.5">
          <span className="relative">
            <input
              type="text"
              required
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder={L('Benutzername', 'Tên đăng nhập')} aria-label={L('Benutzername', 'Tên đăng nhập')}
              className="auth-in"
            />
            {username && (
              <button type="button" aria-label={L('Benutzername löschen', 'Xóa tên đăng nhập')} onClick={() => setUsername('')} className="absolute top-1/2 right-3.5 -translate-y-1/2 p-1">
                <img src={icClear} alt="" className="size-[15px]" />
              </button>
            )}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="relative">
            <input
              id="pw"
              type={showPw ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder={L('Passwort', 'Mật khẩu')}
              aria-label={L('Passwort', 'Mật khẩu')}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="auth-in"
            />
            <button type="button" aria-label={showPw ? L('Passwort verbergen', 'Ẩn mật khẩu') : L('Passwort anzeigen', 'Hiện mật khẩu')} onClick={() => setShowPw(v => !v)} className="absolute top-1/2 right-3.5 -translate-y-1/2 p-1">
              <img src={icEye} alt="" style={{ width: 18.333, height: 12.5 }} />
            </button>
          </span>
        </div>


        {error && <p role="alert" className="text-sm text-[#ba1a1a]">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="auth-btn"
        >
          {busy && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {busy ? L('Anmelden…', 'Đang đăng nhập…') : L('Anmelden', 'Đăng nhập')}
        </button>

      </form>
    </div>
  )
}

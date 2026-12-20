import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { Brand, Field, GoldButton, IslandScene, pose } from '../components/Adventure'
import { api } from '../lib/api'
import { L } from '../lib/i18n'
import { hasAccount, loadProfile } from '../lib/profile'
import { pullUser } from '../services/remote'

// Accounts without access enter their invitation code here. Same look as the login.
export default function Activate() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      await api('redeem', { method: 'POST', body: { code } })
      if (!await pullUser()) throw new Error(L('Konto konnte nicht geladen werden. Bitte melde dich erneut an.', 'Không tải được tài khoản. Vui lòng đăng nhập lại.'))
      navigate(!loadProfile()?.gameOnboarded ? '/onboarding' : '/', { replace: true })
    } catch (e) { setError(e instanceof Error ? e.message : L('Aktivierung fehlgeschlagen', 'Kích hoạt không thành công')) }
    finally { setBusy(false) }
  }
  // A code belongs to an account, so guests create or open one first.
  if (!hasAccount()) return <IslandScene onBack={() => navigate('/', { replace: true })}>
    <Brand />
    <img src={pose('cheer')} alt="Vestibu" className="adv-hero" />
    <h1 className="adv-bubble">{L('Der kostenlose Teil ist geschafft!', 'Bạn đã tập xong phần miễn phí!', 'You’ve finished the free part!')}</h1>
    <div className="adv-form">
      <p className="adv-hint">{L('Hast du einen Einladungscode? Mit einem Konto kannst du ihn einlösen und weiterüben.', 'Bạn có mã kích hoạt? Tạo tài khoản để dùng mã và tập tiếp.', 'Do you have an invitation code? Create an account to use it and keep going.')}</p>
      <GoldButton onClick={() => navigate('/signup')}>{L('Konto erstellen', 'Tạo tài khoản', 'Create an account')}</GoldButton>
    </div>
    <Link to="/login" className="adv-link"><u>{L('Ich habe schon ein Konto', 'Tôi đã có tài khoản')}</u></Link>
  </IslandScene>
  return <IslandScene>
    <Brand />
    <img src={pose('wave')} alt="Vestibu" className="adv-hero" />
    <h1 className="adv-bubble">{L('Einladungscode eingeben', 'Nhập mã kích hoạt')}</h1>
    <form onSubmit={submit} className="adv-form">
      <Field icon={KeyRound}><input aria-label={L('Einladungscode', 'Mã kích hoạt')} placeholder="XXXX-XXXX-XXXX" value={code} onChange={e => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} required maxLength={100} style={{ textTransform: 'uppercase', letterSpacing: '.06em' }} /></Field>
      {error && <p role="alert" className="adv-error">{error}</p>}
      <GoldButton type="submit" busy={busy} disabled={!code.trim()}>{L('Aktivieren', 'Kích hoạt')}</GoldButton>
    </form>
    <Link to="/profile" className="adv-link"><u>{L('Konto', 'Tài khoản')}</u></Link>
  </IslandScene>
}

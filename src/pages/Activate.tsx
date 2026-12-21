import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoldButton } from '../components/Adventure'
import { InFront, Place } from '../components/storyProps'
import { VestibuMotion } from '../components/VestibuMotion'
import { FREE_DAYS, PROGRAM_DAYS } from '../data/program'
import { api } from '../lib/api'
import { L } from '../lib/i18n'
import { hasAccount, loadProfile } from '../lib/profile'
import { useCompleted } from '../lib/progress'
import { pullUser } from '../services/remote'
import { AuthPage, AuthStage } from './auth/AuthParts'

/** The way so far: ticked days, then the dashed rest up to the treasure on day 90. */
function Way({ done }: { done: number }) {
  const ticks = Math.max(1, Math.min(3, done))
  const line = { stroke: '#50200a', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return <svg viewBox="0 0 330 74" className="au-way" aria-hidden="true" fill="none">
    <path d="M22 34C52 22 84 46 118 33C160 17 196 52 236 34C258 25 272 25 288 29" stroke="#d2a565" strokeWidth="4.500" strokeDasharray="1 11" strokeLinecap="round" />
    {[[22, 33], [66, 34], [110, 35]].slice(0, ticks).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r="16" fill="#ffc53d" {...line} /><path d="M-6.500 .5-1.500 5.500 7-5" {...line} strokeWidth={3.600} /></g>)}
    <path d="M296 18 316 38M317 17 295 39" stroke="#50200a" strokeWidth="11" strokeLinecap="round" /><path d="M296 18 316 38M317 17 295 39" stroke="#e4613f" strokeWidth="6" strokeLinecap="round" />
    <g textAnchor="middle" fill="#50200a" style={{ font: '700 15px "Grandstander","Nunito",sans-serif' }}>
      <text x={[22, 44, 66][ticks - 1]} y="69">{done} {done === 1 ? L('Tag', 'ngày', 'day') : L('Tage', 'ngày', 'days')}</text><text x="302" y="69">{L('Tag', 'Ngày', 'Day')} {PROGRAM_DAYS}</text>
    </g>
  </svg>
}

/** After the free days. A code belongs to an account, so guests create or open one first; accounts without access enter their code. */
export default function Activate() {
  const navigate = useNavigate()
  const { completed } = useCompleted()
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

  const days = completed.length || FREE_DAYS
  if (!hasAccount()) return <AuthPage className="au-end" onBack={() => navigate('/', { replace: true })}>
    <div className="adv-scene is-place"><div className="adv-study"><Place name="path" /><VestibuMotion act="march"><InFront name="path" /></VestibuMotion></div></div>
    <h1>{L('Der kostenlose Teil ist geschafft!', 'Bạn đã tập xong phần miễn phí!', 'You’ve finished the free part!')}</h1>
    <Way done={days} />
    <p className="au-text">{L('Hast du einen Einladungscode? Mit einem Konto kannst du ihn einlösen und weiterüben.', 'Bạn có mã kích hoạt? Tạo tài khoản để dùng mã và tập tiếp.', 'Do you have an invitation code? Create an account to use it and keep going.')}</p>
    <GoldButton next onClick={() => navigate('/signup')}>{L('Konto erstellen', 'Tạo tài khoản', 'Create an account')}</GoldButton>
    <Link to="/login" className="au-link"><u>{L('Ich habe schon ein Konto', 'Tôi đã có tài khoản')}</u></Link>
  </AuthPage>

  return <AuthPage>
    <i className="au-low" />
    <AuthStage act="stroll" />
    <form onSubmit={submit} className="au-form au-high">
      <div className="au-ticket">
        <h1>{L('Einladungscode eingeben', 'Nhập mã kích hoạt')}</h1>
        <label><input aria-label={L('Einladungscode', 'Mã kích hoạt')} placeholder="XXXX-XXXX-XXXX" value={code} onChange={e => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" required maxLength={100} /></label>
      </div>
      {error && <p role="alert" className="au-error">{error}</p>}
      <GoldButton type="submit" next busy={busy} disabled={!code.trim()}>{L('Aktivieren', 'Kích hoạt')}</GoldButton>
    </form>
    <Link to="/profile" className="au-link is-last"><u>{L('Konto', 'Tài khoản')}</u></Link>
  </AuthPage>
}

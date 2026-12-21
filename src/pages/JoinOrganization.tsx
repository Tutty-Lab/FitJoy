import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { GoldButton } from '../components/Adventure'
import { api } from '../lib/api'
import { L, locale } from '../lib/i18n'
import { AuthPage, AuthStage, Dots } from './auth/AuthParts'

type Invite = { organization: { id: string; name: string }; validUntil: string }

/** Landing page of an organisation's invitation link: Vestibu holds up the invitation. */
export default function JoinOrganization() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const [invite, setInvite] = useState<Invite>()
  const [error, setError] = useState('')
  useEffect(() => { if (code) api<Invite>('invites?code=' + encodeURIComponent(code)).then(setInvite).catch(e => setError(e.message)) }, [code])
  const to = (path: string) => navigate(`/${path}?invite=${encodeURIComponent(code)}`)
  return <AuthPage>
    <i className="au-low" />
    {error ? <AuthStage act="stand" face="head-ponder" wide /> : <AuthStage act={invite ? 'wave' : 'think'} />}
    <div className="au-form au-high">
      <div className="au-card au-sheet" aria-live="polite">
        <span className="st-tag" aria-hidden="true">{L('Einladung', 'Lời mời', 'Invitation')}</span>
        {error ? <h1>{L('Einladung nicht verfügbar', 'Lời mời không khả dụng')}</h1>
          : !invite ? <><h1>{L('Einladung wird geprüft…', 'Đang kiểm tra lời mời…')}</h1><Dots /></>
          : <><h1><span className="au-from">{L('Beitreten:', 'Tham gia:')} </span>{invite.organization.name}</h1>
            <p>{L('Dein Zugang ist an dein Konto gebunden und funktioniert auf allen Geräten.', 'Quyền truy cập gắn với tài khoản và dùng được trên mọi thiết bị.')} <b>{L('Zugang bis', 'Truy cập đến')} {new Date(invite.validUntil).toLocaleDateString(locale)}.</b></p></>}
      </div>
      {error && <><p role="alert" className="au-error">{error}</p><GoldButton next onClick={() => navigate('/login')}>{L('Anmelden', 'Đăng nhập')}</GoldButton></>}
      {invite && !error && <>
        <GoldButton next onClick={() => to('signup')}>{L('Konto erstellen', 'Tạo tài khoản')}</GoldButton>
        <button type="button" className="st-link" onClick={() => to('login')}>{L('Ich habe schon ein Konto', 'Tôi đã có tài khoản')}</button>
      </>}
    </div>
  </AuthPage>
}

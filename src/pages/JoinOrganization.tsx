import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Brand, GoldButton, IslandScene, Plain, pose } from '../components/Adventure'
import { api } from '../lib/api'
import { L, locale } from '../lib/i18n'

type Invite = { organization: { id: string; name: string }; validUntil: string }

/** Landing page of an organisation's invitation link. */
export default function JoinOrganization() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const [invite, setInvite] = useState<Invite>()
  const [error, setError] = useState('')
  useEffect(() => { if (code) api<Invite>('invites?code=' + encodeURIComponent(code)).then(setInvite).catch(e => setError(e.message)) }, [code])
  const to = (path: string) => navigate(`/${path}?invite=${encodeURIComponent(code)}`)
  return <IslandScene>
    <Brand />
    <img src={pose(error ? 'arms' : 'wave')} alt="Vestibu" className="adv-hero" />
    <h1 className="adv-bubble">{error ? L('Einladung nicht verfügbar', 'Lời mời không khả dụng') : invite ? <>{L('Beitreten:', 'Tham gia:')} {invite.organization.name}</> : L('Einladung wird geprüft…', 'Đang kiểm tra lời mời…')}</h1>
    <div className="adv-form">
      {error && <><p role="alert" className="adv-error">{error}</p><GoldButton onClick={() => navigate('/login')}>{L('Anmelden', 'Đăng nhập')}</GoldButton></>}
      {invite && !error && <>
        <p className="adv-hint">{L('Dein Zugang ist an dein Konto gebunden und funktioniert auf allen Geräten.', 'Quyền truy cập gắn với tài khoản và dùng được trên mọi thiết bị.')} {L('Zugang bis', 'Truy cập đến')} {new Date(invite.validUntil).toLocaleDateString(locale)}.</p>
        <GoldButton onClick={() => to('signup')}>{L('Konto erstellen', 'Tạo tài khoản')}</GoldButton>
        <Plain onClick={() => to('login')}>{L('Ich habe schon ein Konto', 'Tôi đã có tài khoản')}</Plain>
      </>}
    </div>
  </IslandScene>
}

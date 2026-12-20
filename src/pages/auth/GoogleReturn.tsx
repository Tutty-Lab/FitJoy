import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Brand, GoldButton, IslandScene, pose } from '../../components/Adventure'
import { L } from '../../lib/i18n'
import { afterSignIn } from '../../services/auth'
import { finishGoogle } from '../../services/google'

/** Google sends people back here (/auth/google). */
export default function GoogleReturn() {
  const navigate = useNavigate()
  const [failed, setFailed] = useState<{ error: string; search: string }>()
  useEffect(() => {
    let gone = false
    finishGoogle().then(async r => {
      const next = r.ok ? await afterSignIn(r.search) : r
      if (gone) return
      if (next.ok) navigate(next.to, { replace: true })
      else if (!next.error) navigate(`/login${r.search}`, { replace: true }) // cancelled at Google
      else setFailed({ error: next.error, search: r.search })
    })
    return () => { gone = true }
  }, [navigate])
  return (
    <IslandScene>
      <Brand />
      <img src={pose(failed ? 'arms' : 'wave')} alt="Vestibu" className="adv-hero" />
      <h1 className="adv-bubble">{failed ? L('Das hat nicht geklappt', 'Chưa đăng nhập được', 'That did not work') : L('Einen Moment…', 'Chờ chút nhé…', 'One moment…')}</h1>
      {failed && <div className="adv-form">
        <p role="alert" className="adv-error">{failed.error}</p>
        <GoldButton onClick={() => navigate(`/login${failed.search}`, { replace: true })}>{L('Zum Login', 'Vào đăng nhập', 'Go to login')}</GoldButton>
      </div>}
    </IslandScene>
  )
}

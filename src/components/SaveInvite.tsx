import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SESSIONS_PER_DAY } from '../data/program'
import { L } from '../lib/i18n'
import { hasAccount, loadProfile, saveProfile } from '../lib/profile'
import { heartsTotal, sessionsDone, useCompleted } from '../lib/progress'
import { GoldButton, Plain, pose, Sheet } from './Adventure'

/** Offers guests to save their progress in an account: after the first day and once more after a week. Never required. */
export function SaveInvite() {
  const navigate = useNavigate()
  const { completed } = useCompleted()
  const days = completed.length
  const due = days >= 7 ? 7 : days >= 2 || (days === 1 && sessionsDone(completed[0]) >= SESSIONS_PER_DAY) ? 1 : 0
  const [open, setOpen] = useState(() => !hasAccount() && due > (loadProfile()?.saveAsked ?? 0))
  if (!open) return null
  const close = () => { saveProfile({ saveAsked: due }); setOpen(false) }
  const hearts = heartsTotal()
  return <Sheet title={L('Deine Reise sichern?', 'Lưu hành trình của bạn?', 'Save your journey?')} onClose={close}>
    <img src={pose('cheer')} alt="" className="adv-sheet-hero" />
    <p>{L(`Du hast schon ${days === 1 ? 'einen Tag' : `${days} Tage`} geübt und ${hearts} Herzen gesammelt. Mit einem Konto bleibt alles erhalten, auch auf einem neuen Handy.`, `Bạn đã tập ${days} ngày và có ${hearts} trái tim. Có tài khoản thì đổi điện thoại vẫn còn nguyên.`, `You’ve practised ${days === 1 ? 'one day' : `${days} days`} and collected ${hearts} hearts. With an account you keep everything, even on a new phone.`)}</p>
    <GoldButton onClick={() => { close(); navigate('/signup') }}>{L('Fortschritt sichern', 'Lưu tiến trình', 'Save my progress')}</GoldButton>
    <Plain onClick={close}>{L('Später', 'Để sau', 'Later')}</Plain>
  </Sheet>
}

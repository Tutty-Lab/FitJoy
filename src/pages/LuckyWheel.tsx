import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { IconType } from 'react-icons'
import { GiRun, GiBodyBalance, GiEyeball, GiMeditation } from 'react-icons/gi'
import { useCompleted } from '../lib/progress'
import { bonusesUpTo, categoryLabel, PRACTICE_SECONDS, type BonusCategory, type BonusExercise } from '../data/program'
import { loadProfile, saveProfile } from '../lib/profile'
import { playGameSound, unlockGameAudio } from '../lib/gameAudio'
import { L } from '../lib/i18n'

const XP_SPIN = 5
// A lucky spin unlocks on each weekly milestone and at every 30-day mark.
export const isMilestone = (day: number) => day % 7 === 0 || day % 30 === 0
// The earliest reached milestone the user has not spun yet, or null.
export function pendingSpin(current: number, spins: number[] = []): number | null {
  for (let d = 7; d <= current; d++) if (isMilestone(d) && !spins.includes(d)) return d
  return null
}
const nextMilestone = (current: number) => { for (let d = current + 1; d <= 90; d++) if (isMilestone(d)) return d; return null }

const SEG = ['#13707e', '#48c5ad', '#f6b73c', '#2a4a9e', '#7a3aa0', '#c2410c']
// Each bonus category gets a friendly vector icon on the wheel instead of its name.
const CAT_ICON: Record<BonusCategory, IconType> = { Gleichgewicht: GiBodyBalance, Wahrnehmung: GiEyeball, Entspannung: GiMeditation, Bewegung: GiRun, Ergänzung: GiBodyBalance }

export default function LuckyWheel() {
  const navigate = useNavigate()
  const { current } = useCompleted()
  const spins = loadProfile()?.spins ?? []
  const milestone = pendingSpin(current, spins)
  // Six distinct bonus exercises drawn from everything unlocked so far.
  const wheel = useMemo(() => {
    const pool = bonusesUpTo(current)
    if (!pool.length) return [] as BonusExercise[]
    const shuffled = [...pool].sort(() => Math.random() - 0.5)
    const out: BonusExercise[] = []
    for (let i = 0; out.length < 6; i++) out.push(shuffled[i % shuffled.length])
    return out
  }, [current])
  const [rot, setRot] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [won, setWon] = useState<BonusExercise | null>(null)

  if (won) return <div className="lucky-reward-ov">
    <div className="lucky-reward-card">
      <img className="chest" src={`${import.meta.env.BASE_URL}rewards/chest-open.webp`} alt="" draggable={false} />
      <h2>{won.titel}</h2>
      <p className="anl">{won.anleitung}</p>
      <button type="button" className="lucky-go" onClick={() => current >= 1 ? navigate(`/workouts/${current}`, { state: { bonus: won } }) : navigate('/')}>
        {L('Übung starten', 'Bắt đầu tập')} · {PRACTICE_SECONDS} {L('Sekunden', 'giây')}
      </button>
      <Link to="/" className="lucky-later">{L('Später', 'Để sau')}</Link>
    </div>
  </div>

  if (milestone === null || wheel.length === 0) return <Locked current={current} />

  const n = wheel.length, step = 360 / n
  const grad = `conic-gradient(${wheel.map((_, i) => `${SEG[i % SEG.length]} ${i * step}deg ${(i + 1) * step}deg`).join(',')})`
  const chime = (k: 'tap' | 'success') => { if (loadProfile()?.chime ?? true) playGameSound(k) }

  const spin = () => {
    if (spinning || won) return
    unlockGameAudio(); chime('tap'); setSpinning(true)
    const pick = Math.floor(Math.random() * n)
    const target = 360 * 5 + (360 - (pick * step + step / 2))
    setRot(r => r + target - (r % 360))
    setTimeout(() => {
      const prize = wheel[pick]
      const p = loadProfile()
      saveProfile({ xp: (p?.xp ?? 0) + XP_SPIN, spins: [...new Set([...(p?.spins ?? []), milestone])] })
      chime('success'); playGameSound('sparkle')
      setWon(prize); setSpinning(false)
    }, 4700)
  }

  return <div className="lucky-page">
    <header className="lucky-top">
      <Link to="/" className="lucky-close" aria-label={L('Zurück zur Karte', 'Về bản đồ')}>✕</Link>
    </header>
    <h1 className="lucky-title">{L('Glücksrad', 'Vòng quay may mắn')}</h1>

    <div className="lucky-wheel-wrap">
      <div className="lucky-pointer" />
      <div className="lucky-wheel" style={{ background: grad, transform: `rotate(${rot}deg)` }}>
        {wheel.map((b, i) => {
          const Icon = CAT_ICON[b.kategorie ?? 'Bewegung']
          // conic-gradient measures angle from the top; CSS translate from the east. Offset 90° so each icon sits in its segment's centre.
          const a = i * step + step / 2 - 90
          return (
            <span key={i} className="lucky-label" style={{ transform: `rotate(${a}deg) translate(96px) rotate(${-a}deg)` }} title={categoryLabel(b.kategorie)} aria-label={categoryLabel(b.kategorie)}>
              <Icon aria-hidden />
            </span>
          )
        })}
      </div>
      <div className="lucky-cap"><img src={`${import.meta.env.BASE_URL}vestibu/sticker-bonus.webp`} alt="" draggable={false} /></div>
    </div>

    <button type="button" className="lucky-spin" onClick={spin} disabled={spinning}>
      {spinning ? L('Dreht…', 'Đang quay…') : L('DREHEN', 'QUAY NGAY')}
    </button>
  </div>
}

function Locked({ current }: { current: number }) {
  const next = nextMilestone(current)
  return <div className="lucky-page locked">
    <header className="lucky-top"><Link to="/" className="lucky-close" aria-label={L('Zurück', 'Quay lại')}>✕</Link></header>
    <img className="lucky-lock-mascot" src={`${import.meta.env.BASE_URL}vestibu/sticker-pause.webp`} alt="" draggable={false} />
    <h1 className="lucky-title">{L('Glücksrad', 'Vòng quay may mắn')}</h1>
    <p className="lucky-sub lucky-locked-text">
      {next
        ? L(`Das nächste Glücksrad öffnet an Tag ${next}. Bleib dran!`, `Vòng quay tiếp theo mở vào ngày ${next}. Cố lên nhé!`)
        : L('Du hast schon alle Glücksräder gedreht. Stark!', 'Bạn đã quay hết các vòng quay rồi. Tuyệt vời!')}
    </p>
    <Link to="/" className="lucky-spin as-link">{L('Zurück zur Karte', 'Về bản đồ')}</Link>
  </div>
}

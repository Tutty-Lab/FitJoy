import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './settings.css'
import { BackKey } from '../components/Adventure'
import { InkMoon, InkSun, InkSunrise } from '../components/inkIcons'
import { InkSwitch } from './Profile'
import { loadProfile, saveProfile } from '../lib/profile'
import { DEFAULT_TIMES, ensureNotificationPermission } from '../lib/reminders'
import { L } from '../lib/i18n'

const SLOTS = [
  { title: L('Morgens', 'Buổi sáng', 'Morning'), Icon: InkSunrise },
  { title: L('Mittags', 'Buổi trưa', 'Midday'), Icon: InkSun },
  { title: L('Abends', 'Buổi tối', 'Evening'), Icon: InkMoon },
]
const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'))
const MINUTES = Array.from({ length: 12 }, (_, m) => String(m * 5).padStart(2, '0'))

// Two big drop-downs (hour : minute) are easier to hit than the small native time field.
function TimePick({ label, value, disabled, onChange }: { label: string; value: string; disabled: boolean; onChange: (v: string) => void }) {
  const [h, m0] = value.split(':')
  const m = MINUTES.includes(m0) ? m0 : MINUTES[Math.round(Number(m0) / 5) % 12]
  return <div className="st-time">
    <select aria-label={`${L('Stunde', 'Giờ')} ${label}`} value={h} disabled={disabled} onChange={e => onChange(`${e.target.value}:${m}`)}>{HOURS.map(x => <option key={x}>{x}</option>)}</select>
    <b>:</b>
    <select aria-label={`${L('Minute', 'Phút')} ${label}`} value={m} disabled={disabled} onChange={e => onChange(`${h}:${e.target.value}`)}>{MINUTES.map(x => <option key={x}>{x}</option>)}</select>
  </div>
}

export default function Reminders() {
  const navigate = useNavigate()
  const p = loadProfile()
  const [times, setTimes] = useState<string[]>(p?.reminderTimes ?? DEFAULT_TIMES)
  const [on, setOn] = useState<boolean[]>(p?.reminders ?? [true, true, true])
  const [saved, setSaved] = useState(false)
  const update = (t: string[], o: boolean[]) => {
    if (o.some((v, i) => v && !on[i])) ensureNotificationPermission()
    setTimes(t); setOn(o); setSaved(true)
    saveProfile({ reminderTimes: t, reminders: o })
  }
  return <main className="adv-page is-flow is-ink st">
    <div className="adv-col">
      <header className="st-top"><BackKey onClick={() => navigate('/profile', { replace: true })} /><h1>{L('Erinnerungen', 'Giờ nhắc tập', 'Reminders')}</h1><span className="st-gap" /></header>
      <section className="st-hello">
        <div className="st-talk">
          <p className="st-tag">3 × 1 {L('Minute', 'phút', 'minute')}</p>
          <h2>{L('Wann passt es dir?', 'Lúc nào tiện cho bạn?', 'When suits you?')}</h2>
          <p>{L('Ich erinnere dich sanft an deine Minuten.', 'Mình sẽ nhắc bạn nhẹ nhàng mỗi lần đến giờ tập.', 'I’ll gently remind you of your minutes.')}</p>
        </div>
        <img src={`${import.meta.env.BASE_URL}vestibu/line/wave.webp`} alt="" draggable={false} />
      </section>
      <div className="st-slots">
        {SLOTS.map(({ title, Icon }, i) => <section key={title} className={`st-slot ${on[i] ? '' : 'is-off'}`}>
          <header><Icon /><h2>{title}</h2><InkSwitch label={`${L('Erinnerung', 'Nhắc', 'Reminder')} ${title}`} on={on[i]} onChange={() => update(times, on.map((v, j) => j === i ? !v : v))} /></header>
          <TimePick label={title} value={times[i]} disabled={!on[i]} onChange={v => update(times.map((t, j) => j === i ? v : t), on)} />
        </section>)}
      </div>
      <p className="st-note" role="status">{saved ? `✓ ${L('Gespeichert', 'Đã lưu', 'Saved')}` : L('Die Erinnerungen kommen, solange die App geöffnet ist.', 'Lời nhắc sẽ hiện khi ứng dụng đang mở.', 'Reminders appear while the app is open.')}</p>
    </div>
  </main>
}

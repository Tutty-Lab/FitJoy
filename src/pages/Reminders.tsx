import { useState } from 'react'
import { Switch } from '../components/shared'
import { loadProfile, saveProfile } from '../lib/profile'
import { DEFAULT_TIMES, ensureNotificationPermission } from '../lib/reminders'
import { L } from '../lib/i18n'

const Sun = () => <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true"><g stroke="#ff9600" strokeWidth="2.5" strokeLinecap="round">{[0,45,90,135,180,225,270,315].map(r=><line key={r} x1="12" y1="2.5" x2="12" y2="5" transform={`rotate(${r} 12 12)`} />)}</g><circle cx="12" cy="12" r="5" fill="#ffc800" /></svg>
const Noon = () => <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="#ff9600" /><circle cx="9.5" cy="9.5" r="2.5" fill="#fff" opacity=".6" /></svg>
const Moon = () => <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true"><path d="M15 3a9 9 0 1 0 6 13A7 7 0 0 1 15 3z" fill="#8b5cf6" /><circle cx="17" cy="6" r="1.2" fill="#ffc800" /></svg>

const slots = [
  { title: L('Morgens', 'Buổi sáng'), icon: <Sun />, bg: 'bg-[#fff1c2]' },
  { title: L('Mittags', 'Buổi trưa'), icon: <Noon />, bg: 'bg-[#ffe3cc]' },
  { title: L('Abends', 'Buổi tối'), icon: <Moon />, bg: 'bg-[#ece3ff]' },
]

const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'))
const MINUTES = Array.from({ length: 12 }, (_, m) => String(m * 5).padStart(2, '0'))

// Two big drop-downs (hour : minute) instead of the small native time field.
function TimePick({ label, value, disabled, onChange }: { label: string; value: string; disabled: boolean; onChange: (v: string) => void }) {
  const [h, m0] = value.split(':')
  const m = MINUTES.includes(m0) ? m0 : MINUTES[Math.round(Number(m0) / 5) % 12]
  return (
    <div className="rem-pick">
      <label className="rem-sel"><span className="sr-only">{L('Stunde', 'Giờ')} {label}</span>
        <select value={h} disabled={disabled} onChange={e => onChange(`${e.target.value}:${m}`)}>{HOURS.map(x => <option key={x}>{x}</option>)}</select>
      </label>
      <span className="rem-colon">:</span>
      <label className="rem-sel"><span className="sr-only">{L('Minute', 'Phút')} {label}</span>
        <select value={m} disabled={disabled} onChange={e => onChange(`${h}:${e.target.value}`)}>{MINUTES.map(x => <option key={x}>{x}</option>)}</select>
      </label>
    </div>
  )
}

export default function Reminders() {
  const p = loadProfile()
  const [times, setTimes] = useState<string[]>(p?.reminderTimes ?? DEFAULT_TIMES)
  const [on, setOn] = useState<boolean[]>(p?.reminders ?? [true, true, true])
  const [saved, setSaved] = useState(false)

  const update = (t: string[], o: boolean[]) => {
    setTimes(t)
    setOn(o)
    saveProfile({ reminderTimes: t, reminders: o })
    if (o.some((v,i)=>v&&!on[i])) ensureNotificationPermission()
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="stagger flex flex-col gap-5 px-4 pt-2 pb-8">
      <section className="set-hero">
        <img src="/vestibu/coach-character.webp" alt="" className="set-hero-art" />
        <div className="min-w-0">
          <p className="text-[19px] leading-6 font-extrabold text-white">{L('3 × 1 Minute am Tag', '3 lần × 1 phút mỗi ngày')}</p>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        {slots.map((s, i) => (
          <div key={s.title} className={`set-card rem-card ${on[i] ? '' : 'rem-off'}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span className={`set-ico ${s.bg}`}>{s.icon}</span>
                <span className="text-[17px] font-extrabold text-[#3c3c3c]">{s.title}</span>
              </span>
              <Switch label={`${L('Erinnerung', 'Nhắc')} ${s.title}`} on={on[i]} onChange={() => update(times, on.map((v, j) => (j === i ? !v : v)))} />
            </div>
            <TimePick label={s.title} value={times[i]} disabled={!on[i]} onChange={v => update(times.map((t, j) => (j === i ? v : t)), on)} />
          </div>
        ))}
      </div>

      <p aria-live="polite" className={`text-center text-[15px] font-extrabold text-[#58a700] ${saved ? '' : 'invisible'}`}>{L('Gespeichert', 'Đã lưu')} ✓</p>
    </div>
  )
}

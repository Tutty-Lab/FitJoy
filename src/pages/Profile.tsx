import LanguagePicker from '../components/LanguagePicker'
import { useCompleted } from '../lib/progress'
import { useState, type ReactNode } from 'react'
import { LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Switch } from '../components/shared'
import { loadProfile, saveProfile } from '../lib/profile'
import { signOutEverywhere } from '../services/auth'
import { applyTheme } from '../lib/theme'
import iGoal from '../assets/profile/i-goal.svg'
import iPhone from '../assets/profile/i-phone.svg'
import iSound from '../assets/profile/i-sound.svg'
import iMoon from '../assets/profile/i-moon.svg'
import iInfo from '../assets/profile/i-info.svg'
import iFlame from '../assets/profile/i-flame.svg'
import iStar from '../assets/profile/i-star.svg'
import iGallery from '../assets/profile/i-gallery.svg'
import { ChevronRight } from 'lucide-react'
import { L } from '../lib/i18n'

const Chevron = () => <ChevronRight aria-hidden="true" className="size-5 text-[#afafaf]" />

function Row({ icon, iconBg, title, right, to, onClick }: { icon: ReactNode; iconBg: string; title: string; right?: ReactNode; to?: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-4">
        <span className={`set-ico ${iconBg}`}>{icon}</span>
        <span className="min-w-0 truncate text-left text-[17px] leading-6 font-bold text-[#3c3c3c]">{title}</span>
      </span>
      {right ?? <Chevron />}
    </>
  )
  const cls = 'set-row'
  if (to) return <Link to={to} className={cls}>{body}</Link>
  if (onClick) return <button onClick={onClick} className={cls}>{body}</button>
  return <div className={cls}>{body}</div>
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="px-2 pb-2 text-[15px] leading-5 font-extrabold text-[#777]">{title}</h3>
      <div className="set-card">{children}</div>
    </section>
  )
}

export default function Profile() {
  const navigate = useNavigate()
  const { completed } = useCompleted()
  const done = completed.length
  const [p, setP] = useState(() => loadProfile())

  const toggle = (key: 'pushAlerts' | 'chime' | 'darkMode', fallback: boolean) => {
    const next = !(p?.[key] ?? fallback)
    if (key === 'pushAlerts' && next && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
    setP(saveProfile({ [key]: next }))
    if (key === 'darkMode') applyTheme(next)
  }

  async function logout() {
    await signOutEverywhere()
    applyTheme(false)
    navigate('/login', { replace: true })
  }

  return (
    <div className="stagger flex flex-col gap-6 px-4 pt-2 pb-8">
      <section className="set-hero">
        <img src="/vestibu/wave-cut.webp" alt="" className="set-hero-art" />
        <div className="min-w-0">
          <p className="text-[22px] leading-7 font-extrabold text-white">{L('Einstellungen', 'Cài đặt')}</p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/25 px-3 py-1 text-[15px] font-extrabold text-white">
            <img src={iFlame} alt="" className="size-4" />{done}/90 {L('Tage', 'ngày')}
          </p>
        </div>
      </section>

      <Group title={L('Gleichgewicht', 'Thăng bằng')}>
        <Row to="/compare" icon={<img src={iGoal} alt="" className="size-5" />} iconBg="bg-[#d7ffb8]" title={L('Meine Ergebnisse', 'Kết quả của tôi')} />
        <Row to="/collection" icon={<img src={iGallery} alt="" className="size-5" />} iconBg="bg-[#fff1c2]" title={L('Meine Bildersammlung', 'Bộ sưu tập tranh')} />
        <Row to="/onboarding" icon={<img src={iStar} alt="" className="size-5" />} iconBg="bg-[#ddf4ff]" title={L('Einführung ansehen', 'Xem lại giới thiệu')} />
      </Group>

      <Group title={L('Benachrichtigungen', 'Thông báo')}>
        <Row to="/reminders" icon={<img src={iPhone} alt="" className="size-5" />} iconBg="bg-[#d7ffb8]" title={L('Erinnerungszeiten', 'Giờ nhắc tập')} />
        <Row
          icon={<img src={iPhone} alt="" className="size-5" />}
          iconBg="bg-[#ddf4ff]"
          title={L('Erinnerungen in der App', 'Nhắc khi mở ứng dụng')}
          right={<Switch label={L('Erinnerungen in der App', 'Nhắc khi mở ứng dụng')} on={p?.pushAlerts ?? true} onChange={() => toggle('pushAlerts', true)} />}
        />
        <Row
          icon={<img src={iSound} alt="" className="size-5" />}
          iconBg="bg-[#fff1c2]"
          title={L('Signalton', 'Âm báo')}
          right={<Switch label={L('Signalton', 'Âm báo')} on={p?.chime ?? true} onChange={() => toggle('chime', true)} />}
        />
      </Group>

      <Group title={L('App', 'Ứng dụng')}>
        <div className="set-row !block"><LanguagePicker /></div>
        <Row
          icon={<img src={iMoon} alt="" className="size-5" />}
          iconBg="bg-[#ece3ff]"
          title={L('Dunkelmodus', 'Chế độ tối')}
          right={<Switch label={L('Dunkelmodus', 'Chế độ tối')} on={p?.darkMode ?? false} onChange={() => toggle('darkMode', false)} />}
        />
        <Row to="/privacy" icon={<img src={iInfo} alt="" className="size-5" />} iconBg="bg-[#ddf4ff]" title={L('Datenschutz', 'Chính sách bảo mật')} />
      </Group>

      <button onClick={logout} className="set-logout">
        <LogOut aria-hidden="true" className="size-5" />{L('Abmelden', 'Đăng xuất')}
      </button>
    </div>
  )
}

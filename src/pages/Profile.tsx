import LanguagePicker from '../components/LanguagePicker'
import { useCompleted } from '../lib/progress'
import { useState, type ReactNode } from 'react'
import { LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Switch } from '../components/shared'
import { loadProfile, saveProfile } from '../lib/profile'
import { deleteAccount, signOutEverywhere } from '../services/auth'
import { applyTheme } from '../lib/theme'
import iGoal from '../assets/profile/i-goal.svg'
import iPhone from '../assets/profile/i-phone.svg'
import iSound from '../assets/profile/i-sound.svg'
import iMoon from '../assets/profile/i-moon.svg'
import iInfo from '../assets/profile/i-info.svg'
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
          <p className="text-[19px] leading-6 font-extrabold text-white">{L('Deine Reise', 'Hành trình của bạn')}</p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[15px] font-extrabold text-[#3c3c3c] shadow-[0_2px_0_#58a700]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="#ff9600"/><path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .3 1 .8 1.5 1.5 1.5 0-1.5-.5-2.5 0-3.5z" fill="#ffc800"/></svg>{done}/90 {L('Tage', 'ngày')}
          </p>
        </div>
      </section>

      <Group title={L('Gleichgewicht', 'Thăng bằng')}>
        <Row to="/compare" icon={<img src={iGoal} alt="" className="size-5" />} iconBg="bg-[#d7ffb8]" title={L('Meine Ergebnisse', 'Kết quả của tôi')} />
        <Row to="/collection" icon={<img src={iGallery} alt="" className="size-5" />} iconBg="bg-[#fff1c2]" title={L('Meine Bildersammlung', 'Bộ sưu tập tranh')} />
        {import.meta.env.DEV && <Row to="/onboarding" icon={<svg viewBox="0 0 24 24" className="size-6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="4" fill="#1cb0f6"/><path d="M10 9.2v5.6l4.8-2.8z" fill="#fff"/></svg>} iconBg="bg-[#ddf4ff]" title={L('Einführung ansehen', 'Xem lại giới thiệu')} />}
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

      <button className="set-logout" onClick={async () => {
        if (!window.confirm(L('Konto und Fortschritt dauerhaft löschen?', 'Xóa vĩnh viễn tài khoản và tiến trình?'))) return
        const result = await deleteAccount()
        if (result.ok) navigate('/login', { replace: true })
        else window.alert(result.error)
      }}>{L('Konto löschen', 'Xóa tài khoản')}</button>
      <button onClick={logout} className="set-logout">
        <LogOut aria-hidden="true" className="size-5" />{L('Abmelden', 'Đăng xuất')}
      </button>
    </div>
  )
}

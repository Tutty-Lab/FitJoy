import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import './settings.css'
import { BackKey, GoldButton, Hearts, Sheet } from '../components/Adventure'
import { InkAlarm, InkBell, InkBook, InkDice, InkDoor, InkGlobe, InkMoon, InkShield, InkSound, InkTest } from '../components/inkIcons'
import { LanguageSheet } from '../components/LanguageSheet'
import { PROGRAM_DAYS } from '../data/program'
import { L, LANGUAGES, setLang, uiLang } from '../lib/i18n'
import { hasAccount, loadProfile, saveProfile } from '../lib/profile'
import { useCompleted } from '../lib/progress'
import { applyTheme } from '../lib/theme'
import { deleteAccount, signOutEverywhere } from '../services/auth'

/** A drawn on/off key: honey when on. */
export const InkSwitch = ({ on, label, onChange }: { on: boolean; label: string; onChange: () => void }) =>
  <button type="button" role="switch" aria-checked={on} aria-label={label} className="st-switch" onClick={onChange}><i /></button>

/** Settings in the ink style of Home: Vestibu greets with the journey so far, then three short lists. */
export default function Profile() {
  const navigate = useNavigate()
  const { completed } = useCompleted()
  const [p, setP] = useState(() => loadProfile())
  const [deleting, setDeleting] = useState(false)
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState('')
  const guest = !hasAccount(p)
  const days = completed.length

  const toggle = (key: 'pushAlerts' | 'chime' | 'darkMode', fallback: boolean) => {
    const next = !(p?.[key] ?? fallback)
    if (key === 'pushAlerts' && next && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {})
    setP(saveProfile({ [key]: next }))
    if (key === 'darkMode') applyTheme(next)
  }
  const logout = async () => { await signOutEverywhere(); applyTheme(false); navigate('/login', { replace: true }) }
  const remove = async () => {
    const result = await deleteAccount()
    if (result.ok) { applyTheme(false); navigate(guest ? '/' : '/login', { replace: true }) }
    else setError(result.error ?? L('Das hat nicht geklappt.', 'Chưa thực hiện được.', 'That didn’t work.'))
  }

  const row = (icon: ReactNode, title: string, end: ReactNode, onClick?: () => void, more?: string) => {
    const inner = <>{icon}<b>{title}{more && <small>{more}</small>}</b>{end}</>
    return onClick ? <button type="button" className="st-row" onClick={onClick}>{inner}</button> : <div className="st-row">{inner}</div>
  }
  const go = (icon: ReactNode, title: string, to: string, more?: string) => row(icon, title, <i className="st-go" aria-hidden="true" />, () => navigate(to), more)
  const option = (icon: ReactNode, title: string, key: 'pushAlerts' | 'chime' | 'darkMode', fallback: boolean) => row(icon, title, <InkSwitch label={title} on={p?.[key] ?? fallback} onChange={() => toggle(key, fallback)} />)

  return <main className="adv-page is-flow is-ink st">
    <div className="adv-col">
      <header className="st-top"><BackKey onClick={() => navigate('/', { replace: true })} /><h1>{L('Einstellungen', 'Cài đặt', 'Settings')}</h1><Hearts /></header>

      <section className="st-hello">
        <div className="st-talk">
          <p className="st-tag">{L('Tag', 'Ngày')} {Math.min(PROGRAM_DAYS, days + 1)} / {PROGRAM_DAYS}</p>
          <h2>{p?.name ? L(`Hallo ${p.name}!`, `Chào ${p.name}!`, `Hi ${p.name}!`) : L('Hallo!', 'Chào bạn!', 'Hi!')}</h2>
          <p>{days ? L(`Du hast schon ${days} von ${PROGRAM_DAYS} Tagen geübt.`, `Bạn đã tập ${days} trên ${PROGRAM_DAYS} ngày rồi.`, `You have practised ${days} of ${PROGRAM_DAYS} days.`) : L('Deine Reise beginnt gerade.', 'Hành trình của bạn vừa bắt đầu.', 'Your journey is just beginning.')}</p>
          <span className="st-bar" aria-hidden="true"><i style={{ width: `${Math.max(3, days / PROGRAM_DAYS * 100)}%` }} /></span>
        </div>
        <img src={`${import.meta.env.BASE_URL}vestibu/line/wave.webp`} alt="" draggable={false} />
      </section>

      {guest && <section className="st-save">
        <h2>{L('Deine Reise sichern', 'Lưu hành trình của bạn', 'Save your journey')}</h2>
        <p>{L('Dein Fortschritt liegt nur auf diesem Gerät. Mit einem Konto bleibt er erhalten, auch auf einem neuen Handy.', 'Tiến trình hiện chỉ nằm trên máy này. Có tài khoản thì đổi điện thoại vẫn còn nguyên.', 'Your progress is only on this device. With an account you keep it, even on a new phone.')}</p>
        <GoldButton onClick={() => navigate('/signup')}>{L('Fortschritt sichern', 'Lưu tiến trình', 'Save my progress')}</GoldButton>
        <button type="button" className="st-link" onClick={() => navigate('/login')}>{L('Ich habe schon ein Konto', 'Tôi đã có tài khoản', 'I already have an account')}</button>
      </section>}

      <h3>{L('Gleichgewicht', 'Thăng bằng', 'Balance')}</h3>
      <div className="st-list">
        {go(<InkTest />, L('Meine Ergebnisse', 'Kết quả của tôi', 'My results'), '/compare')}
        {go(<InkDice />, L('Spiele & Lieblingsübungen', 'Trò chơi & bài yêu thích', 'Games & favourites'), '/collection')}
        {go(<InkBook />, L('Einführung ansehen', 'Xem lại giới thiệu', 'See the introduction'), '/onboarding?look=1')}
      </div>

      <h3>{L('Erinnerungen', 'Nhắc nhở', 'Reminders')}</h3>
      <div className="st-list">
        {go(<InkAlarm />, L('Erinnerungszeiten', 'Giờ nhắc tập', 'Reminder times'), '/reminders')}
        {option(<InkBell />, L('Erinnerungen in der App', 'Nhắc khi mở ứng dụng', 'Reminders in the app'), 'pushAlerts', true)}
        {option(<InkSound />, L('Signalton', 'Âm báo', 'Sounds'), 'chime', true)}
      </div>

      <h3>{L('App', 'Ứng dụng', 'App')}</h3>
      <div className="st-list">
        {row(<InkGlobe />, L('Sprache', 'Ngôn ngữ', 'Language'), <span className="st-value">{LANGUAGES.find(l => l.id === uiLang)?.name}<i className="st-go" aria-hidden="true" /></span>, () => setPicking(true))}
        {option(<InkMoon />, L('Dunkelmodus', 'Chế độ tối', 'Dark mode'), 'darkMode', false)}
        {go(<InkShield />, L('Datenschutz', 'Chính sách bảo mật', 'Privacy'), '/privacy')}
        {!guest && row(<InkDoor />, L('Abmelden', 'Đăng xuất', 'Sign out'), null, logout)}
      </div>

      <button type="button" className="st-danger" onClick={() => setDeleting(true)}>{guest ? L('Fortschritt löschen', 'Xóa tiến trình', 'Delete progress') : L('Konto löschen', 'Xóa tài khoản', 'Delete account')}</button>
    </div>

    {picking && <LanguageSheet value={uiLang} title={L('Sprache wählen', 'Chọn ngôn ngữ', 'Choose your language')} onPick={id => { if (id !== uiLang) setLang(id) }} onClose={() => setPicking(false)} />}
    {deleting && <Sheet title={guest ? L('Fortschritt löschen?', 'Xóa tiến trình?', 'Delete progress?') : L('Konto löschen?', 'Xóa tài khoản?', 'Delete account?')} onClose={() => setDeleting(false)}>
      <p className="st-warn">{guest ? L('Alles, was du auf diesem Gerät gemacht hast, wird dauerhaft gelöscht. Das lässt sich nicht rückgängig machen.', 'Mọi thứ bạn đã làm trên máy này sẽ bị xóa vĩnh viễn, không thể khôi phục.', 'Everything you have done on this device will be deleted for good. This cannot be undone.')
        : L('Dein Konto und dein ganzer Fortschritt werden dauerhaft gelöscht. Das lässt sich nicht rückgängig machen.', 'Tài khoản và toàn bộ tiến trình sẽ bị xóa vĩnh viễn, không thể khôi phục.', 'Your account and all progress will be deleted for good. This cannot be undone.')}</p>
      {error && <p role="alert" className="st-warn">{error}</p>}
      <GoldButton onClick={() => setDeleting(false)}>{guest ? L('Behalten', 'Giữ lại', 'Keep it') : L('Konto behalten', 'Giữ tài khoản', 'Keep my account')}</GoldButton>
      <button type="button" className="st-danger" onClick={remove}>{L('Endgültig löschen', 'Xóa vĩnh viễn', 'Delete for good')}</button>
    </Sheet>}
  </main>
}

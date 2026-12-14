import BackArrow from './BackArrow'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Flame } from 'lucide-react'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import avatar from '../assets/profile/avatar.png'
import { StreakSheet } from '../pages/Streak'
import { SHOW_STREAK } from '../lib/flags'
import { HeartWallet } from './game'
import CartoonNavIcon from './CartoonNavIcon'

// No bottom navigation: a slim header with back arrow (off the map), streak and account icon.
export default function AppLayout() {
  const { pathname, search, state } = useLocation()
  const streakOpen = SHOW_STREAK && pathname === '/' && new URLSearchParams(search).get('streak') === '1'
  const navigate = useNavigate()
  const { streak } = useCompleted()
  const alive = streak > 0 // the streak is still running (today may not be done yet)
  const training = pathname.startsWith('/workouts/') || pathname.startsWith('/days/')
  const home = pathname === '/'
  const titles: Record<string, string> = { '/profile': L('Einstellungen', 'Cài đặt'), '/reminders': L('Erinnerungen', 'Giờ nhắc tập'), '/collection': L('Bildersammlung', 'Bộ sưu tập tranh'), '/compare': L('Meine Ergebnisse', 'Kết quả của tôi') }
  const title = titles[pathname]
  return (
    <div className="relative mx-auto min-h-dvh max-w-[var(--app-frame-width)] bg-white">
      {!training && (
        <header className={`z-30 pt-[env(safe-area-inset-top)] ${home ? 'absolute inset-x-0 top-0' : 'sticky top-0 bg-white/95 backdrop-blur'}`}>
          <div className="relative flex h-14 items-center justify-between gap-3 px-3">
            {home ? (
              // Home HUD: keep the left clear over the scene; tools sit on the right.
              <div aria-hidden="true" />
            ) : (
              <button type="button" aria-label={L('Zurück', 'Quay lại')} onClick={() => navigate(pathname === '/collection' && ['/', '/map'].includes(state?.from) ? state.from : ['/reminders', '/compare', '/privacy', '/collection'].includes(pathname) ? '/profile' : '/', { replace: true })} className={pathname === '/profile' ? 'cartoon-back profile-back' : 'cartoon-back'}>
                <BackArrow />
              </button>
            )}
            {!home && title && <h1 className="pointer-events-none absolute inset-x-16 truncate text-center text-[19px] font-extrabold text-[#3c3c3c]">{title}</h1>}
            {home ? (
              // Journey + journal + account, on the right over the scene.
              <div className="flex items-center gap-2">
                <HeartWallet className="home-tool h-11 rounded-2xl bg-white/90 px-3 shadow-[0_3px_0_#cbdbd9]" />
                <Link to="/map" aria-label={L('Reise', 'Hành trình')} className="home-tool grid size-11 place-items-center rounded-2xl bg-[#f4f8f8] shadow-[0_3px_0_#cbdbd9] active:translate-y-[2px] active:shadow-[0_1px_0_#cbdbd9]"><CartoonNavIcon kind="journey" /></Link>
                <Link to="/journal" aria-label={L('Tagebuch', 'Nhật ký')} className="home-tool grid size-11 place-items-center rounded-2xl bg-[#f4f8f8] shadow-[0_3px_0_#cbdbd9] active:translate-y-[2px] active:shadow-[0_1px_0_#cbdbd9]"><CartoonNavIcon kind="journal" /></Link>
                <Link to="/profile" aria-label={L('Konto & Einstellungen', 'Tài khoản & cài đặt')} className="grid size-11 place-items-center rounded-full bg-[#58cc02] active:translate-y-[2px]">
                  <img src={`${import.meta.env.BASE_URL}vestibu/avatar.webp`} alt="" className="w-9 drop-shadow-sm" />
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {SHOW_STREAK ? (
                  <Link to="/?streak=1" aria-label={L(`${streak} Tage in Folge`, `${streak} ngày liên tiếp`)} className={`flex items-center gap-1 px-2 py-1 text-lg font-black ${alive ? 'text-orange-500' : 'text-slate-400'}`}>
                    <Flame size={22} fill={alive ? 'currentColor' : 'none'} />{streak}
                  </Link>
                ) : (
                  null
                )}
                {pathname !== '/profile' && <Link to="/profile" aria-label={L('Profil', 'Hồ sơ')} className="rounded-full">
                  <img src={avatar} alt="" className="size-9 rounded-full object-cover ring-2 ring-mint" />
                </Link>}
              </div>
            )}
          </div>
        </header>
      )}
      {training && <div className="pt-[env(safe-area-inset-top)]" />}
      <main className={home ? '' : training ? 'pt-3 pb-6' : 'pt-1 pb-[calc(env(safe-area-inset-bottom)+24px)]'}>
        <Outlet />
      </main>
      {streakOpen && <StreakSheet />}
    </div>
  )
}

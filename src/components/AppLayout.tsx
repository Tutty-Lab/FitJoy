import BackArrow from './BackArrow'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Flame } from 'lucide-react'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import avatar from '../assets/profile/avatar.png'
import { StreakSheet } from '../pages/Streak'
import { SHOW_STREAK } from '../lib/flags'
import { HeartWallet } from './game'

// No bottom navigation: a slim header with back arrow (off the map), streak and account icon.
export default function AppLayout() {
  const { pathname, search } = useLocation()
  const streakOpen = pathname === '/' && new URLSearchParams(search).get('streak') === '1'
  const navigate = useNavigate()
  const { streak } = useCompleted()
  const alive = streak > 0 // the streak is still running (today may not be done yet)
  const training = pathname.startsWith('/workouts/') || pathname.startsWith('/days/')
  const home = pathname === '/'
  return (
    <div className="mx-auto min-h-dvh max-w-[440px] bg-white">
      {!training && (
        <header className="sticky top-0 z-30 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-3 px-3">
            {home ? <span /> : (
              <button type="button" aria-label={L('Zurück', 'Quay lại')} onClick={() => navigate(['/reminders', '/compare', '/privacy'].includes(pathname) ? '/profile' : '/', { replace: true })} className="cartoon-back">
                <BackArrow />
              </button>
            )}
            <div className="flex items-center gap-2">
              {SHOW_STREAK ? (
                <Link to="/?streak=1" aria-label={L(`${streak} Tage in Folge`, `${streak} ngày liên tiếp`)} className={`flex items-center gap-1 px-2 py-1 text-lg font-black ${alive ? 'text-orange-500' : 'text-slate-400'}`}>
                  <Flame size={22} fill={alive ? 'currentColor' : 'none'} />{streak}
                </Link>
              ) : (
                <span className="px-2 py-1"><HeartWallet /></span>
              )}
              <Link to="/profile" aria-label={L('Profil', 'Hồ sơ')} className="rounded-full">
                <img src={avatar} alt="" className="size-9 rounded-full object-cover ring-2 ring-mint" />
              </Link>
            </div>
          </div>
        </header>
      )}
      {training && <div className="pt-[env(safe-area-inset-top)]" />}
      <main className={training ? 'pt-3 pb-6' : 'pt-1 pb-[calc(env(safe-area-inset-bottom)+24px)]'}>
        <Outlet />
      </main>
      {streakOpen && <StreakSheet />}
    </div>
  )
}

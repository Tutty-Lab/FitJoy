import { warmUp } from './lib/warmup'
import { syncWidget, widgetLaunchRoute } from './lib/widget'
import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import Loader from './components/Loader'
import DailyStory from './pages/DailyStory'
import Journal from './pages/Journal'
import Onboarding from './pages/Onboarding'
import Streak from './pages/Streak'
import Login from './pages/auth/Login'
import SignUp from './pages/auth/SignUp'
import GoogleReturn from './pages/auth/GoogleReturn'
import BalanceCheck from './pages/check/BalanceCheck'
import Compare from './pages/check/Compare'
import WorkoutDetail from './pages/workouts/WorkoutDetail'
import Celebration from './pages/workouts/Celebration'
import Profile from './pages/Profile'
import Collection from './pages/Collection'
import Reminders from './pages/Reminders'
import Privacy from './pages/Privacy'
import Activate from './pages/Activate'
import { apiEnabled } from './lib/api'
import JoinOrganization from './pages/JoinOrganization'
import { FREE_DAYS } from './data/program'
import { testDone } from './lib/checks'
import { loadProfile } from './lib/profile'
import { useReminderScheduler } from './lib/reminders'

const AdminApp = lazy(() => import('./admin/AdminApp'))
const MapScreen = lazy(() => import('./pages/MapScreen'))

function StreakRoute() {
  const up = new URLSearchParams(useLocation().search).get('up') === '1'
  return up ? <Streak /> : <Navigate to="/?streak=1" replace />
}

// Old links to a single day open its journal page.
function DayPage() {
  return <Navigate to={`/journal/${useParams().day}`} replace />
}

function CheckRoute() {
  const {phase}=useParams()
  if (phase !== "start" && phase !== "end") return <Navigate to="/" replace />
  return <BalanceCheck key={phase}/>
}

/** No account needed: guests start right away. Only days after the free part, and accounts whose access ended, ask for access. */
function AppGate({ onboarded }: { onboarded?: boolean }) {
  const { pathname } = useLocation()
  const p = loadProfile()
  if (apiEnabled && p?.role !== 'admin' && !p?.access?.active && !['/activate', '/profile'].includes(pathname)) {
    const ended = Boolean(p?.access?.source)
    const day = Number(pathname.match(/^\/workouts\/(\d+)/)?.[1] ?? 0)
    if (ended || day > FREE_DAYS) return <Navigate to="/activate" replace />
  }
  if (onboarded && pathname !== '/profile') {
    if (!p?.gameOnboarded) return <Navigate to="/onboarding" replace />
    if (!testDone() && !p.checkPostponed) return <Navigate to="/check/start" replace />
    // No exercise before the first self-test: Home offers the test instead.
    if (!testDone() && pathname.startsWith('/workouts/')) return <Navigate to="/" replace />
  }
  return <Outlet />
}

export default function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // Warm up the map code while the app is idle, so opening the map later is quick.
  useEffect(() => {
    // Only once the person is inside the app (not on login or intro), and only when the phone is idle.
    if (['/login', '/signup', '/activate', '/onboarding'].includes(pathname) || pathname.startsWith('/admin')) return
    const idle = (cb: () => void) => 'requestIdleCallback' in window ? window.requestIdleCallback(cb, { timeout: 8000 }) : globalThis.setTimeout(cb, 4000)
    const t = window.setTimeout(() => idle(() => {
      warmUp()
      void import('./pages/MapScreen').then(m => m.preloadMapModels?.())
    }), 1500)
    return () => window.clearTimeout(t)
  }, [pathname])
  useEffect(() => {
    const openStreak = () => navigate('/?streak=1')
    window.addEventListener('fitjoy:streak', openStreak)
    widgetLaunchRoute().then(route => { if (route === '/streak') navigate('/?streak=1') })
    let dates: string[] = []
    try { dates = JSON.parse(localStorage.getItem('fitjoy.activeDates') ?? '[]') } catch { /* empty */ }
    syncWidget(dates, Boolean(loadProfile()))
    return () => { window.removeEventListener('fitjoy:streak', openStreak) }
  }, [navigate])
  useReminderScheduler()
  useEffect(() => {
    // The map positions itself on today's stop.
    if (pathname !== '/') window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
    <div key={pathname.split('/')[1] || 'home'} className="route-enter">
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={<Loader />}><AdminApp /></Suspense>} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/auth/google" element={<GoogleReturn />} />
      <Route path="/join/:orgId/:code" element={<JoinOrganization />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route element={<AppGate />}>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/streak" element={<StreakRoute />} />
        <Route path="/activate" element={<Activate />} />
        <Route path="/check/:phase" element={<CheckRoute />} />
      </Route>
      <Route element={<AppGate onboarded />}>
        <Route path="/workouts/:day" element={<WorkoutDetail />} />
        <Route path="/celebrate/:day" element={<Celebration />} />
        <Route path="/lucky" element={<Navigate to="/collection" replace />} />
        <Route path="/map" element={<Suspense fallback={<Loader />}><MapScreen /></Suspense>} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:day" element={<Journal />} />
        <Route path="/" element={<DailyStory />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/days/:day" element={<DayPage />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/reminders" element={<Reminders />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </div>
    </>
  )
}

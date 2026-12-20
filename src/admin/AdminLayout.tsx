import LanguagePicker from '../components/LanguagePicker'
import './admin.css'
import { Building2, LayoutDashboard, Users, Play, ScrollText, LogOut } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { adminSignOut } from '../services/adminApi'
import { L } from '../lib/i18n'
import mascot from '../assets/home/mascot.png'

const nav = [
  { to: '/admin', label: L('Übersicht', 'Tổng quan'), icon: LayoutDashboard, end: true },
  { to: '/admin/organizations', label: L('Organisationen', 'Tổ chức'), icon: Building2 },
  { to: '/admin/users', label: L('Mitglieder', 'Thành viên'), icon: Users },
  { to: '/admin/workouts', label: L('Programm', 'Chương trình'), icon: Play },
  { to: '/admin/audit', label: L('Protokoll', 'Nhật ký'), icon: ScrollText },
]

const linkClass = (isActive: boolean) =>
  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
    isActive ? 'bg-[#ffd23f] text-[#3c3c3c] shadow-sm' : 'text-[#3f4a4b] hover:bg-[#e7f1ef]'
  }`

export default function AdminLayout() {
  const navigate = useNavigate()
  const signOut = async () => { await adminSignOut(); navigate('/login', { replace: true }) }

  return (
    <div className="admin-shell flex min-h-dvh bg-[#f5f7f6] text-ink">
      <a href="#admin-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">{L('Zum Inhalt', 'Tới nội dung')}</a>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-5 md:flex">
        <div className="mb-7 flex items-center gap-3 px-2">
          <div className="grid size-11 place-items-center rounded-2xl bg-[#e7f1ef]"><img src={mascot} alt="" className="size-8" /></div>
          <div>
            <div className="text-sm leading-5 font-black text-[#c98a00]">Der Gleichgewichts-Code</div>
            <div className="text-xs leading-4 font-semibold text-[#8a908e]">{L('Admin-Konsole', 'Bảng quản trị')}</div>
          </div>
        </div>
        <nav aria-label={L('Navigation', 'Điều hướng')} className="flex flex-col gap-1">
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => linkClass(isActive)}>
              <n.icon aria-hidden="true" className="size-[18px]" />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-lang mt-auto border-t border-slate-100 px-3 pt-4 pb-2"><LanguagePicker compact /></div>
        <button onClick={signOut} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#ba1a1a] hover:bg-red-50">
          <LogOut aria-hidden="true" className="size-[18px]" />
          {L('Abmelden', 'Đăng xuất')}
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Compact top nav for narrow screens */}
        <header className="sticky top-0 z-20 flex items-center gap-2 overflow-x-auto border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
          <span className="mr-1 text-sm font-black whitespace-nowrap text-[#c98a00]">Der Gleichgewichts-Code</span>
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${isActive ? 'bg-[#ffd23f] text-[#3c3c3c]' : 'bg-[#eef2f1] text-[#3f4a4b]'}`}>
              {n.label}
            </NavLink>
          ))}
          <div className="admin-lang shrink-0"><LanguagePicker compact /></div>
          <button type="button" className="shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-[#ba1a1a]" onClick={signOut}>{L('Abmelden', 'Đăng xuất')}</button>
        </header>
        <main id="admin-content" className="mx-auto max-w-6xl p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

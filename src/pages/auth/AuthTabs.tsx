import { Link } from 'react-router-dom'
import { LogIn, UserPlus } from 'lucide-react'
import { L } from '../../lib/i18n'

export default function AuthTabs({ active }: { active: 'signin' | 'signup' }) {
  const on = 'bg-white shadow-[0_2px_0_#e5e5e5]'
  return (
    <div className="flex w-full items-center rounded-full bg-[#f0f0f0] p-1">
      <Link
        to="/login"
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-3 text-[15px] font-extrabold leading-[18px] font-semibold ${active === 'signin' ? `${on} text-[var(--ui-accent)]` : 'text-[#777]'}`}
      >
        <LogIn size={16} aria-hidden />
        {L('Anmelden', 'Đăng nhập')}
      </Link>
      <Link
        to="/signup"
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-3 text-[15px] font-extrabold leading-[18px] font-semibold ${active === 'signup' ? `${on} text-[var(--ui-accent)]` : 'text-[#777]'}`}
      >
        <UserPlus size={16} aria-hidden />
        {L('Registrieren', 'Đăng ký')}
      </Link>
    </div>
  )
}

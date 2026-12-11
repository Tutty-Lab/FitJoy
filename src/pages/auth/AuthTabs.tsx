import { Link } from 'react-router-dom'
import icSignIn from '../../assets/auth/l-signin.svg'
import icSignUp from '../../assets/auth/l-signup.svg'
import icSignUpActive from '../../assets/auth/s-signup.svg'
import { L } from '../../lib/i18n'

export default function AuthTabs({ active }: { active: 'signin' | 'signup' }) {
  const on = 'bg-white shadow-[0_2px_0_#e5e5e5]'
  return (
    <div className="flex w-full items-center rounded-full bg-[#f0f0f0] p-1">
      <Link
        to="/login"
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-3 text-[15px] font-extrabold leading-[18px] font-semibold ${active === 'signin' ? `${on} text-[#58a700]` : 'text-[#777]'}`}
      >
        {active === 'signin' && <img src={icSignIn} alt="" className="size-[13.5px]" />}
        {L('Anmelden', 'Đăng nhập')}
      </Link>
      <Link
        to="/signup"
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-3 text-[15px] font-extrabold leading-[18px] font-semibold ${active === 'signup' ? `${on} text-[#58a700]` : 'text-[#777]'}`}
      >
        <img src={active === 'signup' ? icSignUpActive : icSignUp} alt="" style={active === 'signup' ? { width: 14.667, height: 10.667 } : { width: 16.5, height: 12 }} />
        {L('Registrieren', 'Đăng ký')}
      </Link>
    </div>
  )
}

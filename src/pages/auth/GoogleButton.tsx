import { FcGoogle } from 'react-icons/fc'
import { Link } from 'react-router-dom'
import { L } from '../../lib/i18n'
import { googleVisible, startGoogle } from '../../services/google'

/** “Continue with Google” below the form. `blocked`: what is still needed first; `note`: terms for screens without the checkbox. */
export function GoogleButton({ onError, blocked, note }: { onError: (message: string) => void; blocked?: string; note?: boolean }) {
  if (!googleVisible) return null
  return <>
    <p className="adv-or">{L('oder', 'hoặc', 'or')}</p>
    <button type="button" className="adv-google" onClick={() => onError(blocked || startGoogle())}>
      <FcGoogle aria-hidden />{L('Weiter mit Google', 'Tiếp tục với Google', 'Continue with Google')}
    </button>
    {note && <p className="adv-google-note">
      {L('Mit Google stimmst du den ', 'Tiếp tục với Google là bạn đồng ý với ', 'By continuing with Google you agree to the ')}<a href="#">{L('Nutzungsbedingungen', 'Điều khoản sử dụng')}</a>{L(' und der ', ' và ')}<Link to="/privacy">{L('Datenschutzerklärung', 'Chính sách bảo mật')}</Link>{L(' zu.', '.', '.')}
    </p>}
  </>
}

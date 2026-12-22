import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import '../settings.css'
import './auth.css'
import { BackKey, Brand } from '../../components/Adventure'
import { InkEye } from '../../components/inkIcons'
import { preloadVestibu, VestibuMotion, type Act } from '../../components/VestibuMotion'
import { L } from '../../lib/i18n'

// Login and sign-up in the ink style: one paper sheet with the fields, like the lists in Settings.

export function AuthPage({ onBack, className = '', children }: { onBack?: () => void; className?: string; children: ReactNode }) {
  useEffect(() => { void preloadVestibu() }, [])
  return <main className={`adv-page is-flow is-ink st au ${className}`}>
    <div className="adv-col">
      <header className="st-top">{onBack ? <BackKey onClick={onBack} /> : <span className="st-gap" />}<Brand small /><span className="st-gap" /></header>
      {children}
    </div>
  </main>
}

/** Vestibu behind the sheet that follows. `wide`: room for both arms. */
export const AuthStage = ({ act, face, wide }: { act: Act; face?: string; wide?: boolean }) =>
  <div className={`au-stage ${wide ? 'is-wide' : ''}`}><VestibuMotion key={act} act={act} face={face} canvas={wide ? [-60, -16, 550, 420] : [20, -16, 440, 420]} /></div>
/** Three dots hopping while something loads. */
export const Dots = () => <span className="au-dots" aria-hidden="true"><i /><i /><i /></span>

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & { icon: ReactNode; label: string; wrong?: boolean; onChange: (value: string) => void; end?: ReactNode }
/** One line on the sheet. Its label steps up as soon as something is written. */
export function InkField({ icon, label, wrong, onChange, end, ...input }: FieldProps) {
  return <div className={`au-row ${wrong ? 'is-wrong' : ''}`}>
    <label>{icon}<input required placeholder=" " aria-invalid={wrong || undefined} {...input} onChange={e => onChange(e.target.value)} /><span>{label}</span></label>
    {end}
  </div>
}

/** A password line with the eye that shows it. */
export function PasswordField({ end, ...field }: FieldProps) {
  const [shown, show] = useState(false)
  return <InkField {...field} type={shown ? 'text' : 'password'} autoCapitalize="none" spellCheck={false} end={<>{end}
    <button type="button" aria-label={shown ? L('Passwort verbergen', 'Ẩn mật khẩu') : L('Passwort anzeigen', 'Hiện mật khẩu')} onClick={() => show(!shown)}><InkEye shut={!shown} /></button></>} />
}

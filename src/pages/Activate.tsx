import LanguagePicker from '../components/LanguagePicker'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { pullUser } from '../services/remote'
import { loadProfile } from '../lib/profile'
import { L } from '../lib/i18n'
export default function Activate() {
 const [code,setCode]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const navigate=useNavigate()
 async function submit(e:FormEvent) {
  e.preventDefault();setBusy(true);setError('')
  try { await api('redeem',{method:'POST',body:{code}}); if(!await pullUser()) throw new Error(L('Konto konnte nicht geladen werden. Bitte melde dich erneut an.', 'Không tải được tài khoản. Vui lòng đăng nhập lại.')); navigate(!loadProfile()?.gameOnboarded?'/onboarding':'/',{replace:true}) }
  catch(e) {setError(e instanceof Error?e.message:L('Aktivierung fehlgeschlagen', 'Kích hoạt không thành công'))}
  finally {setBusy(false)}
 }
 // Same look as login: Vestibu, one big field, one yellow button.
 return <div className="auth-page stagger">
  <section className="auth-hero">
   <img src="/vestibu/wave-cut.webp" alt="Vestibu" className="auth-hero-art" />
   <h1 className="auth-title">{L('Einladungscode eingeben', 'Nhập mã kích hoạt')}</h1>
  </section>
  <form onSubmit={submit} className="auth-form">
   <input className="auth-in font-mono tracking-wider uppercase" aria-label={L('Einladungscode', 'Mã kích hoạt')} placeholder="XXXX-XXXX-XXXX" value={code} onChange={e=>setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} required maxLength={100} />
   {error&&<p role="alert" className="text-sm text-[#ba1a1a]">{error}</p>}
   <button className="auth-btn" disabled={busy||!code.trim()}>{busy?L('Wird aktiviert…', 'Đang kích hoạt…'):L('Aktivieren', 'Kích hoạt')}</button>
  </form>
  <p className="text-center text-sm text-[#777]">{L('Den Code bekommst du von deiner Organisation.', 'Mã do tổ chức của bạn cấp.')}</p>
  <Link to="/profile" className="flow-back">{L('Konto', 'Tài khoản')}</Link>
  <LanguagePicker />
 </div>
}

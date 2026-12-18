import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { L } from '../lib/i18n'

export const panelInput = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-medium text-[#3c3c3c] placeholder:font-normal placeholder:text-slate-400 outline-none focus:border-[#58cc02] focus:ring-2 focus:ring-[#58cc02]/25'
export const panelPrimary = 'h-11 flex-1 rounded-xl bg-[#58cc02] text-sm font-bold text-white shadow-[0_3px_0_#58a700] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none'
export const panelSecondary = 'h-11 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50'

// Panel that slides in from the right for create/edit forms. Esc or a click outside closes it.
export default function SidePanel({ title, subtitle, icon, onClose, footer, children }: { title: string; subtitle?: string; icon?: ReactNode; onClose: () => void; footer?: ReactNode; children: ReactNode }) {
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; addEventListener('keydown', esc); return () => removeEventListener('keydown', esc) }, [onClose])
  return <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <aside role="dialog" aria-modal="true" aria-label={title} className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-[fj-slide-in_.25s_ease-out]">
      <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        {icon && <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf9dc] text-[#58a700]">{icon}</span>}
        <div className="min-w-0 flex-1"><h2 className="truncate text-lg font-bold">{title}</h2>{subtitle && <p className="truncate text-sm text-slate-500">{subtitle}</p>}</div>
        <button type="button" onClick={onClose} aria-label={L('Schließen', 'Đóng')} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="size-5" /></button>
      </header>
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">{children}</div>
      {footer && <footer className="flex gap-2 border-t border-slate-100 px-5 py-4">{footer}</footer>}
    </aside>
  </div>
}

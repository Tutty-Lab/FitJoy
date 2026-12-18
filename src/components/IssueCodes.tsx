import { useState } from 'react'
import { Plus } from 'lucide-react'
import CodesPanel from '../admin/CodesPanel'
import { L } from '../lib/i18n'

// Header of an organization's code list, with a button that opens the right-hand panel to add codes.
export default function IssueCodes({ organizationId, organizationName = '', onIssued }: { organizationId: string; organizationName?: string; onIssued: () => void }) {
  const [open, setOpen] = useState(false)
  return <div className="flex items-center justify-between gap-3">
    <h2 className="text-base font-bold">{L('Aktivierungscodes', 'Mã kích hoạt')}</h2>
    <button type="button" onClick={() => setOpen(true)} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#58cc02] px-3.5 text-sm font-bold text-white shadow-[0_3px_0_#58a700]"><Plus className="size-4" aria-hidden="true" />{L('Codes hinzufügen', 'Thêm mã')}</button>
    {open && <CodesPanel organization={{ id: organizationId, name: organizationName }} onClose={() => setOpen(false)} onCreated={onIssued} />}
  </div>
}

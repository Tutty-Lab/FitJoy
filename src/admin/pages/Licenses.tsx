import { useState } from 'react'
import { Plus } from 'lucide-react'
import Organizations from './Organizations'
import CodesPanel from '../CodesPanel'
import { L } from '../../lib/i18n'

export default function Licenses() {
  const [open, setOpen] = useState(false)
  const [revision, setRevision] = useState(0)
  return <div className="flex flex-col gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold tracking-tight">{L('Organisationen', 'Tổ chức')}</h1>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#58cc02] px-4 text-sm font-bold text-white shadow-[0_3px_0_#58a700]"><Plus className="size-4" aria-hidden="true" />{L('Neue Organisation', 'Tổ chức mới')}</button>
    </div>
    {open && <CodesPanel onClose={() => setOpen(false)} onCreated={() => setRevision(n => n + 1)} />}
    <Organizations key={revision} embedded />
  </div>
}

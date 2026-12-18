import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { api } from '../../lib/api'
import { L } from '../../lib/i18n'
type Organization={id:string;name:string;created_at:string;active_members:number;seats_purchased:number;seats_redeemed:number}
export default function Organizations({ embedded = false }: { embedded?: boolean }){
 const [loading,setLoading]=useState(true);const [rows,setRows]=useState<Organization[]>([]),[error,setError]=useState('')
 const load=async()=>{try{setRows(await api<Organization[]>('admin/organizations'))}catch(e){setError(e instanceof Error?e.message:L('Organisationen konnten nicht geladen werden','Không tải được danh sách tổ chức'))}finally{setLoading(false)}}
 useEffect(()=>{void load()},[])
 if(loading)return <p role="status" className="text-sm text-slate-500">{L('Organisationen werden geladen…','Đang tải tổ chức…')}</p>;return <div className="flex flex-col gap-5">{!embedded && <div><h1 className="text-xl font-semibold tracking-tight">{L('Organisationen','Tổ chức')}</h1></div>}{error&&<p className="text-red-600">{error}</p>}<div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead><tr className="border-b text-xs uppercase text-slate-500"><th className="p-4">{L('Organisation','Tổ chức')}</th><th className="p-4">{L('Aktive Mitglieder','Thành viên hoạt động')}</th><th className="p-4">{L('Plätze','Chỗ đã mua')}</th><th className="p-4">{L('Aktiviert','Đã kích hoạt')}</th><th className="p-4"/></tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50"><td className="p-4 font-semibold"><Link to={`/admin/organizations/${r.id}`} className="text-brand-deep hover:underline">{r.name}</Link></td><td className="p-4">{r.active_members}</td><td className="p-4">{r.seats_purchased}</td><td className="p-4">{r.seats_redeemed}</td><td className="p-4 text-right"><Link to={`/admin/organizations/${r.id}`} aria-label={L('Öffnen','Mở')} className="inline-grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><ChevronRight className="size-4"/></Link></td></tr>)}</tbody></table>{!loading&&!rows.length&&<p className="p-8 text-center text-slate-500">{L('Noch keine Organisationen.','Chưa có tổ chức nào.')}</p>}</div></div>
}

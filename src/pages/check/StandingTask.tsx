import { useEffect, useRef, useState } from 'react'
import { tasks, taskText, observations, obsLabel } from '../../data/balanceCheck'
import { L } from '../../lib/i18n'
import type { Entry } from '../../lib/checks'
import '../welcome-adventure.css'

type Props = { index:number; entry:Entry; update:(p:Partial<Entry>)=>void; next:()=>void; leave:()=>void }

export default function StandingTask({ index,entry,update,next,leave }:Props) {
  const [stage,stageTo] = useState(0)
  const [alternatives, showAlternatives] = useState(false)
  const [running,run] = useState(false)
  const [seconds,setSeconds] = useState(0)
  const [skipped,skip] = useState(false)
  const [na,setNa] = useState(false)
  const start = useRef(0)
  const task = taskText(tasks[index])
  useEffect(()=>{
    if (!running) return
    const timer = window.setInterval(()=>{
      const elapsed=Math.min(30,Math.floor((performance.now()-start.current)/1000))
      setSeconds(elapsed)
      if(elapsed===30){run(false); update({value:'30'});stageTo(1)}
    },150)
    return ()=>window.clearInterval(timer)
  },[running,update])
  const titles=[task.title,L('Wie lange hast du gehalten?','Bạn giữ được bao lâu?'),L('Wie sicher warst du?','Bạn thấy vững đến mức nào?'),L('Was ist dir aufgefallen?','Bạn nhận thấy điều gì?')]
  const valid = stage===1 ? skipped || (entry.value.trim()!=='' && Number.isInteger(Number(entry.value)) && Number(entry.value)>=0 && Number(entry.value)<=30) : stage===2 ? na || entry.safety!==null : entry.notes.length>0
  return <main className="fj-welcome fj-check">
    <header>{alternatives && <button aria-label={L('Zurück','Quay lại')} onClick={()=>showAlternatives(false)}>‹</button>}<b>The Balance <span>Code</span></b>{stage > 0 && <button className="fj-defer" onClick={leave}>{L('Später fortsetzen','Tiếp tục sau')}</button>}</header>
    <div className="fj-stage" key={stage}>
      <div className="fj-check-track"><span>{L('Aufgabe','Bài')} {index+1} / 18</span><progress value={index+1} max={18}/></div>
      <h1>{titles[stage]}</h1>
      {stage===0 && <><div className="fj-check-art"><img src={import.meta.env.BASE_URL+'vestibu/sticker-ready.webp'} alt="Vestibu"/><div className="fj-dial" role="timer" aria-label={L(`${seconds} von 30 Sekunden`,`${seconds} trên 30 giây`)}><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="30" strokeDasharray={seconds+' 30'}/></svg><strong>{seconds}<small>/ 30 s</small></strong></div></div><p>{task.detail}</p><p className="fj-safe">{L('Stuhl in Reichweite. Bei Schwindel stoppen und sicher hinsetzen.','Để ghế trong tầm với. Nếu chóng mặt, dừng lại và ngồi xuống an toàn.')}</p></>}
      {stage===1 && (skipped?<p>{L('Nicht sicher durchführbar','Không thể thực hiện an toàn')}</p>:<label className="fj-number"><input aria-label={L('Sekunden','Giây')} type="number" min="0" max="30" step="1" value={entry.value} onChange={e=>update({value:e.target.value})}/> {L('Sekunden','giây')}</label>)}
      {stage===2 && <><div className="fj-ratings">{Array.from({length:10},(_,i)=><button key={i} aria-pressed={entry.safety===i+1} onClick={()=>{setNa(false);update({safety:i+1})}}>{i+1}</button>)}</div><p>{L('1 = unsicher · 10 = sehr sicher','1 = chưa vững · 10 = rất vững')}</p>{skipped&&<button className="fj-later" aria-pressed={na} onClick={()=>{setNa(true);update({safety:null})}}>{na?'✓ ':''}{L('Nicht beurteilbar','Không thể đánh giá')}</button>}</>}
      {stage===3 && <><div className="fj-observations">{[...observations,'Nichts aufgefallen','Sonstiges'].map(o=><button key={o} aria-pressed={entry.notes.includes(o)} onClick={()=>update({notes:entry.notes.includes(o)?entry.notes.filter(n=>n!==o):o==='Nichts aufgefallen'?[o]:[...entry.notes.filter(n=>n!=='Nichts aufgefallen'),o]})}>{o==='Nichts aufgefallen'?L(o,'Không có gì đặc biệt'):o==='Sonstiges'?L(o,'Khác'):obsLabel(o)}</button>)}</div>{entry.notes.includes('Sonstiges')&&<textarea aria-label={L('Notiz','Ghi chú')} value={entry.comment} onChange={e=>update({comment:e.target.value})}/>}</>}
    </div>
    <footer>{alternatives ? <>
      <button className="fj-later" onClick={()=>{showAlternatives(false);skip(true);update({value:'',safety:null,notes:['Abbruch']});stageTo(1)}}>{L('Nicht sicher durchführbar','Không thể thực hiện an toàn')}</button>
      <button className="fj-later" onClick={leave}>{L('Später fortsetzen','Tiếp tục sau')}</button>
    </> : stage===0?<><button className="g-btn g-btn--block" onClick={()=>{if(running){run(false);update({value:String(Math.min(30,Math.floor((performance.now()-start.current)/1000)))});stageTo(1)}else{skip(false);setNa(false);setSeconds(0);start.current=performance.now();run(true)}}}>{running?L('Stoppen','Dừng'):L('Timer starten','Bắt đầu bấm giờ')}</button>{!running && <button className="fj-later" onClick={()=>showAlternatives(true)}>{L('Nicht jetzt starten','Chưa sẵn sàng')}</button>}</>:<><button className="g-btn g-btn--block" disabled={!valid || (stage===3&&entry.notes.includes('Sonstiges')&&!entry.comment.trim())} onClick={()=>{if(stage<3)stageTo(stage+1);else{update({adventureSaved:true});next()}}}>{stage===3?L('Ergebnis speichern','Lưu kết quả'):L('Weiter','Tiếp tục')}</button><button className="fj-later" onClick={()=>stageTo(stage-1)}>{L('Zurück','Quay lại')}</button></>}
    </footer>
  </main>
}

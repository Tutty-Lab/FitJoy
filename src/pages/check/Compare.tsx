import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoldButton, Page, Plain, Says, Sheet, TopBar } from '../../components/Adventure'
import { BigCompass } from '../../components/adventureArt'
import { groupLabel, groupOf, groups, obsLabel, taskText, tasks, PROGRAM_DAYS } from '../../data/balanceCheck'
import { loadProfile } from '../../lib/profile'
import { testTasks, type Check, type Entry } from '../../lib/checks'
import { lang, L, locale } from '../../lib/i18n'
import './check.css'

const fmt = (d?: string) => d ? new Date(d).toLocaleDateString(locale) : '–'
const avgSafety = (c?: Check) => {
  const v = tasks.map(t => c?.entries[t.id]?.safety).filter((n): n is number => typeof n === 'number')
  return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toLocaleString(locale, { maximumFractionDigits: 1 }) : '–'
}
const remarks = (e?: Entry) => e ? [...e.notes.map(obsLabel), e.comment].filter(Boolean).join(', ') : ''

// Day 1 next to day 90, grouped Stehen / Gehen / Sitzen.
export default function Compare() {
  const navigate = useNavigate()
  const [again, setAgain] = useState(false)
  const { start, end } = loadProfile()?.checks ?? {}
  const back = () => (window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate('/', { replace: true })
  const top = <TopBar onBack={back} icon={<BigCompass />} title={L('Meine Ergebnisse', 'Kết quả của tôi', 'My results')} />
  const draft = testTasks()
  const dayOne = L('Tag 1', 'Ngày 1'), dayEnd = `${L('Tag', 'Ngày')} ${PROGRAM_DAYS}`

  if (!start && !end) return <Page className="is-quest">
    {top}
    <Says className="is-tall">
      <strong>{draft ? L(`Du hast schon ${draft} von 18 Aufgaben.`, `Bạn đã làm ${draft}/18 bài rồi.`, `You’ve already done ${draft} of 18 tasks.`) : L('Noch keine Ergebnisse', 'Chưa có kết quả')}</strong>
      <p>{draft ? L('Wir machen genau dort weiter.', 'Mình làm tiếp từ chỗ đó nhé.', 'Let’s continue right there.') : L('Lass uns herausfinden, wie gut wir aufeinander eingespielt sind.', 'Cùng xem chúng ta phối hợp với nhau tốt đến đâu nhé.', 'Let’s find out how well we work together.')}</p>
    </Says>
    <div className="adv-foot"><GoldButton onClick={() => navigate('/check/start')}>{draft ? L('Selbsttest fortsetzen', 'Làm tiếp bài tự kiểm tra', 'Continue the self-test') : L('Meinen Selbsttest starten', 'Bắt đầu bài tự kiểm tra')}</GoldButton></div>
  </Page>

  const cell = (c: Check | undefined, id: string, unit: string) => {
    const e = c?.entries[id]
    return <td>{e?.value ? <>{e.value}<small>{unit} · {e.safety ?? '–'}/10</small></> : '–'}</td>
  }
  return <Page className="is-quest">
    {top}
    {end && <section className="adv-card">
      <h1>{L('Danke für deine ehrliche Bestandsaufnahme!', 'Cảm ơn bạn đã thành thật nhìn lại!')}</h1>
      <p>{L('Dein stiller Regisseur sagt Danke für deine Aufmerksamkeit! Drei Monate lang hast du dir immer wieder deine persönlichen Minuten geschenkt – und heute haben wir geschaut, wo du stehst.', 'Người đạo diễn thầm lặng cảm ơn sự chú tâm của bạn! Suốt ba tháng, bạn đã đều đặn dành cho mình những phút riêng – và hôm nay ta đã xem bạn đang ở đâu.')}</p>
      <p>{L('Vielleicht spürst und siehst du heute schon deutliche Veränderungen – vielleicht wirken deine Werte auf den ersten Blick aber auch noch sehr vertraut. Beides ist ein wertvolles Zeichen für dich:', 'Có thể hôm nay bạn đã cảm nhận và thấy rõ thay đổi – cũng có thể kết quả thoạt nhìn vẫn rất quen thuộc. Cả hai đều là dấu hiệu quý giá:')}</p>
      <p><b>{L('Du siehst Veränderungen?', 'Bạn thấy có thay đổi?')}</b> {L('Wunderbar! Dein System reagiert bereits spürbar auf deine regelmäßige Zuwendung.', 'Tuyệt vời! Cơ thể bạn đã phản hồi rõ rệt với sự chăm sóc đều đặn.')}</p>
      <p><b>{L('Du siehst bekannte Werte?', 'Bạn thấy kết quả quen thuộc?')}</b> {L('Genau so wichtig! Das Gleichgewichtssystem arbeitet oft lange im Verborgenen, stabilisiert im Hintergrund, stoppt schleichenden Abbau und fängt Alltagsstress ab, bevor es nach außen im Test sichtbar wird.', 'Điều này cũng quan trọng không kém! Hệ thăng bằng thường làm việc thầm lặng rất lâu: ổn định từ bên trong, ngăn suy giảm âm thầm và hấp thụ căng thẳng thường ngày trước khi điều đó hiện rõ trong bài kiểm tra.')}</p>
      <p className="adv-thought">{L('Das Wichtigste ist: Du hast drei Monate lang das Fundament gelegt.', 'Điều quan trọng nhất: bạn đã xây nền móng suốt ba tháng.')}<br />{L('„Gras wächst nicht schneller, wenn man daran zieht – ich vertraue meinem eigenen Tempo.“', '“Cỏ không mọc nhanh hơn khi ta kéo nó – tôi tin vào nhịp độ của chính mình.”')}</p>
    </section>}

    <section className="adv-card">
      <h2>{L('Gefühlte Sicherheit', 'Mức cảm thấy vững', 'How steady you felt')}</h2>
      <div className="cmp-avg">
        {[[dayOne, start], [dayEnd, end]].map(([name, c]) => <div key={name as string}><small>{name as string}</small><b>{avgSafety(c as Check | undefined)}</b><span>{c ? fmt((c as Check).date) : L('noch offen', 'chưa làm', 'still open')}</span></div>)}
      </div>
    </section>

    {groups.map(g => <section key={g} className="adv-card">
      <h2>{groupLabel(g)}</h2>
      <table className="cmp" lang={lang}>
        <thead><tr><th scope="col">{L('Aufgabe', 'Bài', 'Task')}</th><th scope="col">{dayOne}</th><th scope="col">{dayEnd}</th></tr></thead>
        <tbody>{tasks.map((t, i) => {
          if (groupOf(i) !== g) return null
          const text = taskText(t), a = remarks(start?.entries[t.id]), b = remarks(end?.entries[t.id])
          return <tr key={t.id}><td>{i + 1}. {text.title}{a && <small>{dayOne}: {a}</small>}{b && <small>{dayEnd}: {b}</small>}</td>{cell(start, t.id, text.unit)}{cell(end, t.id, text.unit)}</tr>
        })}</tbody>
      </table>
    </section>)}

    <div className="adv-foot">
      {!start && <GoldButton onClick={() => navigate('/check/start')}>{L('Check starten', 'Bắt đầu kiểm tra')}</GoldButton>}
      {start && <Plain onClick={() => setAgain(true)}>{L('Selbsttest neu starten', 'Làm lại bài tự kiểm tra')}</Plain>}
    </div>
    {again && <Sheet title={L('Selbsttest neu starten?', 'Làm lại từ đầu?', 'Start the self-test again?')} onClose={() => setAgain(false)}>
      <p>{L('Deine Werte von Tag 1 bleiben stehen, bis du alle 18 Aufgaben neu gespeichert hast.', 'Kết quả ngày 1 vẫn được giữ cho đến khi bạn lưu xong cả 18 bài mới.', 'Your day 1 results stay until all 18 tasks are saved again.')}</p>
      <GoldButton onClick={() => { localStorage.removeItem('fitjoy.checkDraft.start'); navigate('/check/start') }}>{L('Neu starten', 'Làm lại', 'Start again')}</GoldButton>
      <Plain onClick={() => setAgain(false)}>{L('Abbrechen', 'Huỷ', 'Cancel')}</Plain>
    </Sheet>}
  </Page>
}

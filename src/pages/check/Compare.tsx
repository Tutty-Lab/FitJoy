import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackKey, GoldButton, Hearts, Sheet } from '../../components/Adventure'
import { InkChest, InkDone, InkTest } from '../../components/inkIcons'
import { groupLabel, groupOf, groups, obsLabel, taskText, tasks, PROGRAM_DAYS } from '../../data/balanceCheck'
import { loadProfile } from '../../lib/profile'
import { avgSafety, PART_SIZE, PARTS, partsDone, testLabel, testTasks, type Entry } from '../../lib/checks'
import { L, locale } from '../../lib/i18n'
import Buddy from '../../components/Buddy'
import '../settings.css'
import './results.css'

const fmt = (d?: string) => d ? new Date(d).toLocaleDateString(locale) : ''
const one = (n?: number) => n === undefined ? '–' : n.toLocaleString(locale, { maximumFractionDigits: 1 })
const remarks = (e?: Entry) => e ? [...e.notes.map(obsLabel), e.comment].filter(Boolean).join(', ') : ''

/** My results in the ink style of Settings: Vestibu points at the felt steadiness of day 1 (and of the last day once
    it is done), then the 18 tasks in three short lists, Stand / Walk / Sit, each with its value and how steady it felt. */
export default function Compare() {
  const navigate = useNavigate()
  const [again, setAgain] = useState(false)
  const { start, end } = loadProfile()?.checks ?? {}
  const back = () => (window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate('/', { replace: true })
  const dayOne = L('Tag 1', 'Ngày 1'), dayEnd = `${L('Tag', 'Ngày')} ${PROGRAM_DAYS}`
  const top = <header className="st-top"><BackKey onClick={back} /><h1>{L('Meine Ergebnisse', 'Kết quả của tôi', 'My results')}</h1><Hearts /></header>

  if (!start && !end) {
    const done = testTasks(), parts = partsDone()
    return <main className="adv-page is-flow is-ink st rs">
      <div className="adv-col">
        {top}
        <section className="st-hello">
          <div className="st-talk">
            <p className="st-tag">{L('Selbsttest', 'Tự kiểm tra', 'Self-test')}</p>
            <h2>{parts ? L(`Teil ${parts} von ${PARTS} geschafft!`, `Xong phần ${parts}/${PARTS} rồi!`, `Part ${parts} of ${PARTS} done!`)
              : done ? L(`Schon ${done} von 18 Aufgaben`, `Đã làm ${done}/18 bài`, `${done} of 18 tasks done`) : L('Noch keine Ergebnisse', 'Chưa có kết quả', 'No results yet')}</h2>
            <p>{L('Wenn alle drei Teile fertig sind, stehen deine Werte hier.', 'Làm xong cả 3 phần thì kết quả của bạn sẽ hiện ở đây.', 'Once all three parts are done, your results appear here.')}</p>
            <span className="rs-parts" aria-hidden="true">{Array.from({ length: PARTS }, (_, i) => <i key={i} className={i < parts ? 'is-done' : ''} />)}</span>
          </div>
          <Buddy act="show" box={[0, -16, 430, 540]} flip />
        </section>
        <h3>{L('Die drei Teile', 'Ba phần của bài', 'The three parts')}<small>{L('Je etwa 10 Minuten, Pausen dazwischen', 'Mỗi phần khoảng 10 phút, nghỉ giữa các phần', 'About 10 minutes each, breaks in between')}</small></h3>
        <div className="st-list">
          {Array.from({ length: PARTS }, (_, i) => <div key={i} className={`st-row rs-part ${i < parts ? 'is-done' : i === parts ? 'is-now' : ''}`}>
            <span className="rs-n">{i + 1}</span>
            <b>{L(`Teil ${i + 1}`, `Phần ${i + 1}`, `Part ${i + 1}`)}<small>{L(`Aufgaben ${i * PART_SIZE + 1}–${Math.min(18, (i + 1) * PART_SIZE)}`, `Bài ${i * PART_SIZE + 1}–${Math.min(18, (i + 1) * PART_SIZE)}`, `Tasks ${i * PART_SIZE + 1}–${Math.min(18, (i + 1) * PART_SIZE)}`)}</small></b>
            {i < parts ? <InkDone className="rs-end" /> : i === parts ? <span className="rs-now">{L('als Nächstes', 'tiếp theo', 'next')}</span> : null}
          </div>)}
        </div>
        <footer className="rs-foot"><GoldButton art={<InkTest />} onClick={() => navigate('/check/start')}>{testLabel()}</GoldButton></footer>
      </div>
    </main>
  }

  const steadyOne = avgSafety(start), steadyEnd = avgSafety(end)
  const value = (e: Entry | undefined, unit: string, label?: string) => <span className={`rs-v ${e?.value.trim() ? '' : 'is-none'}`}>
    {label && <em>{label}</em>}
    {!e ? '–' : e.value.trim() ? <><b>{e.value}<small> {unit}</small></b><small>{L('sicher', 'vững', 'steady')} {e.safety ?? '–'}/10</small></> : L('übersprungen', 'bỏ qua', 'skipped')}
  </span>

  return <main className="adv-page is-flow is-ink st rs">
    <div className="adv-col">
      {top}
      <section className="st-hello">
        <div className="st-talk">
          <p className="st-tag">{end ? `${dayOne} · ${dayEnd}` : `${dayOne} · ${fmt(start?.date)}`}</p>
          <h2>{end ? L('Seite an Seite', 'Đặt cạnh nhau', 'Side by side') : L('Dein Startpunkt', 'Điểm xuất phát của bạn', 'Your starting point')}</h2>
          <p>{end ? L('So kannst du selbst sehen, wo du heute stehst.', 'Để bạn tự nhìn lại hôm nay mình đang ở đâu.', 'So you can see for yourself where you stand today.')
            : L(`Nach ${PROGRAM_DAYS} Tagen machst du den Test noch einmal, dann stehen beide nebeneinander.`, `Sau ${PROGRAM_DAYS} ngày bạn làm lại bài này, hai lần sẽ đặt cạnh nhau.`, `After ${PROGRAM_DAYS} days you do the test again, then both stand side by side.`)}</p>
        </div>
        <Buddy act="show" box={[0, -16, 430, 540]} flip />
      </section>

      {start && end && <GoldButton className="rs-code" art={<InkChest />} onClick={() => navigate('/treasure', { state: { from: '/compare' } })}>{L('Mein Gleichgewichts-Code', 'Mật mã cân bằng của tôi', 'My balance code')}</GoldButton>}

      {end && <section className="rs-thanks">
        <h2>{L('Danke für deine ehrliche Bestandsaufnahme!', 'Cảm ơn bạn đã thành thật nhìn lại!')}</h2>
        <p>{L('Dein stiller Regisseur sagt Danke für deine Aufmerksamkeit! Drei Monate lang hast du dir immer wieder deine persönlichen Minuten geschenkt – und heute haben wir geschaut, wo du stehst.', 'Người đạo diễn thầm lặng cảm ơn sự chú tâm của bạn! Suốt ba tháng, bạn đã đều đặn dành cho mình những phút riêng – và hôm nay ta đã xem bạn đang ở đâu.')}</p>
        <p>{L('Vielleicht spürst und siehst du heute schon deutliche Veränderungen – vielleicht wirken deine Werte auf den ersten Blick aber auch noch sehr vertraut. Beides ist ein wertvolles Zeichen für dich:', 'Có thể hôm nay bạn đã cảm nhận và thấy rõ thay đổi – cũng có thể kết quả thoạt nhìn vẫn rất quen thuộc. Cả hai đều là dấu hiệu quý giá:')}</p>
        <p><b>{L('Du siehst Veränderungen?', 'Bạn thấy có thay đổi?')}</b> {L('Wunderbar! Dein System reagiert bereits spürbar auf deine regelmäßige Zuwendung.', 'Tuyệt vời! Cơ thể bạn đã phản hồi rõ rệt với sự chăm sóc đều đặn.')}</p>
        <p><b>{L('Du siehst bekannte Werte?', 'Bạn thấy kết quả quen thuộc?')}</b> {L('Genau so wichtig! Das Gleichgewichtssystem arbeitet oft lange im Verborgenen, stabilisiert im Hintergrund, stoppt schleichenden Abbau und fängt Alltagsstress ab, bevor es nach außen im Test sichtbar wird.', 'Điều này cũng quan trọng không kém! Hệ thăng bằng thường làm việc thầm lặng rất lâu: ổn định từ bên trong, ngăn suy giảm âm thầm và hấp thụ căng thẳng thường ngày trước khi điều đó hiện rõ trong bài kiểm tra.')}</p>
        <p className="rs-thought">{L('Das Wichtigste ist: Du hast drei Monate lang das Fundament gelegt.', 'Điều quan trọng nhất: bạn đã xây nền móng suốt ba tháng.')}<br />{L('„Gras wächst nicht schneller, wenn man daran zieht – ich vertraue meinem eigenen Tempo.“', '“Cỏ không mọc nhanh hơn khi ta kéo nó – tôi tin vào nhịp độ của chính mình.”')}</p>
      </section>}

      <h3>{L('Gefühlte Sicherheit', 'Mức cảm thấy vững', 'How steady you felt')}<small>{L('Durchschnitt der 18 Aufgaben, von 1 bis 10', 'Trung bình 18 bài, từ 1 đến 10', 'Average of the 18 tasks, from 1 to 10')}</small></h3>
      <div className="rs-steady">
        {([[dayOne, start, steadyOne], [dayEnd, end, steadyEnd]] as const).map(([name, c, n], i) => <div key={i} className={c ? 'is-done' : 'is-open'}>
          <span className="rs-when">{name}</span>
          {c ? <><b>{one(n)}<small>/10</small></b><span className="rs-meter" aria-hidden="true"><i style={{ width: `${(n ?? 0) * 10}%` }} /></span><small>{fmt(c.date)}</small></>
            : <><b className="is-later">{L('später', 'sau này', 'later')}</b><small>{L(`Nach ${PROGRAM_DAYS} Tagen`, `Sau ${PROGRAM_DAYS} ngày tập`, `After ${PROGRAM_DAYS} days`)}</small></>}
        </div>)}
      </div>

      {groups.map(g => <section key={g} className="rs-group">
        <h3>{groupLabel(g)}</h3>
        <div className="st-list">
          {tasks.map((t, i) => {
            if (groupOf(i) !== g) return null
            const text = taskText(t), a = remarks(start?.entries[t.id]), b = remarks(end?.entries[t.id])
            return <div key={t.id} className={`st-row rs-row ${end ? 'is-two' : ''}`}>
              <span className="rs-n">{i + 1}</span>
              <b>{text.title}{a && <small>{end ? `${dayOne}: ` : ''}{a}</small>}{b && <small>{dayEnd}: {b}</small>}</b>
              <span className="rs-vals">
                {value(start?.entries[t.id], text.unit, end ? dayOne : undefined)}
                {end && value(end.entries[t.id], text.unit, dayEnd)}
              </span>
            </div>
          })}
        </div>
      </section>)}

      <footer className="rs-foot">
        {!start && <GoldButton art={<InkTest />} onClick={() => navigate('/check/start')}>{L('Selbsttest starten', 'Làm bài tự kiểm tra', 'Start the self-test')}</GoldButton>}
        {start && !end && <button type="button" className="st-link" onClick={() => setAgain(true)}>{L('Selbsttest neu starten', 'Làm lại bài tự kiểm tra', 'Start the self-test again')}</button>}
      </footer>
    </div>
    {again && <Sheet title={L('Selbsttest neu starten?', 'Làm lại từ đầu?', 'Start the self-test again?')} onClose={() => setAgain(false)}>
      <p className="st-warn">{L('Deine Werte von Tag 1 bleiben stehen, bis du alle 18 Aufgaben neu gespeichert hast.', 'Kết quả ngày 1 vẫn được giữ cho đến khi bạn lưu xong cả 18 bài mới.', 'Your day 1 results stay until all 18 tasks are saved again.')}</p>
      <GoldButton onClick={() => { localStorage.removeItem('fitjoy.checkDraft.start'); navigate('/check/start') }}>{L('Neu starten', 'Làm lại', 'Start again')}</GoldButton>
      <button type="button" className="st-link rs-cancel" onClick={() => setAgain(false)}>{L('Abbrechen', 'Huỷ', 'Cancel')}</button>
    </Sheet>}
  </main>
}

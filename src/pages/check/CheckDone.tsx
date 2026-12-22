import { useEffect, useState } from 'react'
import { Chevron, GoldButton, Hearts } from '../../components/Adventure'
import { InkHome } from '../../components/inkIcons'
import { InFront, Place, type PlaceName } from '../../components/storyProps'
import { type Act, preloadVestibu, VestibuMotion } from '../../components/VestibuMotion'
import { PART_SIZE, PARTS } from '../../lib/checks'
import { playGameSound } from '../../lib/gameAudio'
import { L } from '../../lib/i18n'

// After all 18 tasks of day 1, told by Vestibu like the intro: thank you, what the test says, and the plan from today on. *Stars* mark highlighted words.
const beats = (): { place: PlaceName; act: Act; words: string }[] => [
  { place: 'square', act: 'dance', words: L(
    '*Geschafft!* Danke für deine Aufmerksamkeit. Du hast dir gerade eine Zeit nur für dich und dein inneres Gleichgewicht genommen – darauf kannst du *wirklich stolz* sein.',
    '*Xong rồi!* Cảm ơn bạn đã dành sự chú ý cho mình. Bạn vừa có một khoảng thời gian chỉ cho bản thân và sự thăng bằng bên trong – bạn *thật sự có thể tự hào*.',
    '*Done!* Thank you for your attention. You’ve just taken time only for yourself and your inner balance – you can be *truly proud* of that.') },
  { place: 'sheet', act: 'point', words: L(
    'Ich habe mir genau angeschaut, wie wir beide zusammenspielen. Egal, wie sich die einzelnen Übungen angefühlt haben: Dein Gleichgewichtssystem ist *lernfähig in jedem Alter*. Genau hier setzen wir jetzt gemeinsam an.',
    'Mình đã xem kỹ hai ta phối hợp với nhau thế nào. Dù từng bài mang lại cảm giác ra sao, hệ thăng bằng của bạn *ở tuổi nào cũng học được*. Chúng ta sẽ cùng bắt đầu từ chính điểm này.',
    'I watched closely how the two of us work together. However each exercise felt: your balance system *can learn at any age*. This is exactly where we start together.') },
  { place: 'path', act: 'march', words: L(
    '*Dein persönlicher Plan steht bereit:* Ab jetzt begleite ich dich *3 × 1 Minute* täglich. So, wie es dir am besten möglich ist. Ganz ohne Stress, überall machbar. Und wenn du mal Lust auf mehr hast, warten *freiwillige Bonus-Minuten* auf dich.',
    '*Lộ trình riêng của bạn đã sẵn sàng!* Từ giờ mình đồng hành cùng bạn *3 × 1 phút* mỗi ngày, theo cách hợp với bạn nhất. Không áp lực, tập ở đâu cũng được. Khi nào muốn tập thêm thì đã có *những phút bonus không bắt buộc*.',
    '*Your personal plan is ready:* From now on I’ll be with you for *3 × 1 minute* a day, in the way that suits you best. No stress, and you can do it anywhere. And whenever you feel like more, *optional bonus minutes* are waiting for you.') },
]
const marked = (text: string) => text.split('*').map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)

export default function CheckDone({ leave }: { leave: () => void }) {
  const [beat, setBeat] = useState(0)
  const story = beats(), { place, act, words } = story[beat], last = beat === story.length - 1
  useEffect(() => { void preloadVestibu(); playGameSound('streak') }, [])
  return <main className="adv-page is-ink is-check"><div className="adv-col">
    <header className="adv-top chk-head">
      <span className="chk-bar" aria-hidden="true"><i style={{ width: '100%' }} /></span>
      <b className="chk-count"><small>{L('Teil', 'Phần', 'Part')} {PARTS}/{PARTS}</small>{PART_SIZE}/{PART_SIZE}</b>
      <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={leave}><InkHome /></button>
    </header>
    <div className="adv-scene is-place"><div key={place} className="adv-study"><Place name={place} /><VestibuMotion act={act}><InFront name={place} /></VestibuMotion></div></div>
    <article className="adv-talk chk-done">
      <header><span>Vestibu</span><span className="adv-beats" aria-hidden="true">{story.map((b, i) => <i key={b.place} className={i <= beat ? 'is-on' : ''} />)}</span></header>
      <p key={beat} aria-live="polite">{marked(words)}</p>
    </article>
    <div className="adv-actions">
      {beat > 0 && <button type="button" className="adv-sq" aria-label={L('Zurück', 'Quay lại', 'Back')} onClick={() => setBeat(beat - 1)}><Chevron /></button>}
      <GoldButton next onClick={() => last ? leave() : setBeat(beat + 1)}>{last ? L('Meine heutige Übung ansehen', 'Xem bài tập hôm nay') : L('Weiter', 'Tiếp tục')}</GoldButton>
    </div>
  </div></main>
}

// Before the second self-test, after 90 days: first where we stand, then what it needs. Told by Vestibu, with the client's words.
const againBeats = (): { place: PlaceName; act: Act; words: string; key?: string }[] => [
  { place: 'square', act: 'dance', words: L(
    '*Dein stiller Regisseur zieht den Hut vor dir!* Drei Monate lang hast du dir immer wieder deine persönlichen Minuten geschenkt und deinem Gleichgewichtssystem wertvolle Aufmerksamkeit gegeben.',
    '*Người đạo diễn thầm lặng ngả mũ trước bạn!* Suốt ba tháng, bạn đã đều đặn dành cho mình những phút riêng và dành cho hệ thăng bằng sự quan tâm quý giá.',
    '*Your quiet director takes a bow to you!* For three months you kept giving yourself your own minutes and gave your balance system valuable attention.') },
  { place: 'path', act: 'march', words: L(
    'Jetzt nehmen wir uns Zeit für eine neue Standortbestimmung: Wie fühlt sich *deine Balance heute* im Vergleich zu *vor 90 Tagen* an?',
    'Giờ hãy dành thời gian xem lại bạn đang ở đâu: *hôm nay* bạn cảm thấy thăng bằng thế nào so với *90 ngày trước*?',
    'Now let’s take a fresh look at where you are: how does *your balance today* feel compared with *90 days ago*?') },
  { place: 'sheet', act: 'point', key: L('Jetzt Selbsttest starten', 'Bắt đầu tự kiểm tra', 'Start the self-test now'), words: L(
    'Lass uns das mit einem *zweiten Selbsttest* gemeinsam anschauen. Ganz ohne Leistungsdruck – es geht nicht um „besser“ oder „schlechter“, sondern darum, *wo du heute stehst*.',
    'Hãy cùng xem qua *bài tự kiểm tra lần hai*. Hoàn toàn không áp lực – không phải chuyện “tốt hơn” hay “kém hơn”, mà là *hôm nay bạn đang ở đâu*.',
    'Let’s look at it together with a *second self-test*. No pressure at all – it isn’t about “better” or “worse”, only about *where you are today*.') },
  { place: 'night', act: 'quiet', words: L(
    '*Bereit für deinen Vorher-Nachher-Vergleich?* Damit wir deine Werte von heute mit Tag 1 vergleichen können, gelten dieselben Bedingungen wie beim ersten Mal: *3 Teile*, je etwa *10 ruhige Minuten*.',
    '*Sẵn sàng so sánh trước và sau?* Để so kết quả hôm nay với ngày 1, điều kiện sẽ giống như lần đầu: *3 phần*, mỗi phần khoảng *10 phút yên tĩnh*.',
    '*Ready for your before-and-after comparison?* So that we can compare today with day 1, the conditions are the same as the first time: *3 parts*, about *10 quiet minutes* each.') },
  { place: 'meadow', act: 'wide', words: L(
    'Eine frei begehbare Fläche von *ca. 3 Metern*, damit du dich sicher bewegen kannst.',
    'Thêm một chỗ trống *khoảng 3 mét* để bạn di chuyển an toàn.',
    'A clear space of *about 3 metres*, so you can move safely.') },
  { place: 'room', act: 'press', key: L('Vergleich starten!', 'Bắt đầu so sánh!', 'Start comparing!'), words: L(
    'Und einen *stabilen Stuhl* für die Übungen und deine Sicherheit. *Kein Wettkampf*: Bei Schwindel Pause machen und hinsetzen.',
    'Và một *chiếc ghế chắc chắn* cho bài tập và sự an toàn của bạn. *Không phải cuộc thi*: chóng mặt thì nghỉ và ngồi xuống.',
    'And a *sturdy chair* for the exercises and your safety. *This is not a contest*: if you feel dizzy, pause and sit down.') },
]
export function CheckAgain({ start, leave }: { start: () => void; leave: () => void }) {
  const [beat, setBeat] = useState(0)
  const story = againBeats(), { place, act, words, key } = story[beat], needs = beat >= 3
  useEffect(() => { void preloadVestibu() }, [])
  return <main className="adv-page is-ink is-check"><div className="adv-col">
    <header className="adv-top chk-head">
      <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={leave}><InkHome /></button>
      <Hearts />
    </header>
    <div className="adv-scene is-place"><div key={place} className="adv-study"><Place name={place} /><VestibuMotion act={act}><InFront name={place} /></VestibuMotion></div>
      <span className="adv-chapter">{needs ? L('Dein Selbsttest', 'Bài tự kiểm tra', 'Your self-test') : L('Nach 90 Tagen', 'Sau 90 ngày', 'After 90 days')}</span></div>
    <article className="adv-talk chk-done">
      <header><span>Vestibu</span><span className="adv-beats" aria-hidden="true">{[0, 1, 2].map(i => <i key={i} className={i <= beat % 3 ? 'is-on' : ''} />)}</span></header>
      <p key={beat} aria-live="polite">{marked(words)}</p>
    </article>
    <div className="adv-actions">
      {beat > 0 && <button type="button" className="adv-sq" aria-label={L('Zurück', 'Quay lại', 'Back')} onClick={() => setBeat(beat - 1)}><Chevron /></button>}
      <GoldButton next onClick={() => beat === story.length - 1 ? start() : setBeat(beat + 1)}>{key ?? (needs ? L('Habe ich!', 'Có rồi!', 'I’ve got that!') : L('Weiter', 'Tiếp tục', 'Continue'))}</GoldButton>
    </div>
  </div></main>
}

/** After part 1 or 2 of 3: Vestibu sits down for a pause. On now, or later from Home; practising opens only after all three parts. */
export function PartDone({ part, go, later, isStart = true }: { part: number; go: () => void; later: () => void; isStart?: boolean }) {
  useEffect(() => { void preloadVestibu(); playGameSound('streak') }, [])
  const [place, act]: [PlaceName, Act] = part === 0 ? ['terrace', 'yay'] : ['garden', 'jump']
  const words = !isStart ? (part === 0
    ? L('*Teil 1 geschafft!* Gönn dir eine kleine Pause. Noch *2 Teile*, je etwa *10 Minuten* – gleich weiter oder später. Danach vergleichen wir mit Tag 1!',
      '*Xong phần 1 rồi!* Nghỉ một chút nhé. Còn *2 phần*, mỗi phần khoảng *10 phút* – làm luôn hay để lúc khác đều được. Xong hết là mình cùng so với ngày 1!',
      '*Part 1 done!* Take a little break. *2 parts* to go, about *10 minutes* each – now or later. Then we compare with day 1!')
    : L('*Teil 2 geschafft!* Nur noch *der letzte Teil*, etwa *10 Minuten*. Danach siehst du deinen Vergleich mit Tag 1!',
      '*Xong phần 2 rồi!* Chỉ còn *phần cuối*, khoảng *10 phút*. Xong là xem kết quả so với ngày 1!',
      '*Part 2 done!* Only *the last part* left, about *10 minutes*. Then you see how you compare with day 1!'))
    : part === 0
    ? L('*Teil 1 geschafft!* Gönn dir eine kleine Pause. Noch *2 Teile*, je etwa *10 Minuten* – gleich weiter oder später, wie es dir passt. Danach üben wir zusammen!',
      '*Xong phần 1 rồi!* Nghỉ một chút nhé. Còn *2 phần*, mỗi phần khoảng *10 phút* – làm luôn hay để lúc khác đều được. Xong hết là mình cùng tập!',
      '*Part 1 done!* Take a little break. *2 parts* to go, about *10 minutes* each – now or later, as you like. Then we practise together!')
    : L('*Teil 2 geschafft!* Nur noch *der letzte Teil*, etwa *10 Minuten*. Danach beginnen deine täglichen Minuten!',
      '*Xong phần 2 rồi!* Chỉ còn *phần cuối*, khoảng *10 phút*. Xong là bắt đầu những phút tập mỗi ngày!',
      '*Part 2 done!* Only *the last part* left, about *10 minutes*. Then your daily minutes begin!')
  return <main className="adv-page is-ink is-check"><div className="adv-col">
    <header className="adv-top chk-head">
      <span className="chk-bar" aria-hidden="true"><i style={{ width: '100%' }} /></span>
      <b className="chk-count"><small>{L('Teil', 'Phần', 'Part')} {part + 1}/{PARTS}</small>{PART_SIZE}/{PART_SIZE}</b>
      <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={later}><InkHome /></button>
    </header>
    <div className="adv-scene is-place"><div className="adv-study"><Place name={place} /><VestibuMotion act={act}><InFront name={place} /></VestibuMotion></div></div>
    <article className="adv-talk chk-done">
      <header><span>Vestibu</span><span className="adv-beats chk-parts" aria-label={L(`${part + 1} von ${PARTS} Teilen`, `${part + 1}/${PARTS} phần`, `${part + 1} of ${PARTS} parts`)}>{Array.from({ length: PARTS }, (_, i) => <i key={i} className={i <= part ? 'is-on' : ''} />)}</span></header>
      <p aria-live="polite">{marked(words)}</p>
    </article>
    <div className="adv-actions"><GoldButton next onClick={go}>{L(`Weiter mit Teil ${part + 2}`, `Làm tiếp phần ${part + 2}`, `Go on with part ${part + 2}`)}</GoldButton></div>
    <button type="button" className="chk-later" onClick={later}>{L('Später weitermachen', 'Để lúc khác làm tiếp', 'Continue later')}</button>
  </div></main>
}

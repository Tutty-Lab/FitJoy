import { useNavigate } from 'react-router-dom'
import { BackKey, GoldButton, Hearts } from '../../components/Adventure'
import { DayPicture } from '../../components/DayPicture'
import { InkBook, InkPlus } from '../../components/inkIcons'
import { affirmationFor, type BonusExercise } from '../../data/program'
import { daySpot } from '../../data/mapPlaces'
import { dayTitle } from '../../data/story'
import { dayStoryText } from '../../data/storyDays'
import { L, quoted } from '../../lib/i18n'
import './day-story.css'

/** Story of the day, read after practising, on one sheet of paper in the ink style: the day's scene as on Home,
    the story, the day's thought and the bonus exercise below it, as the client asked. */
export default function DayStoryPage({ day, bonus, onDone }: { day: number; bonus?: BonusExercise; onDone: () => void }) {
  const navigate = useNavigate()
  const title = dayTitle(day), spot = daySpot(day)
  return <main className="adv-page is-flow is-ink ds">
    <div className="adv-col">
      <header className="ds-top"><BackKey onClick={onDone} /><h1>{L('Vestibus Zettel', 'Truyện hôm nay', 'Vestibu’s note')}</h1><Hearts /></header>
      <article className="ds-sheet">
        <p className="ds-tag">{L('Tag', 'Ngày')} {day} · {L(spot.de, spot.vi, spot.en)}</p>
        <h2>{L(title.de, title.vi, title.en)}</h2>
        <figure><DayPicture day={day} crop="wide" /></figure>
        <p className="ds-story">{dayStoryText(day)}</p>
        <p className="ds-thought"><small>{L('Dein Gedanke für heute', 'Lời nhắn dành cho hôm nay', 'Your thought for today')}</small>{quoted(affirmationFor(day))}</p>
        {bonus && <p className="ds-bonus"><InkPlus /><span><small>{L('Freiwillige Bonusübung', 'Bài bonus không bắt buộc', 'Optional bonus exercise')}</small>{bonus.titel}</span></p>}
      </article>
      <footer className="ds-foot">
        <GoldButton art={<InkBook />} onClick={() => navigate(`/journal/${day}`, { replace: true })}>{L('Im Tagebuch festhalten', 'Ghi vào nhật ký', 'Note it in the journal')}</GoldButton>
        <button type="button" className="ds-home" onClick={onDone}>{L('Zur Startseite', 'Về màn chính', 'Back to Home')}</button>
      </footer>
    </div>
  </main>
}

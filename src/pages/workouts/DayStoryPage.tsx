import { useNavigate } from 'react-router-dom'
import { GoldButton, Hearts, Page, Plain, TopBar } from '../../components/Adventure'
import { DayIcon, HouseIcon, OpenBookIcon, PlaceIcon, ScrollIcon } from '../../components/adventureArt'
import { InkPlus } from '../../components/inkIcons'
import { affirmationFor, type BonusExercise } from '../../data/program'
import { dayArt } from '../../data/dayArt'
import { daySpot } from '../../data/mapPlaces'
import { dayTitle } from '../../data/story'
import { dayStoryText } from '../../data/storyDays'
import { L, quoted } from '../../lib/i18n'
import '../journal.css'

/** Story of the day, read after practising. The day's thought and bonus exercise stand below it, as the client asked. */
export default function DayStoryPage({ day, bonus, onDone }: { day: number; bonus?: BonusExercise; onDone: () => void }) {
  const navigate = useNavigate()
  const title = dayTitle(day), spot = daySpot(day)
  return <Page>
    <TopBar icon={<ScrollIcon />} title={L('Vestibus Zettel', 'Truyện hôm nay', 'Vestibu’s note')} onBack={onDone} right={<Hearts />} />
    <article className="jr-page is-loose">
      <i className="jr-ribbon" aria-hidden="true" />
      <div className="jr-tags"><span className="jr-day"><DayIcon />{L('Tag', 'Ngày')} {String(day).padStart(2, '0')}</span><span className="jr-place"><PlaceIcon />{L(spot.de, spot.vi, spot.en)}</span></div>
      <h1>{L(title.de, title.vi, title.en)}</h1>
      <figure><img src={dayArt(day)} alt="" /></figure>
      <p className="jr-story">{dayStoryText(day)}</p>
      <p className="adv-thought"><small>{L('Dein Gedanke für heute', 'Lời nhắn dành cho hôm nay', 'Your thought for today')}</small>{quoted(affirmationFor(day))}</p>
      {bonus && <p className="jr-bonus"><InkPlus /><span><small>{L('Freiwillige Bonusübung', 'Bài bonus không bắt buộc', 'Optional bonus exercise')}</small>{bonus.titel}</span></p>}
    </article>
    <div className="adv-foot">
      <GoldButton art={<OpenBookIcon />} onClick={() => navigate(`/journal/${day}`, { replace: true })}>{L('Im Tagebuch festhalten', 'Ghi vào nhật ký', 'Note it in the journal')}</GoldButton>
      <Plain onClick={onDone}><HouseIcon />{L('Zur Startseite', 'Về màn chính')}</Plain>
    </div>
  </Page>
}

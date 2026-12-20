import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Check, ChevronRight } from 'lucide-react'
import { Hearts, Page, PlayDisc, pose, TopBar } from '../components/Adventure'
import { ChestIcon, DiceIcon, LockIcon, PuzzleIcon, StarIcon } from '../components/adventureArt'
import { InkBubbles, InkWheel } from '../components/inkIcons'
import { picture, filledForPhase, PIECES_PER_PHASE, PHASE_DAY } from '../components/PuzzleBoard'
import WayHome from '../components/WayHome'
import { GameDialog, Jigsaw } from '../components/CollectionGames'
import { FAVORITE_DAYS, GAME_DAYS, nextGameDay } from '../data/bonusSchedule'
import { exerciseById, localExercise } from '../data/program'
import { loadProfile } from '../lib/profile'
import { newPuzzle, readPuzzle, savePuzzle, type Puzzle } from '../lib/puzzle'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import './collection.css'

const titles = [L('Zuhause & Hafen', 'Nhà và bến cảng', 'Home and harbor'), L('Wald & Entdeckung', 'Khám phá khu rừng', 'Forest discoveries'), L('Küste & Leuchtturm', 'Bờ biển và hải đăng', 'Coast and lighthouse')]
const trailTitle = L('Der Heimweg', 'Đường về nhà', 'The way home')
const practice = L('Probepuzzle', 'Ghép tranh thử', 'Practice puzzle')

/** Games page: the weekly bonus game, the way home, the puzzles and the collected favourite exercises. */
export default function Collection() {
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const { completed, current } = useCompleted()
  const [view, open] = useState<number | 'trail' | null>(null)
  const [games, setGames] = useState(() => PHASE_DAY.map((_, i) => readPuzzle(i)))
  const [trial, setTrial] = useState(newPuzzle)
  const [saveError, setError] = useState(false)
  const earned = PHASE_DAY.map((_, i) => filledForPhase(i, completed))
  function save(i: number, next: Puzzle) {
    setGames(games.map((game, index) => index === i ? next : game))
    try { savePuzzle(i, next); setError(false) } catch { setError(true) }
  }
  const gameDay = nextGameDay(current)
  const today = gameDay === current && completed.includes(current)
  const favorites = Object.entries(loadProfile()?.favorites ?? {}).map(([day, id]) => ({ day: Number(day), exercise: exerciseById(id) })).sort((a, b) => a.day - b.day)

  return <Page className="games is-settings">
    <TopBar onBack={() => navigate(from === '/map' ? '/map' : '/', { replace: true })} icon={<DiceIcon />} title={L('Spiele', 'Trò chơi', 'Games')} right={<Hearts />} />

    <div className="adv-list">
      {gameDay && <button type="button" disabled={!today} onClick={() => navigate(`/workouts/${gameDay}?bonus=1`)}>
        <span>{GAME_DAYS[gameDay] === 'chest' ? <ChestIcon /> : GAME_DAYS[gameDay] === 'wheel' ? <InkWheel /> : <InkBubbles />}</span><b>{GAME_DAYS[gameDay] === 'chest' ? L('Schatztruhe', 'Rương kho báu', 'Treasure chest') : GAME_DAYS[gameDay] === 'wheel' ? L('Glücksrad', 'Vòng quay may mắn', 'Lucky wheel') : L('Seifenblasen', 'Bong bóng bí mật', 'Bubbles')}
          <small>{today ? L('Heute ist Spieltag!', 'Hôm nay là ngày trò chơi!', 'Today is game day!') : gameDay === current ? L('Heute nach deiner ersten Minute', 'Mở hôm nay, sau phút tập đầu', 'Today, after your first minute') : L(`Am Tag ${gameDay}, nach deiner Übung`, `Ngày ${gameDay}, sau khi tập`, `On day ${gameDay}, after your exercise`)}</small></b>
        {today ? <PlayDisc /> : <LockIcon className="is-lock" />}
      </button>}
      <button type="button" onClick={() => open('trail')}>
        <span><img src={pose('face')} alt="" /></span><b>{trailTitle}<small>{L('Drehe die Wege für Vestibu', 'Xoay đường dẫn Vestibu về nhà', 'Turn the tiles to guide Vestibu home')}</small></b><PlayDisc />
      </button>
    </div>

    <h2>{L('Puzzle', 'Ghép tranh', 'Puzzles')}<small>{L('Ein Teil pro Übungstag', 'Mỗi ngày tập mở một mảnh ghép', 'One piece per practice day')}</small></h2>
    <div className="adv-list">
      {games.map(({ placed }, i) => {
        const done = placed.length === PIECES_PER_PHASE, available = earned[i] - placed.length
        return <button type="button" key={i} disabled={!earned[i]} onClick={() => open(i)}>
          <span className="is-picture"><img src={picture(i)} alt="" /></span>
          <b>{titles[i]}<small>{!earned[i] ? L(`Ab Tag ${i * 30 + 1}`, `Mở từ ngày ${i * 30 + 1}`, `Unlock on day ${i * 30 + 1}`)
            : <>{placed.length}/30{available > 0 && L(` · ${available} bereit`, ` · Có ${available} mảnh mới`, ` · ${available} ready`)}</>}</small></b>
          {!earned[i] ? <LockIcon className="is-lock" /> : done ? <Check size={22} strokeWidth={3.4} /> : <ChevronRight size={21} strokeWidth={3} />}
        </button>
      })}
      <button type="button" onClick={() => open(-1)}><span><PuzzleIcon /></span><b>{practice}<small>{L('Alle 30 Teile, ohne Speichern', 'Đủ 30 mảnh, không lưu lại', 'All 30 pieces, not saved')}</small></b><ChevronRight size={21} strokeWidth={3} /></button>
    </div>

    <h2>{L('Meine Lieblingsübungen', 'Bài yêu thích của tôi', 'My favourites')} {favorites.length}/{FAVORITE_DAYS.length}<small>{L('Jede Woche wählst du eine dazu', 'Mỗi tuần bạn chọn thêm một bài', 'You add one every week')}</small></h2>
    <div className="adv-list">
      {favorites.map(({ day, exercise }) => exercise && <button type="button" key={day} onClick={() => navigate(`/workouts/${current}?bonus=1`, { state: { bonus: localExercise(exercise), from: '/collection' } })}>
        <span><StarIcon /></span><b>{localExercise(exercise).titel}<small>{L(`Gewählt an Tag ${day}`, `Chọn ngày ${day}`, `Picked on day ${day}`)}</small></b><PlayDisc />
      </button>)}
      {!favorites.length && <p className="adv-hint">{L('An Tag 7 wählst du deine erste Lieblingsübung.', 'Đến ngày 7, bạn sẽ chọn bài yêu thích đầu tiên.', 'On day 7 you pick your first favourite.')}</p>}
    </div>

    {view !== null && <GameDialog title={view === 'trail' ? trailTitle : view < 0 ? practice : titles[view]} close={() => open(null)}>
      {view === 'trail' ? <WayHome /> : view < 0 ? <Jigsaw phase={0} unlocked={30} puzzle={trial} save={setTrial} /> : <Jigsaw phase={view} unlocked={earned[view]} puzzle={games[view]} save={next => save(view, next)} />}
      {saveError && <p role="alert">{L('Speichern fehlgeschlagen', 'Không thể lưu trên thiết bị này', 'Could not save on this device')}</p>}
    </GameDialog>}
  </Page>
}

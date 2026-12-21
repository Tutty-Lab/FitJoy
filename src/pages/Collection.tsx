import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BackKey, Hearts, pose } from '../components/Adventure'
import { InkBubbles, InkChest, InkDone, InkLock, InkPiece, InkPlay, InkStar, InkWheel } from '../components/inkIcons'
import { picture, filledForPhase, PIECES_PER_PHASE, PHASE_DAY } from '../components/PuzzleBoard'
import WayHome from '../components/WayHome'
import { GameDialog, Jigsaw } from '../components/CollectionGames'
import { FAVORITE_DAYS, GAME_DAYS, nextGameDay } from '../data/bonusSchedule'
import { exerciseById, localExercise } from '../data/program'
import { loadProfile } from '../lib/profile'
import { newPuzzle, readPuzzle, savePuzzle, type Puzzle } from '../lib/puzzle'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import './settings.css'
import './collection.css'

const titles = [L('Zuhause & Hafen', 'Nhà và bến cảng', 'Home and harbor'), L('Wald & Entdeckung', 'Khám phá khu rừng', 'Forest discoveries'), L('Küste & Leuchtturm', 'Bờ biển và hải đăng', 'Coast and lighthouse')]
const trailTitle = L('Der Heimweg', 'Đường về nhà', 'The way home')
const practice = L('Probepuzzle', 'Ghép tranh thử', 'Practice puzzle')
const gameNames = { chest: L('Schatztruhe', 'Rương kho báu', 'Treasure chest'), wheel: L('Glücksrad', 'Vòng quay may mắn', 'Lucky wheel'), bubbles: L('Seifenblasen', 'Bong bóng bí mật', 'Bubbles') }

/** Games page in the ink style of Home and Settings: two game tiles side by side, the three puzzles of the
    journey with how many pieces wait, and the favourite exercises collected every week. */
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
  const kind = gameDay ? GAME_DAYS[gameDay] : undefined
  const favorites = Object.entries(loadProfile()?.favorites ?? {}).map(([day, id]) => ({ day: Number(day), exercise: exerciseById(id) })).filter(f => f.exercise).sort((a, b) => a.day - b.day)

  return <main className="adv-page is-flow is-ink st gm">
    <div className="adv-col">
      <header className="st-top"><BackKey onClick={() => navigate(from === '/map' ? '/map' : '/', { replace: true })} /><h1>{L('Spiele', 'Trò chơi', 'Games')}</h1><Hearts /></header>

      <div className="gm-pair">
        {kind && <button type="button" className={`gm-tile ${today ? 'is-today' : 'is-later'}`} disabled={!today} onClick={() => navigate(`/workouts/${gameDay}?bonus=1`)}>
          <span className="gm-when">{today ? L('Heute!', 'Hôm nay!', 'Today!') : L(`Tag ${gameDay}`, `Ngày ${gameDay}`, `Day ${gameDay}`)}</span>
          {kind === 'chest' ? <InkChest /> : kind === 'wheel' ? <InkWheel /> : <InkBubbles />}
          <b>{gameNames[kind]}</b>
          <small>{today ? L('Spieltag – los geht’s', 'Ngày trò chơi – chơi thôi', 'Game day – let’s play') : gameDay === current ? L('Nach deiner ersten Minute', 'Mở sau phút tập đầu', 'After your first minute') : L('Öffnet nach der Übung', 'Mở sau khi tập hôm đó', 'Opens after that day’s practice')}</small>
          <i className="gm-badge">{today ? <InkPlay /> : <InkLock />}</i>
        </button>}
        <button type="button" className="gm-tile" onClick={() => open('trail')}>
          <img src={pose('face')} alt="" />
          <b>{trailTitle}</b>
          <small>{L('Drehe die Wege für Vestibu', 'Xoay ô, dẫn Vestibu về nhà', 'Turn the tiles to guide Vestibu')}</small>
          <i className="gm-badge"><InkPlay /></i>
        </button>
      </div>

      <h3>{L('Puzzle', 'Ghép tranh', 'Puzzles')}<small>{L('Jeder Übungstag öffnet ein Teil', 'Mỗi ngày tập mở một mảnh ghép', 'Every practice day opens a piece')}</small></h3>
      <div className="st-list gm-puzzles">
        {games.map(({ placed }, i) => {
          const locked = !earned[i], done = placed.length === PIECES_PER_PHASE, waiting = earned[i] - placed.length
          return <button type="button" key={i} className={`st-row ${locked ? 'is-locked' : ''}`} disabled={locked} onClick={() => open(i)}>
            <span className="gm-pic"><img src={picture(i)} alt="" /></span>
            <b>{titles[i]}
              {locked ? <small>{L(`Ab Tag ${i * 30 + 1}`, `Mở từ ngày ${i * 30 + 1}`, `Opens on day ${i * 30 + 1}`)}</small>
                : <span className="gm-count"><span className="gm-bar" aria-hidden="true"><i style={{ width: `${placed.length / PIECES_PER_PHASE * 100}%` }} /><em style={{ width: `${Math.max(0, waiting) / PIECES_PER_PHASE * 100}%` }} /></span>{placed.length}/{PIECES_PER_PHASE}</span>}
            </b>
            {locked ? <InkLock className="gm-end" /> : done ? <InkDone className="gm-end" />
              : waiting > 0 ? <span className="gm-new" aria-label={L(`${waiting} neue Teile`, `${waiting} mảnh mới`, `${waiting} new pieces`)}>+{waiting}</span>
              : <i className="st-go" aria-hidden="true" />}
          </button>
        })}
        <button type="button" className="st-row" onClick={() => open(-1)}>
          <span className="gm-pic is-icon"><InkPiece /></span>
          <b>{practice}<small>{L('Alle 30 Teile, ohne Speichern', 'Đủ 30 mảnh, không lưu lại', 'All 30 pieces, not saved')}</small></b>
          <i className="st-go" aria-hidden="true" />
        </button>
      </div>

      <h3>{L('Meine Lieblingsübungen', 'Bài yêu thích của tôi', 'My favourites')} <span className="gm-of">{favorites.length}/{FAVORITE_DAYS.length}</span><small>{L('Jede Woche wählst du eine dazu', 'Mỗi tuần bạn chọn thêm một bài', 'You add one every week')}</small></h3>
      {favorites.length ? <div className="st-list">
        {favorites.map(({ day, exercise }) => <button type="button" key={day} className="st-row" onClick={() => navigate(`/workouts/${current}?bonus=1`, { state: { bonus: localExercise(exercise!), from: '/collection' } })}>
          <InkStar /><b>{localExercise(exercise!).titel}<small>{L(`Gewählt an Tag ${day}`, `Chọn ngày ${day}`, `Picked on day ${day}`)}</small></b><InkPlay className="gm-end" />
        </button>)}
      </div> : <p className="gm-empty"><InkStar />{L('An Tag 7 wählst du deine erste Lieblingsübung.', 'Đến ngày 7, bạn sẽ chọn bài yêu thích đầu tiên.', 'On day 7 you pick your first favourite.')}</p>}
    </div>

    {view !== null && <GameDialog title={view === 'trail' ? trailTitle : view < 0 ? practice : titles[view]} close={() => open(null)}>
      {view === 'trail' ? <WayHome /> : view < 0 ? <Jigsaw phase={0} unlocked={30} puzzle={trial} save={setTrial} /> : <Jigsaw phase={view} unlocked={earned[view]} puzzle={games[view]} save={next => save(view, next)} />}
      {saveError && <p role="alert">{L('Speichern fehlgeschlagen', 'Không thể lưu trên thiết bị này', 'Could not save on this device')}</p>}
    </GameDialog>}
  </main>
}

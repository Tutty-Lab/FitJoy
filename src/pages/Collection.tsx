import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BackKey, Hearts } from '../components/Adventure'
import { InkChest, InkPiece, InkPlay, InkStar } from '../components/inkIcons'
import { MAP_PIECES } from '../components/TreasureMap'
import MapPuzzle from '../components/MapPuzzle'
import { TreasurePostcard } from '../components/TreasureSheet'
import { FAVORITE_DAYS } from '../data/bonusSchedule'
import { exerciseById, localExercise } from '../data/program'
import { chestState } from '../lib/balanceCode'
import { demoMode } from '../lib/demo'
import { loadProfile } from '../lib/profile'
import { mapPlaced, mapWaiting, placeOnMap } from '../lib/treasureMap'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import './settings.css'
import './collection.css'

/** Games page, one game only: Vestibu's treasure map, put together by hand. Every practice day brings a piece;
    all 90 show the X by the lighthouse, where the chest with the balance code waits (Treasure.tsx). Below, the favourite exercises collected every week. */
export default function Collection() {
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const { completed, current } = useCompleted()
  const [placed, setPlaced] = useState(mapPlaced)
  const [card, setCard] = useState(false)
  const waiting = mapWaiting(completed, placed)
  const done = placed.length === MAP_PIECES
  // The chest at the X: named once the map is whole, or as soon as it can be opened.
  const chest = chestState(completed), chestShown = done || chest === 'ready' || chest === 'open'
  const toChest = () => chest === 'test' ? navigate('/check/end') : navigate('/treasure', { state: { from: '/collection' } })
  const chestWords = chest === 'open' ? L('Mein Gleichgewichts-Code', 'Mật mã cân bằng của tôi', 'My balance code') : chest === 'ready' ? L('Deine Truhe wartet: jetzt öffnen', 'Rương đang chờ bạn mở', 'Your chest is waiting: open it') : L('Truhe öffnen: zum zweiten Selbsttest', 'Mở rương: làm bài tự kiểm tra lần hai', 'Open the chest: second self-test')
  function place(day: number) {
    const next = placeOnMap(day)
    setPlaced(next)
    if (next.length === MAP_PIECES) setTimeout(() => setCard(true), 1300)
  }
  const favorites = Object.entries(loadProfile()?.favorites ?? {}).map(([day, id]) => ({ day: Number(day), exercise: exerciseById(id) })).filter(f => f.exercise).sort((a, b) => a.day - b.day)

  const nextPick = FAVORITE_DAYS.find(d => d >= current)

  return <main className="adv-page is-flow is-ink st gm">
    <div className="adv-col">
      <header className="st-top"><BackKey onClick={() => navigate(from === '/map' ? '/map' : '/', { replace: true })} /><h1>{L('Spiele', 'Trò chơi', 'Games')}</h1><Hearts /></header>

      <h3>{L('Schatzkarte', 'Bản đồ kho báu', 'Treasure map')} <span className="gm-of">{placed.length}/{MAP_PIECES}</span>
        <small>{L('Jeder Übungstag bringt ein Teil zum Einsetzen. Mit allen 90 findest du den Schatz.', 'Mỗi ngày tập xong, bạn nhận một mảnh để tự ghép. Đủ 90 mảnh là tìm ra kho báu.', 'Every practice day brings a piece to put in. With all 90 you find the treasure.')}</small></h3>
      <MapPuzzle placed={placed} waiting={done ? [] : waiting} onPlaced={place} frame="gm-map" />
      {chestShown && <button type="button" className="gm-found" onClick={toChest}><InkChest />{chestWords}<i className="st-go" aria-hidden="true" /></button>}
      {!done && !waiting.length && <p className="gm-soon"><InkPiece />{completed.includes(current) ? L('Das nächste Teil gibt es morgen, nach deiner ersten Minute.', 'Mảnh tiếp theo: ngày mai, sau phút tập đầu tiên.', 'The next piece comes tomorrow, after your first minute.')
          : L('Das nächste Teil gibt es nach deiner ersten Minute heute.', 'Mảnh tiếp theo: sau phút tập đầu tiên hôm nay.', 'The next piece comes after your first minute today.')}</p>}
      {demoMode && !chestShown && <button type="button" className="gm-demo" onClick={() => navigate('/treasure?demo=1', { state: { from: '/collection' } })}>{L('Demo: Truhe von Tag 90 ansehen', 'Demo: xem rương ngày 90', 'Demo: see the chest of day 90')}</button>}

      <h3>{L('Meine Lieblingsübungen', 'Bài yêu thích của tôi', 'My favourites')} <span className="gm-of">{favorites.length}/{FAVORITE_DAYS.length}</span><small>{L('Jede Woche wählst du eine dazu', 'Mỗi tuần bạn chọn thêm một bài', 'You add one every week')}</small></h3>
      {favorites.length ? <div className="st-list">
        {favorites.map(({ day, exercise }) => <button type="button" key={day} className="st-row" onClick={() => navigate(`/workouts/${current}?bonus=1`, { state: { bonus: localExercise(exercise!), from: '/collection' } })}>
          <InkStar /><b>{localExercise(exercise!).titel}<small>{L(`Gewählt an Tag ${day}`, `Chọn ngày ${day}`, `Picked on day ${day}`)}</small></b><InkPlay className="gm-end" />
        </button>)}
      </div> : <p className="gm-empty"><InkStar />{nextPick ? L(`An Tag ${nextPick} wählst du deine erste Lieblingsübung.`, `Đến ngày ${nextPick}, bạn sẽ chọn bài yêu thích đầu tiên.`, `On day ${nextPick} you pick your first favourite.`)
        : L('Du hast keine Lieblingsübung gewählt.', 'Bạn chưa chọn bài yêu thích nào.', 'You haven’t picked a favourite.')}</p>}
    </div>
    {card && <TreasurePostcard onClose={() => setCard(false)} go={{ label: chest === 'test' ? L('Zum zweiten Selbsttest', 'Đến bài tự kiểm tra', 'To the second self-test') : L('Zur Truhe', 'Đến chỗ rương', 'To the chest'), run: toChest }} />}
  </main>
}

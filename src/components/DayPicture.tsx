import type { CSSProperties } from 'react'
import './day-picture.css'
import { atDesk, DeskPose, homeFiles, HomeScene } from './homeScenes'

const ROOM = `${import.meta.env.BASE_URL}home/study.webp`
/** Which part of Home's drawing (its units: ears at y -16, table at y 388) the frame shows: left, top, width, height. */
const CROPS = { page: [-50, -48, 500, 456], card: [-60, -50, 520, 450], wide: [-58, -48, 560, 430] } as const
export type Crop = keyof typeof CROPS

/** The day as Home shows it, in a frame: his place, and Vestibu doing that day's movement (journal, map card). */
export function DayPicture({ day, crop = 'page', className = '' }: { day: number; crop?: Crop; className?: string }) {
  const [x, y, w, h] = CROPS[crop]
  return <div className={`day-pic ${className}`} style={{ '--pic-x': x, '--pic-y': y, '--pic-w': w, aspectRatio: `${w}/${h}` } as CSSProperties} aria-hidden="true">
    {atDesk(day)
      ? <div className="day-pic-desk"><img src={ROOM} alt="" draggable={false} /><DeskPose day={day} /></div>
      : <HomeScene key={day} day={day} happy={false} />}
  </div>
}
/** The pictures a day's frame needs, to fetch the next pages ahead. */
export const dayPictureFiles = (day: number) => atDesk(day) ? [ROOM, ...homeFiles(day)] : homeFiles(day)

import type { CSSProperties } from 'react'
import { type Act, type Box, VestibuMotion } from './VestibuMotion'

/** Vestibu next to his speech bubble on the quiet pages (Settings, reminders, results): he moves instead of standing there as a picture.
    `box`: the part of the drawing to show; `flip`: he turns to the bubble on his left. */
export default function Buddy({ act, box, flip }: { act: Act; box: Box; flip?: boolean }) {
  return <div className={`st-buddy ${flip ? 'is-flip' : ''}`} style={{ aspectRatio: `${box[2]}/${box[3]}` } as CSSProperties}><VestibuMotion act={act} canvas={box} /></div>
}

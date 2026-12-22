import type { CSSProperties } from 'react'
import data from '../data/dayPoses.json'
import { usePictures } from '../lib/pictures'
import '../day-pose.css'
import type { Box } from './VestibuMotion'

// Vestibu does what he says on Home: one movement for each of the 90 days, drawn by `node scripts/vestibu-line-art.mjs days`.
// A movement goes from position a to position b: the film of the arms runs, head and body turn, the face changes; arrows show the direction where it matters.
type Place = [turn?: number, x?: number, y?: number, scaleX?: number, scaleY?: number]
type Pose = { whole?: number | string; rhythm?: string; under: string[]; top?: string[]; then?: string[]; face: string[]; head: Place[]; body?: Place[]; arrows?: string[] }
const parts = data.parts as unknown as Record<string, [number, number, number, number, number]>
const poses = data.poses as unknown as Record<string, Pose>
export type PoseName = keyof typeof data.poses
export const poseNames = poses as Record<string, unknown>

/** Half of him at a table, all of him on the floor, or sitting: the part of the drawing that fills the canvas of Home. */
const HALF: Box = [-60, -16, 520, 500], WHOLE: Box = [-123, -36, 667, 641], SEAT: Box = [-141, -30, 703, 676]
export const poseWhole = (name: PoseName) => Boolean(poses[name].whole)
export const poseCanvas = (name: PoseName): Box => { const { whole } = poses[name]; return whole === 'sit' ? SEAT : whole ? WHOLE : HALF }
const file = (name: string) => `${import.meta.env.BASE_URL}vestibu/days/${name}.webp`
const partsOf = ({ under, top = [], then = [], face }: Pose) => [...new Set([...under, ...top, ...then, 'blank', ...face.map(f => `face-${f}`)])]
/** The pictures one movement needs. */
export const poseFiles = (name: PoseName) => partsOf(poses[name]).map(file)

export function DayPose({ name, canvas = poseCanvas(name) }: { name: PoseName; canvas?: Box }) {
  const pose = poses[name], [cx, cy, cw, ch] = canvas, { whole } = pose
  const ready = usePictures(poseFiles(name))
  const show = (part: string, more = '') => {
    const [x, y, w, h, count] = parts[part]
    const style: CSSProperties = { left: `${(x - cx) / cw * 100}%`, top: `${(y - cy) / ch * 100}%`, width: `${w / cw * 100}%`, height: `${h / ch * 100}%`, backgroundImage: `url(${file(part)})`, backgroundSize: `100% ${count * 100}%` }
    return <i key={part} className={`${count > 1 && !more ? 'dp-film' : ''} ${more}`} style={count > 1 && !more ? { ...style, animationTimingFunction: `steps(${count - 1})` } : style} />
  }
  /** Positions a and b, turning round the point [x, y] of the drawing. */
  const move = ([a = [], b = a]: Place[] = [], x: number, y: number) => {
    const at = ([r = 0, dx = 0, dy = 0, sx = 1, sy = 1]: Place) => `translate(${dx / cw * 100}%,${dy / ch * 100}%) rotate(${r}deg) scale(${sx},${sy})`
    return { '--a': at(a), '--b': at(b), transformOrigin: `${(x - cx) / cw * 100}% ${(y - cy) / ch * 100}%` } as CSSProperties
  }
  return <div className={`dp is-${pose.rhythm ?? 'ab'} ${ready ? '' : 'is-coming'}`} aria-hidden="true">
    <div className="dp-move" style={move(pose.body, 209, whole === 'sit' ? 530 : whole ? 495 : 395)}>
      {pose.then ? <><div className="dp-first">{pose.under.map(p => show(p))}</div><div className="dp-second">{pose.then.map(p => show(p))}</div></> : pose.under.map(p => show(p))}
      <div className="dp-move" style={move(pose.head, 205, 288)}>{show('blank')}{show(`face-${pose.face[0]}`, 'dp-face dp-first')}{show(`face-${pose.face[1]}`, 'dp-face dp-second')}</div>
      {pose.top?.map(p => show(p))}
    </div>
    {pose.arrows && <svg className="dp-arrows" viewBox={canvas.join(' ')}>
      <defs>{[['dp-tip-edge', '#fffaf0', 10], ['dp-tip', '#2c5470', 0]].map(([id, color, edge]) => <marker key={id} id={id as string} viewBox="-30 -30 60 60" markerWidth="60" markerHeight="60" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M-8 -15L14 0L-8 15Z" fill={color as string} stroke={color as string} strokeWidth={5 + Number(edge)} strokeLinejoin="round" /></marker>)}</defs>
      {pose.arrows.map(arrow => { const both = arrow.startsWith('<>'), d = arrow.replace('<>', ''); return <g key={d}>{[['dp-tip-edge', '#fffaf0', 20], ['dp-tip', '#2c5470', 10]].map(([id, color, width]) => <path key={id} d={d} fill="none" stroke={color as string} strokeWidth={width} strokeLinecap="round" markerEnd={`url(#${id})`} markerStart={both ? `url(#${id})` : undefined} />)}</g> })}
    </svg>}
  </div>
}

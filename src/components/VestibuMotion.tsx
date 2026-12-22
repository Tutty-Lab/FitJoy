import type { CSSProperties, ReactNode } from 'react'
import { loadPicture, usePictures } from '../lib/pictures'
import '../vestibu-motion.css'

// Vestibu in separate parts (scripts/vestibu-line-art.mjs motion). Boxes are [x, y, width, height] in drawing units, as in the script.
export type Box = [number, number, number, number]
const HEAD: Box = [20, -16, 350, 320]
const DESK: Box = [-60, -16, 520, 500] // the same canvas as the room and its props in storyProps.tsx
const BODY: Box = [0, -16, 430, 520]
const STAGE: Box = [-79, -20, 570, 570], MEADOW: Box = [-150, -22, 712, 712], ROOM: Box = [-85, -30, 600, 600], SQUARE: Box = [-130, -120, 672, 672], SHEET: Box = [-70, -50, 650, 650], PATH: Box = [-214, -50, 660, 660], THEATRE: Box = [-104, -60, 620, 620], BATH: Box = [-134, -150, 680, 680] // the canvases of the places in storyProps.tsx
const ACTS = {
  wave: { box: [20, -16, 440, 420] as Box, files: ['wave-arm', 'wave-body', 'head-hello', 'wink', 'lids'] },
  balance: { box: [-24, -16, 480, 528] as Box, files: ['balance-body', 'head-steady', 'head-oh', 'lids'] },
  hush: { box: [20, -16, 360, 528] as Box, files: ['hush-body', 'head-oh', 'hush-hand', 'lids'] },
  bell: { box: DESK, files: ['desk-body', 'bell-arm', 'head-plead', 'head-hello', 'lids'] },
  think: { box: DESK, files: ['think-body', 'think-hand', 'head-ponder', 'head-glance', 'head-hello', 'lids'] },
  rest: { box: DESK, files: ['rest-body', 'head-dreamy', 'head-peep'] },
  quiet: { box: STAGE, files: ['peek-body', 'hush-hand', 'head-oh', 'head-dreamy', 'lids'] },
  wide: { box: MEADOW, files: ['wide-arms', 'jump-body', 'head-steady', 'head-hello', 'lids'] },
  press: { box: ROOM, files: ['press-body', 'head-steady', 'head-hello', 'wink'] },
  sit: { box: STAGE, files: ['wide-arms', 'jump-body', 'sit-shin-left', 'sit-shin-right', 'sit-body', 'head-dizzy', 'head-dreamy', 'head-sigh', 'head-calm', 'lids'] },
  stroll: { box: STAGE, files: ['think-body', 'cheek-hand', 'head-curious', 'head-calm', 'head-glance', 'head-hello', 'lids'] },
  stand: { box: STAGE, files: ['wide-arms', 'jump-body', 'head-hello', 'head-steady', 'head-ponder', 'head-curious', 'lids'] },
  yay: { box: STAGE, files: ['jump-arms', 'jump-body', 'head-joy', 'head-hurray'] },
  dance: { box: SQUARE, files: ['wide-arms', 'jump-body', 'head-joy', 'head-hurray'] },
  point: { box: SHEET, files: ['show-arm', 'show-rest', 'jump-body', 'head-curious', 'head-calm', 'head-hello', 'lids'] },
  march: { box: PATH, files: ['jump-arms', 'jump-body', 'head-hello', 'wink', 'lids'] },
  hug: { box: THEATRE, files: ['wide-arms', 'jump-body', 'head-oh', 'head-joy', 'head-hurray'] },
  encore: { box: THEATRE, files: ['jump-arms', 'jump-body', 'head-joy', 'head-hurray'] },
  unbox: { box: THEATRE, files: ['wide-arms', 'jump-body', 'head-curious', 'head-oh', 'head-joy', 'head-hurray', 'lids'] },
  spin: { box: THEATRE, files: ['wide-arms', 'wow-arms', 'jump-arms', 'jump-body', 'head-curious', 'head-oh', 'head-hello', 'head-hurray', 'lids'] },
  bubble: { box: BATH, files: ['wide-arms', 'wow-arms', 'jump-arms', 'jump-body', 'head-hello', 'head-oh', 'head-curious', 'head-glance', 'head-steady', 'head-hurray', 'lids'] },
  choose: { box: [0, -62, 440, 450] as Box, files: ['think-body', 'think-hand', 'show-arm', 'show-rest', 'jump-arms', 'jump-body', 'head-ponder', 'head-glance', 'head-dreamy', 'head-hello', 'head-oh', 'head-hurray', 'wink', 'lids'] },
  show: { box: BODY, files: ['show-arm', 'show-rest', 'jump-body', 'head-hello', 'lids'] },
  wow: { box: BODY, files: ['wow-arms', 'jump-body', 'head-oh', 'head-joy'] },
  jump: { box: BODY, files: ['jump-arms', 'jump-body', 'head-joy', 'head-hurray'] },
}
const HEART = 'M24 40C10 30.500 4 23.500 4 15.500C4 8.500 9 4.500 14.500 4.500C19 4.500 22.500 7 24 11C25.500 7 29 4.500 33.500 4.500C39 4.500 44 8.500 44 15.500C44 23.500 38 30.500 24 40Z' // his reward for a minute
export type Act = keyof typeof ACTS
const file = (name: string) => `${import.meta.env.BASE_URL}vestibu/motion/${name}.webp`

/** The pictures one performance needs. */
export const actFiles = (act: Act) => ACTS[act].files.map(file)

/** Loads every part ahead, so nothing is missing when a scene opens; the parts of `first`, the next scenes, before the others. */
export async function preloadVestibu(...first: Act[]) {
  await Promise.all(first.flatMap(actFiles).map(loadPicture))
  for (const { files } of Object.values(ACTS)) await Promise.all(files.map(file).map(loadPicture))
}

/** Little performances, each with a face of its own: waving hello with a wink, balancing on one leg, peeping round the door with a finger on the lips, and at the desk ringing for attention, thinking about the test, resting with the hands behind the head; then throwing a gift, amazed, jumping for joy. Getting ready: "psst" over the huge watch, walking along the tape, pressing on the chair. Safety: dizzy, then he sits down and breathes slowly; the cheek on his fist, watching a snail. `children` stand in front of him. */
/** `canvas`: the box of a place he visits with different movements. */
export function VestibuMotion({ act, face = 'head-hello', className = '', canvas, children }: { act: Act; face?: string; className?: string; canvas?: Box; children?: ReactNode }) {
  const [x, y, w, h] = canvas ?? ACTS[act].box
  const whole = usePictures(act === 'stand' ? [...actFiles(act), file(face)] : actFiles(act))
  const at = (b: Box): CSSProperties => ({ left: `${(b[0] - x) / w * 100}%`, top: `${(b[1] - y) / h * 100}%`, width: `${b[2] / w * 100}%`, height: `${b[3] / h * 100}%` })
  const part = (name: string, b: Box) => <img src={file(name)} alt="" draggable={false} decoding="sync" style={at(b)} />
  /** Drawn frame by frame, the frames lie below each other. */
  const film = (name: string, count: number, b: Box) => <i className="vm-film" style={{ ...at(b), backgroundImage: `url(${file(name)})`, backgroundSize: `100% ${count * 100}%` }} />
  const faces = (names: string[]) => names.map(f => <img key={f} src={file(f)} alt="" draggable={false} decoding="sync" className={`vm-${f}`} />)
  const head = (...names: string[]) => <div className="vm-head" style={at(HEAD)}>{faces(names)}</div>
  return <div className={`vm is-${act} ${className} ${whole ? '' : 'is-coming'}`} style={{ aspectRatio: `${w}/${h}` }} aria-hidden="true">
    {act === 'wave' && <>{film('wave-arm', 10, [240, 170, 220, 190])}{part('wave-body', [60, 260, 250, 160])}{head('head-hello', 'wink', 'lids')}</>}
    {act === 'balance' && <div className="vm-whole">{film('balance-body', 8, [-24, 212, 480, 300])}{head('head-steady', 'head-oh', 'lids')}</div>}
    {act === 'hush' && <div className="vm-whole">{part('hush-body', [60, 256, 300, 256])}{head('head-oh', 'lids')}<div className="vm-hand" style={at([180, 206, 170, 194])}><img src={file('hush-hand')} alt="" draggable={false} decoding="sync" /></div></div>}
    {act === 'bell' && <div className="vm-whole">{part('desk-body', [100, 260, 260, 160])}{film('bell-arm', 10, [-50, 200, 250, 220])}{head('head-plead', 'head-hello', 'lids')}</div>}
    {act === 'think' && <div className="vm-whole">{part('think-body', [70, 260, 290, 160])}{head('head-ponder', 'head-glance', 'head-hello', 'lids')}<div className="vm-hand" style={at([70, 220, 170, 190])}><img src={file('think-hand')} alt="" draggable={false} decoding="sync" /></div></div>}
    {act === 'rest' && <div className="vm-whole">{part('rest-body', [20, 190, 400, 230])}{head('head-dreamy', 'head-peep')}</div>}
    {act === 'quiet' && <div className="vm-whole">{part('peek-body', [60, 256, 300, 160])}{head('head-oh', 'head-dreamy')}<div className="vm-hand" style={at([180, 206, 170, 194])}><img src={file('hush-hand')} alt="" draggable={false} decoding="sync" /></div></div>}
    {act === 'wide' && <div className="vm-whole"><i className="vm-shade" style={at([88, 490, 236, 26])} />{film('wide-arms', 8, [-60, 190, 550, 220])}{part('jump-body', [80, 260, 240, 250])}{head('head-steady', 'head-hello', 'lids')}</div>}
    {act === 'press' && <div className="vm-whole">{part('press-body', [80, 256, 270, 256])}{head('head-steady', 'head-hello', 'wink')}</div>}
    {act === 'sit' && <div className="vm-whole"><div className="vm-up">{film('wide-arms', 8, [-60, 190, 550, 220])}{part('jump-body', [80, 260, 240, 250])}</div><div className="vm-down">{['left', 'right'].map((side, i) => <div key={side} className="vm-hand vm-shin" style={at([80 + 120 * i, 400, 150, 140])}><img src={file(`sit-shin-${side}`)} alt="" draggable={false} decoding="sync" /></div>)}{part('sit-body', [80, 256, 270, 204])}</div>{head('head-dizzy', 'head-dreamy', 'head-sigh', 'head-calm', 'lids')}</div>}
    {act === 'stroll' && <div className="vm-whole">{part('think-body', [70, 260, 290, 160])}{head('head-curious', 'head-calm', 'head-glance', 'head-hello', 'lids')}{part('cheek-hand', [60, 230, 170, 180])}</div>}
    {act === 'stand' && <div className="vm-whole">{film('wide-arms', 8, [-60, 190, 550, 220])}{part('jump-body', [80, 260, 240, 250])}{head(face, 'lids')}</div>}
    {act === 'unbox' && <div className="vm-whole">{film('wide-arms', 8, [-60, 190, 550, 220])}{part('jump-body', [80, 260, 240, 250])}{head('head-curious', 'head-oh', 'head-joy', 'head-hurray', 'lids')}</div>}
    {act === 'spin' && <div className="vm-whole">{film('wide-arms', 8, [-60, 190, 550, 220])}{film('wow-arms', 8, [0, 160, 430, 205])}{film('jump-arms', 8, [0, 190, 430, 175])}{part('jump-body', [80, 260, 240, 250])}{head('head-hello', 'head-curious', 'head-oh', 'head-hurray', 'lids')}</div>}
    {act === 'bubble' && <><div className="vm-whole">{film('wide-arms', 8, [-60, 190, 550, 220])}{film('wow-arms', 8, [0, 160, 430, 205])}{film('jump-arms', 8, [0, 190, 430, 175])}{part('jump-body', [80, 260, 240, 250])}
      <div className="vm-head" style={at(HEAD)}>{faces(['head-hello', 'head-oh', 'head-curious', 'head-glance', 'head-steady', 'head-hurray', 'lids'])}
        <svg className="vm-foam" viewBox="0 0 350 320" fill="#fffdf8" stroke="#50200a" strokeWidth="3.400" strokeLinejoin="round"><path d="M96 288A22 22 0 0 1 118 268A24 24 0 0 0 152 290A26 26 0 0 0 200 288A24 24 0 0 0 232 262A22 22 0 0 1 250 290A22 22 0 0 1 226 316A26 26 0 0 1 184 328A28 28 0 0 1 138 324A24 24 0 0 1 96 288Z" /><path d="M98 40A20 20 0 0 1 112 8A30 30 0 0 1 160 -18A30 30 0 0 1 212 -4A22 22 0 0 1 232 36A20 20 0 0 1 200 50A22 22 0 0 1 164 44A24 24 0 0 1 126 50A18 18 0 0 1 98 40Z" /></svg></div></div>
      <svg className="vm-puff" viewBox="0 0 60 60" style={at([176, 240, 56, 56])}><circle cx="30" cy="30" r="26" fill="#ffffff8c" stroke="#50200a" strokeWidth="3.400" /><path d="M13 24A20 20 0 0 1 24 12" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></svg></>}
    {act === 'choose' && <div className="vm-whole"><div className="vm-pose">{part('think-body', [70, 260, 290, 160])}</div><div className="vm-pose"><div className="vm-mirror">{film('show-arm', 8, [0, 170, 190, 190])}{part('show-rest', [240, 264, 120, 190])}{part('jump-body', [80, 260, 240, 250])}</div></div><div className="vm-pose">{film('jump-arms', 8, [0, 190, 430, 175])}{part('jump-body', [80, 260, 240, 250])}</div>
      {head('head-ponder', 'head-glance', 'head-dreamy', 'head-hello', 'head-oh', 'head-hurray', 'wink', 'lids')}<div className="vm-hand" style={at([70, 220, 170, 190])}><img src={file('think-hand')} alt="" draggable={false} decoding="sync" /></div></div>}
    {act === 'dance' && <><i className="vm-shade" style={at([106, 496, 200, 24])} /><div className="vm-whole">{film('wide-arms', 8, [-60, 190, 550, 220])}{part('jump-body', [80, 260, 240, 250])}{head('head-joy', 'head-hurray')}</div></>}
    {act === 'point' && <div className="vm-whole"><div className="vm-mirror">{film('show-arm', 8, [0, 170, 190, 190])}{part('show-rest', [240, 264, 120, 190])}{part('jump-body', [80, 260, 240, 250])}</div>{head('head-curious', 'head-calm', 'head-hello', 'lids')}</div>}
    {act === 'march' && <div className="vm-whole">{film('jump-arms', 8, [0, 190, 430, 175])}{part('jump-body', [80, 260, 240, 250])}{head('head-hello', 'wink', 'lids')}</div>}
    {act === 'hug' && <><i className="vm-shade" style={at([104, 489, 204, 24])} /><div className="vm-whole">{film('wide-arms', 8, [-60, 190, 550, 220])}{part('jump-body', [80, 260, 240, 250])}{head('head-oh', 'head-joy', 'head-hurray')}
      <svg className="vm-gift" viewBox="0 0 48 45" style={at([91, 291, 228, 214])}><path d={HEART} fill="#e4613f" /><path d="M43.500 17C42.500 24 37 30.500 24 40C17 35.500 11.500 31 8.300 26.500C24 35 37.500 29 43.500 17Z" fill="#cc4f30" /><path d="M9.500 17C9 12.500 11.500 9.800 15 9.600" fill="none" stroke="#fffaf0" strokeWidth="2.600" strokeLinecap="round" /><path d={HEART} fill="none" stroke="#50200a" strokeWidth="1" />
        <text x="24" y="26.500" textAnchor="middle" fill="#fffaf0" stroke="#50200a" strokeWidth="2" strokeLinejoin="round" paintOrder="stroke" style={{ font: '800 15px "Grandstander","Nunito",sans-serif' }}>+1</text></svg></div></>}
    {act === 'encore' && <><i className="vm-shade" style={at([104, 489, 204, 24])} /><div className="vm-whole">{film('jump-arms', 8, [0, 190, 430, 175])}{part('jump-body', [80, 260, 240, 250])}{head('head-joy', 'head-hurray')}</div></>}
    {(act === 'show' || act === 'wow' || act === 'jump' || act === 'yay') && <><i className="vm-shade" /><div className="vm-whole">
      {act === 'show' && <>{film('show-arm', 8, [0, 170, 190, 190])}{part('show-rest', [240, 264, 120, 190])}</>}
      {act === 'wow' && film('wow-arms', 8, [0, 160, 430, 205])}
      {(act === 'jump' || act === 'yay') && film('jump-arms', 8, [0, 190, 430, 175])}
      {part('jump-body', [80, 260, 240, 250])}
      {act === 'show' && head('head-hello', 'lids')}{act === 'wow' && head('head-oh', 'head-joy')}{(act === 'jump' || act === 'yay') && head('head-joy', 'head-hurray')}
    </div></>}
    {children}
  </div>
}

import type { CSSProperties, ReactNode } from 'react'
import type { SVGProps } from 'react'
import { L } from '../lib/i18n'

// Drawn for the island scene of the intro: Vestibu's brown ink line, flat colours, one darker tone for the shade.
export const ink = { stroke: '#50200a', strokeWidth: 3.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** Three times one minute: the hand keeps running. */
export const BigWatch = (p: SVGProps<SVGSVGElement>) => <svg viewBox="0 0 120 124" aria-hidden="true" {...p}>
  <g {...ink}>
    <path d="M86 27L96 17L106 27L97 37Z" fill="#f29c22" />
    <path d="M52 16H68V28H52Z" fill="#f29c22" />
    <path d="M45 7Q45 4 48 4H72Q75 4 75 7V15Q75 18 72 18H48Q45 18 45 15Z" fill="#ffc53d" />
    <circle cx="60" cy="72" r="47" fill="#ffc53d" />
  </g>
  <path d="M100 52A44.500 44.500 0 0 1 24 98A52 52 0 0 0 100 52Z" fill="#f29c22" />
  <circle cx="60" cy="72" r="33.500" fill="#fffaf0" {...ink} />
  <path d="M60 72V44A28 28 0 0 1 84.300 86Z" fill="#ffe08a" />
  <path d="M60 45V50M60 94V99M33 72H38M82 72H87" fill="none" {...ink} strokeWidth={3} />
  <path className="sp-hand" d="M60 72V52" fill="none" {...ink} strokeWidth={5} />
  <circle cx="60" cy="72" r="5" fill="#e4613f" {...ink} strokeWidth={2.6} />
  <path d="M22 60Q26 45 38 37" fill="none" stroke="#fff3c4" strokeWidth="5" strokeLinecap="round" />
</svg>

/** The optional bonus: an open chest with a star jumping out. */
export const BigChest = () => <svg viewBox="0 0 120 124" aria-hidden="true">
  <path d="M19 62L14 35Q12 22 26 21H94Q108 22 106 35L101 62Z" fill="#a9602c" {...ink} />
  <path d="M28 60L25 38Q25 32 31 32H89Q95 32 95 38L92 60Z" fill="#6f3414" />
  <g className="sp-star"><path d="M60 8L68.500 25.500L87.500 28L73.600 41.200L77 60L60 50.800L43 60L46.400 41.200L32.500 28L51.500 25.500Z" fill="#ffd35e" {...ink} /><path d="M50 32Q53 28 57 26" fill="none" stroke="#fff3c4" strokeWidth="4" strokeLinecap="round" /></g>
  <path d="M12 62Q12 58 16 58H104Q108 58 108 62V108Q108 117 99 117H21Q12 117 12 108Z" fill="#c67c3d" {...ink} />
  <path d="M14 100H106V108Q106 115 99 115H21Q14 115 14 108Z" fill="#a9602c" />
  <g {...ink}><path d="M26 58H38V117H26ZM82 58H94V117H82Z" fill="#ffc53d" /><path d="M49 66H71V82Q71 92 60 92Q49 92 49 82Z" fill="#ffc53d" /></g>
  <path d="M60 74V81" {...ink} strokeWidth={5} />
</svg>

/** A kind thought for every exercise. */
export const BigThought = () => <svg viewBox="0 0 120 124" aria-hidden="true">
  <path d="M60 10C92 10 112 27 112 52C112 77 92 93 62 93C58 93 54 92.700 50 92.200C45 102 36 110 24 113C29 105 31 97 30 86C16 79 8 67 8 52C8 27 28 10 60 10Z" fill="#fffaf0" {...ink} />
  <path d="M109 58C105 78 88 90.500 62 90.500C42 90.500 24 83 16 70C28 79 44 82.500 62 82.500C84 82.500 101 74 109 58Z" fill="#f3dca6" />
  <g className="sp-heart"><path d="M60 78C42 66 33.500 56.500 33.500 44.500C33.500 35.500 40 29.500 47.500 29.500C53 29.500 57.500 32.500 60 37.500C62.500 32.500 67 29.500 72.500 29.500C80 29.500 86.500 35.500 86.500 44.500C86.500 56.500 78 66 60 78Z" fill="#e4613f" {...ink} /><path d="M42.500 44Q43 38.500 47.500 37" fill="none" stroke="#ffc9b5" strokeWidth="4.500" strokeLinecap="round" /></g>
</svg>

/** A sturdy chair without wheels. */
const BigChair = (p: SVGProps<SVGSVGElement>) => <svg viewBox="0 0 120 124" aria-hidden="true" {...p}>
  <path d="M33 78H42V109H33ZM78 78H87V109H78Z" fill="#a9602c" {...ink} />
  <path d="M27 12H38V72H27ZM82 12H93V72H82Z" fill="#c67c3d" {...ink} />
  <path d="M36 42H84V53H36Z" fill="#c67c3d" {...ink} />
  <path d="M21 13Q21 7 27 6.500Q60 1 93 6.500Q99 7 99 13V25Q99 31 93 30.500Q60 26 27 30.500Q21 31 21 25Z" fill="#dc9a55" {...ink} />
  <path d="M31 14Q45 10.500 60 10.500" fill="none" stroke="#f6d09a" strokeWidth="4.500" strokeLinecap="round" />
  <path d="M15 82H27V118H15ZM93 82H105V118H93Z" fill="#c67c3d" {...ink} />
  <path d="M27 64H93L108 76V84Q108 90 102 90H18Q12 90 12 84V76Z" fill="#dc9a55" {...ink} />
  <path d="M14 79H106V84Q106 88 102 88H18Q14 88 14 84Z" fill="#a9602c" />
  <path d="M35 70H62" fill="none" stroke="#f6d09a" strokeWidth="4.500" strokeLinecap="round" />
</svg>

/** A quiet island in two tones, so the golden things stand out: pale blue sky and sea, a cream sun, the far shore with its lighthouse, sand in front.
 *  `door`: a taller lighthouse further right, where the narrow door frame shows it. */
export const QuietIsland = ({ door = false }: { door?: boolean }) => <svg className="adv-world" viewBox="0 0 340 410" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M-400 -600H740V410H-400Z" fill="#d7e9e6" />
  <circle cx="170" cy="222" r="150" fill="#fbf4dc" />
  <path d="M-400 292C-120 286 -60 284 8 278C30 262 52 256 74 258C92 246 118 248 132 262C170 268 210 270 238 262C262 246 300 244 322 258C420 274 560 286 740 292V320H-400Z" fill="#a9cbc4" />
  <path transform={door ? 'translate(160 -131) scale(1.5)' : undefined} d="M40 262L44 206H60L64 262ZM41 206H63V200H41ZM45 200V190H59V200ZM43 190L52 180L61 190Z" fill="#93bab3" />
  <path d="M-400 290H740V360H-400Z" fill="#bcd9d5" />
  <path d="M28 308Q36 302 44 308T60 308M268 304Q276 298 284 304T300 304M232 322Q239 317 246 322T260 322" fill="none" stroke="#98c0ba" strokeWidth="3" strokeLinecap="round" />
  <path d="M-400 344C-100 334 60 326 170 328C290 330 440 336 740 344V410H-400Z" fill="#f8e6bd" />
  <path d="M44 372Q52 368 60 372M286 360Q293 356 300 360M252 388Q260 384 268 388" fill="none" stroke="#e3c68a" strokeWidth="3" strokeLinecap="round" />
</svg>

export const shade = '#50200a2e'

// ---------- the study ----------
// Room and props share the canvas of Vestibu's desk scenes (box [-60, -16, 520, 500] in VestibuMotion), so all of it lines up on every screen.
const DESK = '-60 -16 520 500'

/** A quiet room in the same few tones: a round window on the sea, a plant, the desk. */
export const QuietRoom = () => <svg className="adv-room" viewBox={DESK} aria-hidden="true">
  <clipPath id="room-window"><circle cx="206" cy="176" r="176" /></clipPath>
  <circle cx="206" cy="176" r="190" fill="#b9834b" /><circle cx="206" cy="176" r="181" fill="#dcae6e" />
  <g clipPath="url(#room-window)">
    <path d="M20 -10H400V370H20Z" fill="#fbf4dc" />
    <path d="M20 262C60 254 80 240 110 240C150 240 170 260 220 258C270 256 300 236 340 238C370 240 390 250 400 254V290H20Z" fill="#a9cbc4" />
    <path d="M20 282H400V370H20Z" fill="#bcd9d5" />
  </g>
  <g fill="#a9cbc4"><path d="M-32 392C-36 340 -44 306 -70 282C-72 322 -62 352 -38 372Z" /><path d="M-30 392C-34 330 -28 280 -8 244C10 290 2 344 -22 374Z" /><path d="M-28 392C-20 352 0 326 28 314C26 346 6 374 -22 384Z" /></g>
  <path d="M-54 366H-4L-11 396H-47Z" fill="#93bab3" />
  <path d="M-1400 388H1800V470H-1400Z" fill="#e3b678" />
  <path d="M-1400 388H1800V394H-1400Z" fill="#f0cd97" />
  <path d="M-1400 462H1800V1400H-1400Z" fill="#b9834b" />
  <path d="M-1400 462H1800V471H-1400Z" fill="#9a6837" />
</svg>

/** A little bell for "may I have your attention", rung by Vestibu's finger. */
export const DeskBell = () => <g>
  <ellipse cx="30" cy="455" rx="62" ry="8" fill={shade} />
  <g className="sp-bell">
    <path d="M30 412V402" fill="none" {...ink} strokeWidth={8} /><circle cx="30" cy="401" r="7.500" fill="#e4613f" {...ink} />
    <path d="M-16 446C-16 422 4 410 30 410S76 422 76 446Z" fill="#ffc53d" {...ink} />
    <path d="M73 444C72 428 62 418 48 414C58 424 60 434 58 444Z" fill="#f29c22" />
    <path d="M-5 438Q-1 425 12 420" fill="none" stroke="#fff3c4" strokeWidth="5" strokeLinecap="round" />
  </g>
  <path d="M-22 446H82Q86 446 86 450T82 457H-22Q-26 457 -26 450T-22 446Z" fill="#c67c3d" {...ink} />
  <path className="sp-ding" d="M-30 412L-44 402M-24 394L-34 380M88 412L102 402M80 394L90 380" fill="none" {...ink} strokeWidth={4.5} />
</g>

/** The self-test: its boxes get their ticks one by one. */
const TestSheet = () => <g>
  <ellipse cx="380" cy="452" rx="70" ry="8" fill={shade} />
  <g transform="translate(-14) rotate(5 392 450)">
    <path d="M334 276H450Q458 276 458 284V442Q458 450 450 450H334Q326 450 326 442V284Q326 276 334 276Z" fill="#c67c3d" {...ink} />
    <path d="M338 292H446V438H338Z" fill="#fffaf0" {...ink} strokeWidth={2.6} />
    <path d="M370 268H414V276Q414 290 402 290H382Q370 290 370 276Z" fill="#ffc53d" {...ink} /><circle cx="392" cy="268" r="8" fill="#ffc53d" {...ink} />
    {[0, 1, 2].map(i => <g key={i} transform={`translate(0 ${i * 43})`}>
      <path d="M349 309H371V331H349Z" fill="#fff" {...ink} strokeWidth={3} />
      <path d={['M383 316H436M383 326H418', 'M383 316H426M383 326H434', 'M383 316H436M383 326H410'][i]} fill="none" stroke="#e3c68a" strokeWidth="5" strokeLinecap="round" />
      <path className={`sp-tick sp-tick-${i}`} d="M351 319L360 328L377 303" pathLength={1} fill="none" stroke="#e4613f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </g>)}
  </g>
</g>

/** Time for a break: a warm cup. */
export const WarmCup = () => <g transform="translate(-24)">
  <ellipse cx="392" cy="454" rx="70" ry="8" fill={shade} />
  <g fill="none" stroke="#fffaf0" strokeWidth="7" strokeLinecap="round">{[0, 1, 2].map(i => <path key={i} className={`sp-steam sp-steam-${i}`} d={`M${366 + i * 24} 372C${356 + i * 24} 360 ${376 + i * 24} 350 ${366 + i * 24} 336`} />)}</g>
  <path d="M428 398C452 392 462 404 458 418C454 432 438 436 424 432" fill="none" {...ink} strokeWidth={14} /><path d="M428 398C452 392 462 404 458 418C454 432 438 436 424 432" fill="none" stroke="#2c5470" strokeWidth="7.500" strokeLinecap="round" />
  <path d="M348 386H432V418Q432 450 404 450H376Q348 450 348 418Z" fill="#2c5470" {...ink} />
  <path d="M430 392V418Q430 448 404 448H392Q416 440 416 412V392Z" fill="#1f3f57" />
  <ellipse cx="390" cy="386" rx="42" ry="8.500" fill="#8a4a22" {...ink} />
  <path d="M390 434C379 426.500 374 421 374 414C374 408.500 378 405 382.500 405C386 405 388.500 407 390 410C391.500 407 394 405 397.500 405C402 405 406 408.500 406 414C406 421 401 426.500 390 434Z" fill="#ffc53d" />
</g>

/** What stands on the desk for each of Vestibu's three sentences there. */
export const DeskProp = ({ beat }: { beat: number }) => { const Prop = [DeskBell, TestSheet, WarmCup][beat]; return <svg className="adv-room adv-prop" viewBox={DESK} aria-hidden="true"><Prop /></svg> }

// ---------- getting ready for the self-test ----------
// Every sentence has a place of its own, on the canvas of Vestibu's act there (STAGE, MEADOW, ROOM in VestibuMotion): what lies behind him and what stands in front.
const STAGE = '-79 -20 570 570', MEADOW = '-150 -22 712 712', ROOM = '-85 -30 600 600', SQUARE = '-130 -120 672 672', SHEET = '-70 -50 650 650', PATH = '-214 -50 660 660'
const lettering = (size: number) => ({ font: `800 ${size}px "Grandstander","Nunito",sans-serif` })
const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * .2} ${y - r * .2} ${x + r} ${y}Q${x + r * .2} ${y + r * .2} ${x} ${y + r}Q${x - r * .2} ${y + r * .2} ${x - r} ${y}Q${x - r * .2} ${y - r * .2} ${x} ${y - r}Z`

/** Half an hour of silence: the village sleeps. */
const NightBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#7fa6b6" />
  <path d="M440 -16A62 62 0 1 0 482 78A50 50 0 0 1 440 -16Z" fill="#fff3cf" />
  <g fill="#fff3cf">{([[-44, 96, 11], [330, -34, 10], [-18, 214, 8], [402, 176, 8], [466, 214, 11], [196, -62, 8]] as const).map(([x, y, r]) => <path key={x} className="sp-twinkle" d={star(x, y, r)} />)}</g>
  <path d="M-260 292C-200 260 -150 268 -120 286C-96 262 -50 262 -30 290C-6 288 4 300 4 312H-300C-300 300 -280 292 -260 292ZM396 262C420 238 460 240 476 262C500 252 530 262 536 284H372C372 270 382 262 396 262Z" fill="#97b9c6" />
  <path d="M-1400 420V372H-120L-84 336L-48 372H-30V352H-18V372H4V340L44 300L84 340V372H330V346L372 306L414 346V330H426V372H452L492 332L532 372H1800V1400H-1400Z" fill="#5d889b" />
  <path d="M34 336H54V358H34ZM362 344H382V366H362ZM-92 356H-76V372H-92Z" fill="#fbe2a0" />
  <path d="M-1400 398C-300 380 80 392 206 392C420 392 700 380 1800 398V1400H-1400Z" fill="#507a8d" />
</>
const at = (deg: number, r: number) => [206 + r * Math.sin(deg * Math.PI / 180), 604 - r * Math.cos(deg * Math.PI / 180)].map(v => v.toFixed(1)).join(' ')
/** The watch is so big that only its upper half shows, with half an hour marked on it. */
const NightFront = () => <>
  <g transform="rotate(-37 206 604)"><path d="M186 362H226V396H186Z" fill="#f29c22" {...ink} /><path d="M166 334Q166 326 174 326H238Q246 326 246 334V358Q246 366 238 366H174Q166 366 166 358Z" fill="#ffc53d" {...ink} /><path d="M184 336V356M206 336V356M228 336V356" fill="none" {...ink} strokeWidth={3} /></g>
  <g transform="rotate(38 206 604)"><path d="M192 366H220V394H192Z" fill="#e4613f" {...ink} /></g>
  <circle cx="206" cy="604" r="217" fill="#ffc53d" {...ink} />
  <path d={`M${at(58, 215)}A215 215 0 0 1 ${at(120, 215)}L${at(120, 190)}A215 215 0 0 0 ${at(58, 215)}Z`} fill="#f29c22" />
  <path d={`M${at(-52, 199)}A199 199 0 0 1 ${at(-22, 199)}`} fill="none" stroke="#fff3c4" strokeWidth="8" strokeLinecap="round" />
  <circle cx="206" cy="604" r="178" fill="#fffaf0" {...ink} />
  <path d={`M206 604L${at(0, 176)}A176 176 0 0 1 ${at(180, 176)}Z`} fill="#ffe08a" />
  {[-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].map(d => <path key={d} d={`M${at(d, 170)}L${at(d, d % 30 ? 158 : 148)}`} fill="none" {...ink} strokeWidth={d % 30 ? 3 : 5} />)}
  <path className="sp-second" d="M206 604V446" fill="none" stroke="#e4613f" strokeWidth="6" strokeLinecap="round" />
  <text x="206" y="536" fill="#50200a" textAnchor="middle" style={lettering(82)}>30</text>
</>

/** Three metres of free ground: the tape runs across the meadow straight towards you. */
const MeadowBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#dcecec" />
  <path d="M-120 150C-96 118 -40 120 -22 146C4 138 30 152 34 176H-160C-158 160 -142 150 -120 150ZM410 76C436 42 492 46 510 74C538 66 566 82 570 106H376C378 88 392 78 410 76Z" fill="#fffaf0" />
  <path d="M-1400 420V350C-500 320 -260 300 -120 290C-20 282 60 330 170 326C300 320 380 262 500 268C640 276 900 330 1800 350V420Z" fill="#b9d8cf" />
  <path d="M456 270L461 206H481L486 270ZM458 204H484V196H458ZM462 196V184H480V196ZM459 184L471 172L483 184Z" fill="#fffaf0" />
  <path d="M-1400 1400V392C-600 352 -240 356 -60 372C120 388 300 384 470 364C640 346 1000 366 1800 392V1400Z" fill="#c9dfae" />
  <path d="M-1400 1400V470C-500 440 -200 448 0 456C240 464 480 452 700 444C1000 436 1400 456 1800 470V1400Z" fill="#d8e8bd" />
  <g fill="#a9c98f"><path d="M-128 392C-150 392 -160 372 -146 358C-150 336 -120 324 -106 338C-92 320 -62 332 -66 354C-50 362 -56 392 -78 392ZM500 384C484 384 478 368 490 358C488 342 512 336 520 348C534 338 552 350 546 366C556 374 548 386 536 386Z" /></g>
  <g fill="none" stroke="#a9c98f" strokeWidth="5" strokeLinecap="round"><path d="M-96 560Q-94 544 -102 534M-88 560Q-88 542 -84 532M-80 560Q-76 546 -68 540M512 596Q514 580 506 570M520 596Q520 578 524 568M528 596Q532 582 540 576M484 500Q485 490 480 484M490 500Q491 488 494 482" /></g>
  <g className="sp-lane">
    <path d="M162 470H250L534 790H-122Z" fill="#fffaf0" {...ink} />
    <path d="M162 470H178L-64 790H-122ZM234 470H250L534 790H476Z" fill="#ffc53d" {...ink} />
    <g fill="none" {...ink}><path d="M106 548H306" strokeWidth={3} /><path d="M60 604H352" strokeWidth={3.6} /><path d="M-6 684H418" strokeWidth={4.4} /></g>
    {([['1', 544, 34], ['2', 598, 46], ['3 m', 674, 64]] as const).map(([m, y, size]) => <text key={m} transform={`translate(206 ${y}) scale(1.25 .72)`} fill="#50200a" textAnchor="middle" style={lettering(size)}>{m}</text>)}
  </g>
</>

/** A warm room with a lamp. */
const RoomBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#f8ecd6" />
  <path d={Array.from({ length: 28 }, (_, i) => `M${-1000 + i * 76} -1400H${-964 + i * 76}V440H${-1000 + i * 76}Z`).join('')} fill="#f2dfc0" />
  <path d="M-1400 436H1800V466H-1400Z" fill="#fffaf0" /><path d="M-1400 462H1800V468H-1400Z" fill="#e3c9a0" />
  <path d="M-1400 468H1800V1400H-1400Z" fill="#cf9f68" />
  <path d="M-1400 506H1800M-1400 556H1800M-60 468V506M300 468V506M120 506V556M470 506V556M-20 556V620M330 556V620" fill="none" stroke="#b9834b" strokeWidth="4" />
  <ellipse cx="236" cy="528" rx="262" ry="34" fill="#2c5470" /><ellipse cx="236" cy="525" rx="240" ry="26" fill="#7fa6b6" />
  <ellipse cx="206" cy="506" rx="116" ry="11" fill={shade} />
  <path d="M-66 214H36V338H-66Z" fill="#b9834b" {...ink} /><path d="M-54 226H24V326H-54Z" fill="#d7e9e6" /><path d="M-54 300C-30 284 0 290 24 280V326H-54Z" fill="#a9cbc4" /><path d="M-24 292L-20 250H-8L-4 292Z" fill="#fffaf0" /><path d="M-22 250L-14 240L-6 250Z" fill="#e4613f" />
  <g transform="translate(-14)"><g className="sp-lamp"><path d="M452 -700V34" fill="none" {...ink} strokeWidth={4} /><circle cx="452" cy="92" r="17" fill="#fff3c4" {...ink} /><path d="M430 34H474L506 88Q508 94 500 94H404Q396 94 398 88Z" fill="#2c5470" {...ink} /><path d="M428 48L414 76" fill="none" stroke="#7fa3b8" strokeWidth="5" strokeLinecap="round" /></g></g>
</>
/** The sturdy chair from its side, Vestibu's hands on the seat. */
const RoomFront = () => <g transform="translate(0 9)">
  <ellipse cx="262" cy="548" rx="172" ry="10" fill={shade} />
  <path d="M376 400L398 184Q400 168 416 168H420Q436 169 435 186L414 404L434 548H402L376 424Z" fill="#c67c3d" {...ink} />
  <path d="M423 182L404 396L420 540H432L412 404L433 186Q434 176 428 172Z" fill="#a9602c" />
  <path d="M403 196L396 262" fill="none" stroke="#f6d09a" strokeWidth="5" strokeLinecap="round" />
  <path d="M122 420H154L150 548H118Z" fill="#c67c3d" {...ink} /><path d="M142 424H152L148 546H138Z" fill="#a9602c" />
  <path d="M112 394H400Q410 394 410 404V418Q410 430 398 430H112Q100 430 100 418V406Q100 394 112 394Z" fill="#dc9a55" {...ink} />
  <path d="M102 417H408Q408 428 398 428H112Q102 428 102 417Z" fill="#a9602c" />
  <path d="M290 404H350" fill="none" stroke="#f6d09a" strokeWidth="5" strokeLinecap="round" />
  <path className="sp-thud" d="M104 538L86 528M102 552L80 554M448 538L466 528M450 552L472 554" fill="none" {...ink} strokeWidth={4.5} />
</g>

/** A terrace in the evening sun, the chair ready for him. */
const TerraceBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#f9e4d4" />
  <circle cx="404" cy="214" r="84" fill="#f5b99c" />
  <path d="M-1400 372V316C-500 270 -240 262 -110 250C0 240 60 290 160 286C280 280 350 232 470 236C640 242 1000 300 1800 316V372Z" fill="#efc9b4" />
  <path d="M-1400 420V350C-600 326 -300 320 -140 322C20 324 110 342 230 338C360 334 480 316 620 320C900 328 1200 340 1800 350V420Z" fill="#e6b49c" />
  <path d="M96 -300Q300 60 660 -250" fill="none" stroke="#b5795c" strokeWidth="4" />
  {[[204, -156], [268, -126], [338, -112], [410, -118], [478, -142]].map(([x, y]) => <path key={x} className="sp-twinkle" d={`M${x - 9} ${y + 12}A9 11 0 1 0 ${x + 9} ${y + 12}Q${x + 7} ${y + 2} ${x} ${y + 2}Q${x - 7} ${y + 2} ${x - 9} ${y + 12}Z`} fill="#fff3c4" />)}
  <path d={Array.from({ length: 34 }, (_, i) => `M${-1012 + i * 72} 340H${-992 + i * 72}V452H${-1012 + i * 72}Z`).join('')} fill="#fffaf0" />
  <path d="M-1400 322H1800V344H-1400ZM-1400 418H1800V432H-1400Z" fill="#fffaf0" /><path d="M-1400 339H1800V345H-1400ZM-1400 428H1800V433H-1400Z" fill="#ecd3bf" />
  <path d="M-1400 450H1800V1400H-1400Z" fill="#c98f6b" /><path d="M-1400 450H1800V456H-1400Z" fill="#dba987" />
  <path d="M206 450V1400M110 450L-60 1400M302 450L472 1400M10 450L-340 1400M402 450L752 1400M-96 450L-640 1400M508 450L1052 1400M-210 450L-960 1400M622 450L1372 1400" fill="none" stroke="#b27a58" strokeWidth="4" />
  <g fill="#93bab3"><path d="M-34 440C-70 420 -84 372 -72 330C-40 350 -24 396 -26 440ZM-26 440C-36 390 -26 330 4 296C22 340 14 400 -12 440ZM-16 440C-4 398 26 368 58 362C56 398 26 432 -6 444Z" /></g>
  <path d="M-64 432H30L18 512H-52Z" fill="#2c5470" {...ink} /><path d="M-70 422H36V442H-70Z" fill="#3d6a88" {...ink} /><path d="M14 444L4 508H16L27 444Z" fill="#1f3f57" />
  <ellipse cx="208" cy="513" rx="158" ry="12" fill={shade} />
  <BigChair x={46} y={249} width={324} height={278} preserveAspectRatio="none" />
</>
/** Stars round his head as long as he is dizzy. */
const TerraceFront = () => <g className="sp-dizzy">{[0, 1, 2].map(i => <g key={i} className={`sp-round sp-round-${i}`}><g><path d={star(206, 66, 24)} fill="#ffd35e" {...ink} /></g></g>)}</g>

/** Low down in the garden, between big leaves. */
export const GardenBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#fbf3dc" />
  <path d="M-420 430C-420 200 -330 40 -190 -60C-150 120 -210 320 -300 430ZM840 430C840 200 760 20 610 -90C590 110 640 320 720 430Z" fill="#c6dfdb" />
  <path d="M-176 430C-170 240 -112 70 22 -70C44 110 -4 310 -70 430Z" fill="#a9cbc4" /><path d="M-124 430C-96 250 -50 90 18 -50" fill="none" stroke="#93bab3" strokeWidth="6" strokeLinecap="round" />
  <path d="M-64 430C-70 330 -30 214 60 132C84 236 70 350 24 430Z" fill="#c6dfdb" />
  <path d="M612 430C610 230 548 50 404 -84C380 104 426 296 506 430Z" fill="#a9cbc4" /><path d="M558 430C524 240 480 80 410 -64" fill="none" stroke="#93bab3" strokeWidth="6" strokeLinecap="round" />
  <path d="M500 430C496 340 446 240 344 168C330 268 356 366 410 430Z" fill="#c6dfdb" />
  <g><path d="M442 92Q436 72 452 62Q472 54 480 74Q484 92 466 102Z" fill="#e4613f" {...ink} strokeWidth={3} /><path d="M452 62Q444 50 456 46Q468 44 470 56Z" fill="#50200a" /><path d="M461 58L464 101" fill="none" {...ink} strokeWidth={2.6} /><circle cx="452" cy="80" r="3.400" fill="#50200a" /><circle cx="472" cy="74" r="3.400" fill="#50200a" /></g>
</>
/** A log, and the snail on its way: nobody is in a hurry here. */
export const GardenFront = () => <>
  <path d="M-1400 396H1800V486H-1400Z" fill="#c67c3d" {...ink} /><path d="M-1400 466H1800V484H-1400Z" fill="#a9602c" />
  <path d="M-60 420H40M76 420H96M268 418H404M-30 446H60M330 448H470M180 444H250" fill="none" stroke="#e3a569" strokeWidth="5" strokeLinecap="round" />
  <ellipse cx="136" cy="438" rx="26" ry="17" fill="#dc9a55" {...ink} /><ellipse cx="136" cy="438" rx="11" ry="6.500" fill="none" {...ink} strokeWidth={2.6} />
  <path d="M-1400 1400V520C-600 500 -300 506 -60 508C160 510 300 500 520 504C900 510 1300 500 1800 520V1400Z" fill="#93bab3" />
  <path d="M-70 530L-58 462L-44 530ZM-40 532L-20 480L-12 532ZM250 530L262 474L276 530ZM282 532L302 490L308 532ZM344 530L336 486L362 530Z" fill="#93bab3" />
  <path d="M424 540V496H452V540Z" fill="#fffaf0" {...ink} /><path d="M396 500C396 462 418 446 438 446S480 462 480 500Q438 510 396 500Z" fill="#e4613f" {...ink} /><circle cx="424" cy="474" r="7" fill="#fffaf0" /><circle cx="452" cy="482" r="6" fill="#fffaf0" /><circle cx="446" cy="461" r="4.500" fill="#fffaf0" />
  <g className="sp-snail"><g className="sp-creep">
    <path d="M-46 398C-30 386 -16 384 0 384H56C70 384 72 372 72 356C72 340 82 332 94 332C108 332 116 342 116 356C116 384 100 398 78 398Z" fill="#f6dfb4" {...ink} />
    <path className="sp-horns" d="M88 336L82 308M102 334L108 306" fill="none" {...ink} strokeWidth={4.5} /><g className="sp-horns"><circle cx="81" cy="305" r="6" fill="#50200a" /><circle cx="109" cy="303" r="6" fill="#50200a" /></g>
    <path d="M98 362Q104 366 110 360" fill="none" {...ink} strokeWidth={3} /><circle cx="92" cy="362" r="5" fill="#f5a988" />
    <circle cx="20" cy="348" r="43" fill="#2c5470" {...ink} /><path d="M61 358A41 41 0 0 1 -14 372A50 50 0 0 0 61 358Z" fill="#1f3f57" />
    <path d="M20 350C14 344 22 334 31 339C43 346 38 365 22 367C2 369 -8 348 2 332C14 314 42 317 50 334" fill="none" stroke="#a9cbdc" strokeWidth="6" strokeLinecap="round" />
  </g></g>
</>

/** Self-test: a bright, empty room with a rug. */
const CheckBack = () => <>
  <path d="M-1400 -1400H1800V440H-1400Z" fill="#dbe9e5" /><path d="M-1400 330H1800V440H-1400Z" fill="#cbdfdb" /><path d="M-1400 324H1800V334H-1400Z" fill="#fffaf0" />
  <path d="M-1400 428H1800V446H-1400Z" fill="#fffaf0" /><path d="M-1400 446H1800V1400H-1400Z" fill="#e3b678" /><path d="M-1400 446H1800V452H-1400Z" fill="#cf9f68" />
  <path d="M-1400 566H1800M-30 452V500M366 566V640" fill="none" stroke="#cf9f68" strokeWidth="4" />
  <ellipse cx="236" cy="512" rx="266" ry="34" fill="#2c5470" /><ellipse cx="236" cy="509" rx="246" ry="26" fill="#fffaf0" />
</>

/** After the test: a little feast on the harbour square, a compass rose for a dance floor. */
const STAGE_DONE = '-104 -60 620 620', heartPath = 'M24 40C10 30.500 4 23.500 4 15.500C4 8.500 9 4.500 14.500 4.500C19 4.500 22.500 7 24 11C25.500 7 29 4.500 33.500 4.500C39 4.500 44 8.500 44 15.500C44 23.500 38 30.500 24 40Z'
const flagTones = ['#ffc53d', '#2c5470', '#fffaf0', '#e4613f']
const Garland = ({ y, shift }: { y: number; shift: number }) => <g>
  {[-2, -1, 0, 1, 2, 3].map(k => { const x0 = k * 420 + shift, dip = 74; const p = (t: number) => [x0 + 420 * t, y + 4 * dip * t * (1 - t)]
    return <g key={k}>
      {[0, 1, 2, 3, 4].map(i => { const t = .1 + i * .2, [x, h] = p(t), tilt = Math.atan2(4 * dip * (1 - 2 * t), 420) * 180 / Math.PI
        return <path key={i} transform={`translate(${x.toFixed(1)} ${h.toFixed(1)}) rotate(${tilt.toFixed(1)})`} d="M-25 -2H25L1 50Z" fill={flagTones[(((k * 5 + i) % 4) + 4) % 4]} {...ink} /> })}
      <path d={`M${x0} ${y}Q${x0 + 210} ${y + 2 * dip} ${x0 + 420} ${y}`} fill="none" {...ink} />
    </g> })}
</g>
const SquareBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#dcecec" />
  <path d="M-1400 352H1800V470H-1400Z" fill="#b9d8cf" />
  <path d="M-60 384Q-50 377 -40 384T-20 384M456 372Q466 365 476 372T496 372M506 398Q516 391 526 398T546 398" fill="none" stroke="#98c0ba" strokeWidth="4" strokeLinecap="round" />
  <path d="M-1400 400V268H-420V230L-350 176L-280 230V250H-190V196L-120 140L-50 196V300H-12V400Z" fill="#c3d9d6" />
  <path d="M1800 400V250H700V216L630 160L560 216V286H520V236L466 190L412 236V400Z" fill="#c3d9d6" />
  <path d="M-142 236H-116V270H-142ZM-96 236H-70V270H-96ZM452 270H478V304H452ZM602 244H628V278H602ZM644 244H670V278H644Z" fill="#fffaf0" />
  <path d="M-1400 400H1800V1400H-1400Z" fill="#f3dfba" /><path d="M-1400 396H1800V410H-1400Z" fill="#fffaf0" />
  <path d="M-1400 446H1800M-1400 596H1800M-70 410L-110 446M110 410L98 446M300 410L314 446M480 410L520 446" fill="none" stroke="#e3c894" strokeWidth="4" />
  <ellipse cx="206" cy="516" rx="262" ry="56" fill="#fffaf0" {...ink} /><ellipse cx="206" cy="516" rx="232" ry="46" fill="none" stroke="#f0bd58" strokeWidth="5" />
  <path d="M206 474L236 508L420 516L236 524L206 560L176 524L-8 516L176 508Z" fill="#ffc53d" {...ink} />
  <path d="M206 516L176 508L-8 516ZM206 516L236 524L420 516ZM206 516L236 508L206 474ZM206 516L176 524L206 560Z" fill="#f29c22" />
  <Garland y={-196} shift={-200} /><Garland y={-98} shift={0} />
</>
/** Paper snippets floating down, the same four tones as the flags. */
const SquareFront = () => <>{Array.from({ length: 22 }, (_, i) => { const x = -230 + (i * 197) % 880, long = 5.200 + (i * 7) % 5 * .7
  return <g key={i} className="sp-bit" style={{ animationDuration: `${long}s`, animationDelay: `${-((i * 1.370) % long).toFixed(2)}s` }}>
    <g style={{ animationDuration: `${1.100 + (i % 4) * .25}s` }}>{i % 3 ? <path d={`M${x} -12H${x + 15}V12H${x}Z`} fill={flagTones[i % 4]} {...ink} strokeWidth={2.6} /> : <circle cx={x} cy="0" r="9" fill={flagTones[(i / 3) % 4 | 0]} {...ink} strokeWidth={2.6} />}</g>
  </g> })}</>

/** Looking through the test: a sheet with all 18 tasks on the wall. */
const SheetBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#d5e2e6" /><path d="M-1400 372H1800V470H-1400Z" fill="#c2d3da" /><path d="M-1400 364H1800V376H-1400Z" fill="#fffaf0" />
  <path d={Array.from({ length: 24 }, (_, i) => `M${-700 + i * 92} 376V458`).join('')} fill="none" stroke="#b0c5ce" strokeWidth="4" />
  <path d="M-1400 456H1800V474H-1400Z" fill="#fffaf0" /><path d="M-1400 474H1800V1400H-1400Z" fill="#cf9f68" />
  <path d="M-1400 520H1800M-1400 580H1800M-30 474V520M330 474V520M150 520V580M520 520V580M20 580V660M380 580V660" fill="none" stroke="#b9834b" strokeWidth="4" />
  <ellipse cx="206" cy="508" rx="120" ry="12" fill={shade} />
  <path d="M362 2H560V318H362Z" fill={shade} transform="translate(9 12)" />
  <path d="M362 4Q460 -2 560 3Q563 160 559 318Q460 314 363 319Q359 160 362 4Z" fill="#fffaf0" {...ink} />
  <path d="M432 -18H490L498 18H424Z" fill="#e4613f" {...ink} /><circle cx="461" cy="-16" r="9" fill="#fffaf0" {...ink} />
  <path d="M392 46H530" fill="none" stroke="#2c5470" strokeWidth="9" strokeLinecap="round" />
  {Array.from({ length: 18 }, (_, i) => { const x = 402 + i % 3 * 59, y = 86 + Math.floor(i / 3) * 40
    return <g key={i}><circle cx={x} cy={y} r="14.500" fill="#ffd77a" {...ink} strokeWidth={2.8} /><path className="sp-done" style={{ animationDelay: `${.4 + i * .13}s` }} d={`M${x - 8} ${y - 1}L${x - 1} ${y + 7}L${x + 13} ${y - 13}`} pathLength={1} fill="none" stroke="#e4613f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g> })}
</>

/** And now the first day: the path over the island, the signpost tells the daily minutes. */
const PathBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#dcecec" />
  <circle cx="392" cy="276" r="118" fill="#fdeec4" /><circle cx="392" cy="276" r="80" fill="#fffaf0" />
  <path d="M-1400 300H1800V420H-1400Z" fill="#b9d8cf" />
  <path d="M330 320H454M346 338H438" fill="none" stroke="#fffaf0" strokeWidth="7" strokeLinecap="round" />
  <path d="M-1400 1400V330C-700 320 -330 290 -190 306C-60 320 60 372 206 380C380 388 520 350 800 344C1100 340 1400 350 1800 350V1400Z" fill="#c9dfae" />
  <path d="M-1400 1400V436C-600 416 -200 420 40 432C260 442 560 420 900 412C1200 408 1500 420 1800 430V1400Z" fill="#d8e8bd" />
  <path d="M74 338C40 354 160 372 128 396C92 424 -10 424 70 468C120 500 60 620 -60 1000H540C470 720 420 560 330 486C268 440 200 428 206 398C208 372 112 358 96 340Z" fill="#fffaf0" {...ink} />
  <path d="M60 640Q70 612 78 584M330 560Q346 586 356 616M150 452Q168 462 182 474" fill="none" stroke="#e9d6ac" strokeWidth="6" strokeLinecap="round" />
  <g fill="none" stroke="#a9c98f" strokeWidth="5" strokeLinecap="round"><path d="M-160 560Q-158 544 -166 534M-152 560Q-152 542 -148 532M-144 560Q-140 546 -132 540M426 496Q428 480 420 470M434 496Q434 478 438 468M442 496Q446 482 454 476" /></g>
  <ellipse cx="212" cy="510" rx="116" ry="11" fill={shade} />
  <ellipse cx="-92" cy="524" rx="52" ry="8" fill={shade} />
  <path d="M-106 34Q-92 22 -78 34V522H-106Z" fill="#c67c3d" {...ink} /><path d="M-88 40V520H-80V36Z" fill="#a9602c" />
  <g className="sp-sign"><path d="M-196 62H-8L30 102L-8 142H-196L-184 102Z" fill="#ffc53d" {...ink} /><path d="M-190 130H-4L-8 138H-192Z" fill="#f29c22" />
    <text x="-88" y="115" textAnchor="middle" fill="#50200a" style={lettering(37)}>{L('3 × 1 Min.', '3 × 1 phút', '3 × 1 min')}</text></g>
  <g className="sp-sign sp-sign-1"><path d="M-172 168H-12L-24 202L-12 236H-172L-200 202Z" fill="#2c5470" {...ink} />
    <text x="-100" y="214" textAnchor="middle" fill="#fffaf0" style={lettering(33)}>Bonus</text></g>
</>

/** A minute is done: the stage of the "silent director". The curtains open when the scene begins (.sp-curtain). */
const CurtainHalf = () => <>
  <path d="M-1400 -1400H86C82 60 66 176 14 262C2 284 4 300 12 318C28 366 34 420 36 470Q6 482 -24 470T-84 470T-144 470T-204 470H-1400Z" fill="#33607e" {...ink} />
  <path d="M86 -60C82 60 66 176 14 262C2 284 4 300 12 318C28 366 34 420 36 470L10 474C8 420 0 366 -10 318C-16 300 -16 284 -6 262C36 176 50 60 52 -60Z" fill="#284f6b" />
  <path d="M18 -60C14 70 2 176 -34 264M-28 -60C-32 80 -42 180 -60 264M-74 -60V264M-120 -60V264M-170 -60V264M-32 318C-22 366 -20 420 -20 472M-58 318C-54 370 -56 420 -60 474M-92 318C-96 370 -100 420 -102 474M-140 318V474M-186 318V474" fill="none" stroke="#1f4159" strokeWidth="4.500" strokeLinecap="round" />
  <path d="M-1400 266C-300 284 -60 284 14 258Q24 276 14 312C-60 334 -300 330 -1400 318Z" fill="#ffc53d" {...ink} /><path d="M-1400 306C-300 320 -60 322 17 300L14 312C-60 334 -300 330 -1400 318Z" fill="#f29c22" />
</>
const stageStars: [number, number, number][] = [[112, 64, 15], [306, 44, 17], [372, 148, 12], [60, 172, 11]]
export const starPath = (r: number) => 'M' + Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * .5 : r, a = i * Math.PI / 5; return `${(Math.sin(a) * q).toFixed(1)} ${(-Math.cos(a) * q).toFixed(1)}` }).join('L') + 'Z'
const StageBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#f7e6bf" /><path d="M140 -400H272L452 470H-40Z" fill="#fffaf0" opacity=".85" />
  {stageStars.map(([x, y, r], i) => <g key={i} className="sp-star" style={{ transformOrigin: `${x}px -200px`, animationDelay: `${-i * 1.300}s` }}><path d={`M${x} -400V${y - r}`} fill="none" stroke="#c99f5c" strokeWidth="2.600" /><path transform={`translate(${x} ${y})`} d={starPath(r)} fill="#ffc53d" {...ink} strokeWidth={2.800} /></g>)}
  <path d="M-1400 452H1800V1400H-1400Z" fill="#d9a56b" /><path d="M-1400 452H1800" fill="none" {...ink} />
  <path d="M-30 454L-150 1000M62 454L2 1000M152 454L130 1000M260 454L282 1000M350 454L410 1000M442 454L562 1000M-120 454L-330 1000M532 454L742 1000" fill="none" stroke="#bd8549" strokeWidth="4" />
  <ellipse cx="206" cy="508" rx="186" ry="34" fill="#fffaf0" opacity=".62" />
  <g className="sp-curtain"><CurtainHalf /></g><g transform="translate(412 0) scale(-1 1)"><g className="sp-curtain"><CurtainHalf /></g></g>
  <path d={`M-1400 -1400H1800V-34${Array.from({ length: 40 }, (_, i) => `Q${1760 - i * 80} 34 ${1720 - i * 80} -34`).join('')}Z`} fill="#2c5470" {...ink} />
  <path d={`M1800 -50${Array.from({ length: 40 }, (_, i) => `Q${1760 - i * 80} 18 ${1720 - i * 80} -50`).join('')}`} fill="none" stroke="#ffc53d" strokeWidth="7" />
</>
/** After the third minute small hearts rain down. */
export const HeartRain = () => <svg className="adv-room" viewBox={STAGE_DONE} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => { const x = -120 + (i * 173) % 660, long = 5.600 + (i * 5) % 4 * .8, s = .62 + (i % 3) * .2
  return <g key={i} className="sp-bit" style={{ animationDuration: `${long}s`, animationDelay: `${1.500 + (i * .830) % long}s`, animationFillMode: 'backwards' }}><g style={{ animationDuration: `${1.300 + (i % 4) * .25}s` }}><path transform={`translate(${x} -12) scale(${s})`} d={heartPath} fill={i % 3 ? '#e4613f' : '#ffc53d'} {...ink} strokeWidth={3.400} /></g></g> })}</svg>

/** The bonus: on the deck of a small boat, with a treasure chest on board. The sea goes up and down behind the rail (.sp-sea). */
export const BOAT: [number, number, number, number] = [-64, -60, 620, 620]
const BoatBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#dcecec" />
  <g fill="#fffaf0"><path d="M-150 92Q-146 62 -114 66Q-96 34 -60 54Q-30 50 -26 92Z" /><path d="M486 64Q490 40 516 44Q534 18 562 36Q588 34 592 64Z" /></g>
  <g className="sp-sea"><path d="M-1400 318H1800V900H-1400Z" fill="#aed3cc" /><path d="M-72 342Q-60 333 -48 342T-24 342M496 336Q508 327 520 336T544 336M-40 408Q-28 399 -16 408T8 408M100 414Q112 405 124 414T148 414M284 410Q296 401 308 410T332 410M444 414Q456 405 468 414T492 414" fill="none" stroke="#84b8af" strokeWidth="5" strokeLinecap="round" /></g>
  <path d="M190 -1400H222V470H190Z" fill="#c67c3d" {...ink} /><path d="M212 -1400H220V470H212Z" fill="#a9602c" />
  <g className="sp-sail"><path d="M-34 -22H446C470 70 462 168 428 262Q206 214 -16 262C-50 168 -58 70 -34 -22Z" fill="#fffaf0" {...ink} />
    <path d="M-45 22Q206 -6 457 22L462 70Q206 42 -50 70ZM-50 122Q206 94 462 122L454 172Q206 144 -42 172Z" fill="#8fb0bf" />
    <path d="M-34 -22H446C470 70 462 168 428 262Q206 214 -16 262C-50 168 -58 70 -34 -22Z" fill="none" {...ink} /></g>
  <path d="M-60 -38Q206 -50 472 -38V-18Q206 -30 -60 -18Z" fill="#c67c3d" {...ink} />
  <path d="M-16 262L-58 352M428 262L470 352" fill="none" stroke="#50200a" strokeWidth="3" />
  <path d={Array.from({ length: 44 }, (_, i) => `M${-1380 + i * 74} 372H${-1356 + i * 74}V452H${-1380 + i * 74}Z`).join('')} fill="#e8b878" {...ink} />
  <path d="M-1400 350H1800V378H-1400Z" fill="#c67c3d" {...ink} /><path d="M-1400 370H1800V376H-1400Z" fill="#a9602c" />
  <path d="M-1400 446H1800V1400H-1400Z" fill="#dcae76" {...ink} />
  <path d="M-1400 478H1800M-1400 520H1800M-1400 572H1800M-20 448V478M250 448V478M130 478V520M500 478V520M30 520V572M330 520V572" fill="none" stroke="#bd8549" strokeWidth="4" />
</>
/** The end of the map: on the hill by the lighthouse, with the chest from the X. Same canvas as the boat, so the chest opens in the same way (pages/treasure.css lights the lamp). */
const TowerBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#dcecec" />
  <path className="tr-beam" d="M446 26L-1300 -330V250Z" fill="#fdeec4" /><path className="tr-beam" d="M446 26L1800 -210V250Z" fill="#fdeec4" />
  <g fill="#fffaf0"><path d="M-40 96Q-36 66 -4 70Q14 38 50 58Q80 54 84 96Z" /><path d="M548 178Q552 154 578 158Q596 132 624 150Q650 148 654 178Z" /></g>
  <g className="sp-sea"><path d="M-1400 330H1800V900H-1400Z" fill="#aed3cc" /><path d="M-52 358Q-40 349 -28 358T-4 358M10 392Q22 383 34 392T58 392M524 356Q536 347 548 356T572 356" fill="none" stroke="#84b8af" strokeWidth="5" strokeLinecap="round" /></g>
  <path d="M-1400 1400V470C-600 440 -180 452 0 432C160 414 300 380 440 374C560 370 700 392 1800 420V1400Z" fill="#c9dfae" />
  <path d="M404 384L418 66H474L488 384Q446 394 404 384Z" fill="#fffaf0" {...ink} />
  <path d="M414 150H478L481 212H411ZM408 276H484L487 340H405Z" fill="#e4613f" {...ink} /><path d="M437 96Q437 86 446 86T455 96V114H437ZM437 238Q437 228 446 228T455 238V256H437Z" fill="#2c5470" {...ink} strokeWidth={2.800} />
  <path d="M424 0H468V54H424Z" fill="#fffaf0" {...ink} /><path className="tr-lamp" d="M432 8H460V48H432Z" fill="#f6e6c4" {...ink} strokeWidth={2.600} />
  <path d="M408 54H484V68H408Z" fill="#c67c3d" {...ink} /><path d="M414 0Q418 -36 446 -44Q474 -36 478 0Z" fill="#e4613f" {...ink} /><path d="M446 -44V-60" fill="none" {...ink} />
  <path d="M-1400 1400V520C-500 478 -200 470 0 462C240 452 480 446 700 450C1000 456 1400 486 1800 500V1400Z" fill="#d8e8bd" />
  <g fill="none" stroke="#a9c98f" strokeWidth="5" strokeLinecap="round"><path d="M-30 540Q-28 524 -36 514M-22 540Q-22 522 -18 512M-14 540Q-10 526 -2 520M534 482Q536 466 528 456M542 482Q542 464 546 454M550 482Q554 468 562 462" /></g>
  <ellipse cx="206" cy="512" rx="120" ry="12" fill={shade} />
</>
/** The paper from the chest, still rolled up and tied. */
export const Scroll = () => <svg viewBox="0 0 320 74" aria-hidden="true">
  <path d="M30 8H290V66H30Z" fill="#fffaf0" {...ink} /><path d="M34 52H286" stroke="#f0d9a8" strokeWidth="9" />
  {[30, 290].map(x => <g key={x}><ellipse cx={x} cy="37" rx="19" ry="29" fill="#f6dfae" {...ink} /><path d={`M${x + 8} 45Q${x} 56 ${x - 7} 44Q${x - 12} 28 ${x} 21Q${x + 9} 22 ${x + 7} 36Q${x + 2} 43 ${x - 1} 35`} fill="none" {...ink} strokeWidth={3} /></g>)}
  <path d="M142 8H178V66H142Z" fill="#e4613f" {...ink} /><path d="M160 37C138 14 126 24 128 37S140 60 160 37C182 14 194 24 192 37S180 60 160 37Z" fill="#e4613f" {...ink} /><circle cx="160" cy="37" r="9" fill="#ffc53d" {...ink} />
</svg>
/** His chest in three layers (the way it opens: pages/workouts/chest.css): light behind Vestibu, the open lid behind the paper, the box in front of it. */
const BITS: [number, number, number, string, number][] = [[-250, -250, 15, '#ffc53d', 0], [-190, -330, 0, '#e4613f', .04], [-130, -240, 11, '#fffaf0', .1], [-90, -350, 16, '#ffc53d', .02], [-40, -290, 0, '#2c5470', .08], [4, -370, 13, '#ffc53d', .05], [40, -260, 0, '#e4613f', 0], [72, -330, 15, '#fffaf0', .12], [104, -220, 0, '#2c5470', .03], [128, -290, 12, '#ffc53d', .09], [-310, -180, 0, '#2c5470', .06], [-220, -150, 12, '#ffc53d', .14], [140, -150, 0, '#e4613f', .12]]
/** Stars and paper bits fly up from x y (chest.css); `from`: after how many seconds. */
export const Bits = ({ x: cx, y: cy, from = 1.97, foam }: { x: number; y: number; from?: number; foam?: boolean }) => <>{BITS.map(([x, y, r, fill, late], i) => <g key={i} transform={`translate(${cx} ${cy})`}><g className="ch-bit" style={{ '--x': `${x}px`, '--y': `${y}px`, '--late': from + late } as CSSProperties}>{foam ? <circle r={r ? r * .8 : 6} fill={i % 3 ? '#fffdf8' : '#c5dde0'} {...ink} strokeWidth={2.600} /> : <path d={r ? starPath(r) : 'M-9 -5L8 -7L9 5L-8 7Z'} fill={fill} {...ink} strokeWidth={2.600} />}</g></g>)}</>
export const Chest = ({ part, opening }: { part: 'light' | 'back' | 'front'; opening: boolean }) => <svg className={`adv-room sp-chest${opening ? ' is-opening' : ''}`} viewBox={BOAT.join(' ')} aria-hidden="true">
  {part === 'light' && opening && <g className="ch-rays"><path d={Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7, p = (q: number) => `${(410 + Math.sin(q) * 760).toFixed(0)} ${(420 - Math.cos(q) * 760).toFixed(0)}`; return `M410 420L${p(a - .1)}L${p(a + .1)}Z` }).join('')} fill="#ffe9ae" opacity=".7" /></g>}
  {part === 'back' && <>
    <ellipse cx="410" cy="538" rx="138" ry="13" fill={shade} />
    {opening && <><g className="ch-open"><path d="M296 428L284 344Q280 304 324 300H496Q540 304 536 344L524 428Z" fill="#e4613f" {...ink} /><path d="M312 428L302 350Q300 320 330 318H490Q520 320 518 350L508 428Z" fill="#284f6b" {...ink} /></g>
      <path className="ch-open" d="M300 420H520V452H300Z" fill="#1f4159" {...ink} /></>}
  </>}
  {part === 'front' && <>
    <g className="ch-box">
      <path className="ch-glow" d="M304 408H516V440H304Z" fill="#ffe294" />
      <path d="M300 432H520L514 534H306Z" fill="#cc4f30" {...ink} /><path d="M302 464H518M304 500H516" fill="none" stroke="#a83c22" strokeWidth="4" />
      <path d="M326 432H350L352 534H331ZM470 432H494L489 534H468Z" fill="#ffc53d" {...ink} />
      <g className="ch-lid"><path d="M292 436V404Q294 346 352 342H468Q526 346 528 404V436Z" fill="#e4613f" {...ink} /><path d="M304 388Q312 356 350 354" fill="none" stroke="#f6a98f" strokeWidth="6" strokeLinecap="round" />
        <path d="M326 436V354Q336 344 350 342V436ZM470 436V342Q484 344 494 354V436Z" fill="#ffc53d" {...ink} /></g>
      <g className="ch-lock"><path d="M386 418H434V456Q434 476 410 476T386 456Z" fill="#fffaf0" {...ink} /><circle cx="410" cy="438" r="6.500" fill="#50200a" /><path d="M410 440V456" stroke="#50200a" strokeWidth="6" strokeLinecap="round" /></g>
    </g>
    {opening && <><path className="ch-flash" d={Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 74 : 168, a = i * Math.PI / 12; return `${i ? 'L' : 'M'}${(410 + Math.sin(a) * r).toFixed(0)} ${(400 - Math.cos(a) * r).toFixed(0)}` }).join('') + 'Z'} fill="#fffaf0" stroke="#ffc53d" strokeWidth="10" strokeLinejoin="round" />
      <Bits x={410} y={410} /></>}
  </>}
</svg>

/** The lucky wheel: a small fair in the evening; the wheel itself is in pages/workouts/Wheel.tsx. */
export const FAIR: [number, number, number, number] = [-104, -60, 620, 620]
const Tent = ({ x, y, s }: { x: number; y: number; s: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 -128V-158L34 -148L0 -138" fill="#e9a98f" /><path d="M-92 -40C-50 -60 -12 -92 0 -130C12 -92 50 -60 92 -40V72H-92Z" fill="#f3c9b4" /><path d="M-40 -66C-18 -84 -5 -104 0 -130C5 -104 18 -84 40 -66L32 72H-32Z" fill="#fdeee2" /><path d="M-92 -40H92V-26Q77 -12 61 -26T31 -26T0 -26T-31 -26T-61 -26T-92 -26Z" fill="#e9a98f" /></g>
const FairBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#fbe6d6" /><circle cx="84" cy="150" r="150" fill="#fdf1e4" />
  <path d="M-1400 372C-700 330 -300 350 206 344C700 340 1200 352 1800 366V1400H-1400Z" fill="#f2d3bd" />
  <path d="M430 196L372 400M430 196L488 400" stroke="#eabfa6" strokeWidth="12" strokeLinecap="round" />
  <g className="fw-ferris"><circle cx="430" cy="196" r="112" fill="none" stroke="#eabfa6" strokeWidth="9" /><path d={Array.from({ length: 4 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a) * 112, y = Math.sin(a) * 112; return `M${(430 - x).toFixed(0)} ${(196 - y).toFixed(0)}L${(430 + x).toFixed(0)} ${(196 + y).toFixed(0)}` }).join('')} stroke="#eabfa6" strokeWidth="6" />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={430 + Math.cos(i * Math.PI / 4) * 112} cy={196 + Math.sin(i * Math.PI / 4) * 112} r="15" fill={i % 2 ? '#e9a98f' : '#fdeee2'} />)}</g>
  <Tent x={-40} y={330} s={1.15} /><Tent x={-260} y={340} s={.9} /><Tent x={660} y={336} s={1.1} />
  <path d="M-1400 424C-600 404 1000 404 1800 424V1400H-1400Z" fill="#e3b48f" {...ink} />
  <g className="fw-flags"><path d="M-1094 -130Q-944 -10 -794 -130Q-644 -10 -494 -130Q-344 -10 -194 -78Q206 62 606 -78Q756 -10 906 -130Q1056 -10 1206 -130" fill="none" stroke="#50200a" strokeWidth="3.400" />
    {Array.from({ length: 15 }, (_, i) => { const t = .065 + i * .0622, x = -194 + t * 800, y = (1 - t) ** 2 * -78 + 2 * t * (1 - t) * 62 + t * t * -78, tilt = (.5 - t) * 34; return <path key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${tilt.toFixed(1)})`} d="M-17 -1H17L0 37Z" fill={['#e4613f', '#fffaf0', '#2c5470', '#fffaf0'][i % 4]} {...ink} strokeWidth={2.800} /> })}</g>
</>
/** The winning ticket. */
export const Ticket = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 360 170" aria-hidden="true">
  <path d="M14 4H346Q356 4 356 14V62A23 23 0 0 0 356 108V156Q356 166 346 166H14Q4 166 4 156V108A23 23 0 0 0 4 62V14Q4 4 14 4Z" fill="#fffaf0" {...ink} /><path d="M40 18V152M320 18V152" fill="none" stroke="#e3c894" strokeWidth="4" strokeDasharray="2 11" strokeLinecap="round" />
  <g><circle cx="180" cy="4" r="42" fill="#fffaf0" {...ink} /><g transform="translate(180 4) scale(1.1)">{children}</g></g>
</svg>

/** Wash day: a tub full of foam he stands in, for the soap bubbles (pages/workouts/Bubbles.tsx). */
export const BATH: [number, number, number, number] = [-134, -150, 680, 680]
/** Foam: round bumps from point to point. */
const puff = (points: number[][], bump = .56) => points.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const r = Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) * bump; return `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x} ${y}` }).join('')
const TILES = [[-1, 0], [0, 0], [0, 1], [4, 3], [5, 3], [4, 2], [-5, 2], [-4, 2], [10, 0], [10, 1], [9, 1]]
const BathBack = () => <>
  <path d="M-1400 -1400H1800V1400H-1400Z" fill="#dcebe6" />{TILES.map(([x, y], i) => <path key={i} d={`M${x * 84 - 10 + (y % 2 ? 42 : 0)} ${y * 84 - 20}h76v76h-76Z`} fill="#d2e5df" />)}
  <circle cx="206" cy="130" r="250" fill="#eaf4f0" />
  <path d="M-1400 470H1800V1400H-1400Z" fill="#f3dfc0" {...ink} />
</>
const BathFront = () => <>
  <g className="bt-duck"><path d="M358 372C356 344 372 338 388 342C376 324 384 300 406 300C428 300 438 322 428 338C446 344 462 338 468 326C480 350 468 388 440 396H376C364 392 359 384 358 372Z" fill="#ffc53d" {...ink} /><path d="M386 322C374 318 364 322 362 328C368 336 380 336 388 332Z" fill="#e4613f" {...ink} /><circle cx="400" cy="318" r="4" fill="#50200a" /><path d="M408 362C418 372 436 370 444 358" fill="none" {...ink} strokeWidth={3} /></g>
  <path d="M-112 410H524C524 520 514 640 496 1000H-84C-102 640 -112 520 -112 410Z" fill="#2c5470" {...ink} /><path d="M-88 470C-86 530 -80 590 -72 650" fill="none" stroke="#5d8198" strokeWidth="9" strokeLinecap="round" />
  <path d="M-124 398H536Q548 398 548 411T536 424H-124Q-136 424 -136 411T-124 398Z" fill="#fffaf0" {...ink} />
  <g><path d="M-78 392H40C36 426 42 456 36 492C22 500 10 488 -4 494C-20 500 -32 488 -48 494C-58 498 -68 496 -76 490C-82 456 -74 426 -78 392Z" fill="#fffaf0" {...ink} /><path d="M-78 426C-40 432 0 432 38 426V444C0 450 -40 450 -78 444ZM-79 462C-40 468 0 468 39 462L38 478C0 484 -40 484 -78 478Z" fill="#e4613f" /><path d="M-40 430C-44 450 -38 468 -42 484M6 430C10 450 4 468 8 484" fill="none" stroke="#50200a" strokeWidth="2.400" strokeLinecap="round" opacity=".45" /></g>
  <g className="bt-foam"><path d={`${puff([[-104, 404], [-88, 366], [-34, 348], [22, 362], [82, 340], [142, 356], [206, 342], [272, 358], [332, 344], [384, 364], [436, 356], [486, 374], [514, 404]])}${puff([[514, 404], [470, 424], [424, 416], [372, 432], [318, 418], [262, 428], [204, 416], [150, 430], [96, 416], [40, 426], [-20, 414], [-66, 424], [-104, 404]], .6).replace('M', 'L')}Z`} fill="#fffdf8" {...ink} />
    <path d="M-40 376A26 26 0 0 1 -8 372M92 368A28 28 0 0 1 126 372M214 366A28 28 0 0 1 252 374M392 384A24 24 0 0 1 422 380M10 396A20 20 0 0 1 36 396M300 392A22 22 0 0 1 330 390M162 398A18 18 0 0 1 184 396" fill="none" stroke="#c5dde0" strokeWidth="6" strokeLinecap="round" /></g>
</>
/** The exercise stands on a cloud of foam. */
export const Cloud = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 380 200" aria-hidden="true">
  <path d={`${puff([[34, 64], [88, 30], [156, 14], [224, 14], [292, 30], [346, 64], [366, 108], [338, 154], [284, 180], [218, 190], [162, 190], [96, 180], [42, 154], [14, 108], [34, 64]])}Z`} fill="#fffaf0" {...ink} /><path d="M52 152A30 30 0 0 0 92 162M300 160A30 30 0 0 0 334 138" fill="none" stroke="#c5dde0" strokeWidth="6" strokeLinecap="round" />
  <g><circle cx="190" cy="8" r="42" fill="#fffaf0" {...ink} /><g transform="translate(190 8) scale(1.1)">{children}</g></g>
</svg>

/** A quiet wall for the picture of the favourite exercise (pages/workouts/Bonus.tsx hangs it up). */
const GalleryBack = () => <>
  <path d="M-900 -900H1700V900H-900Z" fill="#e1e8ee" /><path d={Array.from({ length: 14 }, (_, i) => `M${i * 120 - 480} -900h44V330h-44Z`).join('')} fill="#d8e1e9" />
  <path d="M-900 330H1700V900H-900Z" fill="#fbf1dc" {...ink} /><path d="M-900 352H1700" stroke="#ead6ae" strokeWidth="7" /><path d={Array.from({ length: 9 }, (_, i) => `M${i * 190 - 560} 378h150v200h-150Z`).join('')} fill="none" stroke="#ead6ae" strokeWidth="6" strokeLinejoin="round" />
</>

const places = { night: [STAGE, NightBack, NightFront], meadow: [MEADOW, MeadowBack], room: [ROOM, RoomBack, RoomFront], terrace: [STAGE, TerraceBack, TerraceFront], garden: [STAGE, GardenBack, GardenFront], check: [STAGE, CheckBack], square: [SQUARE, SquareBack, SquareFront], sheet: [SHEET, SheetBack], path: [PATH, PathBack], stage: [STAGE_DONE, StageBack], boat: [BOAT.join(' '), BoatBack], tower: [BOAT.join(' '), TowerBack], fair: [FAIR.join(' '), FairBack], bath: [BATH.join(' '), BathBack, BathFront], gallery: ['0 -30 720 450', GalleryBack] } as const
export type PlaceName = keyof typeof places
/** One of the places, and what stands there in front of him. */
export const Place = ({ name }: { name: PlaceName }) => { const [box, Back] = places[name]; return <svg className="adv-room" viewBox={box} aria-hidden="true"><Back /></svg> }
export const InFront = ({ name }: { name: PlaceName }) => { const [box, , Front] = places[name]; return Front && <svg className="adv-room" viewBox={box} aria-hidden="true"><Front /></svg> }

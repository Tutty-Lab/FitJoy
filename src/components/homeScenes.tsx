import type { ReactNode } from 'react'
import { placeOfDay, type Spot } from '../data/mapPlaces'
import { DayPose, poseCanvas, poseFiles, poseNames, type PoseName, poseWhole } from './DayPose'
import { DeskBell, GardenBack, GardenFront, ink, shade, WarmCup } from './storyProps'
import { type Act, actFiles, type Box, VestibuMotion } from './VestibuMotion'

// Home shows Vestibu where the day happens on the map, and he does what he talks about (table `days` below). Everything is drawn on the canvas of his desk (Vestibu's ears y -16, where his arms rest y 400):
// he covers the middle, so a place is told by its wall and by one or two things at the edges (x below 50 or above 345).
const HOME: Box = [-60, -16, 520, 500]
const fill = (color: string, from = -1400, to = 1400) => <path d={`M-1400 ${from}H1800V${to}H-1400Z`} fill={color} />
const row = (n: number, d: (i: number) => string) => Array.from({ length: n }, (_, i) => d(i)).join('')

/** What he leans on, always at the same height: the surface and its front, where the buttons lie. */
const Table = ({ top = '#e3b678', front = '#b9834b', edge = '#9a6837', children }: { top?: string; front?: string; edge?: string; children?: ReactNode }) => <>
  {fill(front, 462)}{children}{fill(edge, 462, 471)}{fill(top, 388, 462)}<path d="M-1400 388H1800" fill="none" {...ink} />
</>
/** Small things on the table make room when "story" and "bonus" stand there (home.css). */
const Things = ({ children }: { children: ReactNode }) => <g className="hs-things">{children}</g>
const Cup = () => <g transform="translate(-2 -2)"><WarmCup /></g>
const Frame = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}>
  <path d="M0 0H76V98H0Z" fill="#b9834b" {...ink} /><path d="M11 11H65V87H11Z" fill="#d7e9e6" /><path d="M11 66C28 54 48 58 65 50V87H11Z" fill="#a9cbc4" /><path d="M32 62L35 32H45L48 62Z" fill="#fffaf0" /><path d="M34 42H46L47 50H33Z" fill="#e4613f" />
</g>
const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-58 22C-60 4 -44 -6 -30 -2C-24 -24 12 -26 20 -6C38 -14 58 0 56 22Z" fill="#fffaf0" />
const Sea = ({ y = 250 }: { y?: number }) => <>{fill('#bcd9d5', y)}<path d={`M-34 ${y + 26}h40M352 ${y + 40}h44M-14 ${y + 66}h34M388 ${y + 82}h40M336 ${y + 108}h30`} fill="none" stroke="#e3f0ec" strokeWidth="6" strokeLinecap="round" /></>

const KitchenBack = () => <>
  {fill('#fbf0d9')}{fill('#f2e6cd', 96)}
  <path d={row(44, i => `M${-1100 + i * 58} 96V388`) + row(5, i => `M-1400 ${96 + i * 58}H1800`)} fill="none" stroke="#fffaf0" strokeWidth="5" />
  <path d="M-1400 34H1800" fill="none" {...ink} strokeWidth={9} /><path d="M-1400 34H1800" fill="none" stroke="#c67c3d" strokeWidth="3" />
  <path d="M-12 34V60" fill="none" {...ink} strokeWidth={4} /><path d="M-19 60H-5V116H-19Z" fill="#c67c3d" {...ink} /><circle cx="-12" cy="152" r="38" fill="#2c5470" {...ink} /><circle cx="-12" cy="152" r="26" fill="#3d6a88" />
  <path d="M382 34H438V142Q410 150 382 142Z" fill="#fffaf0" {...ink} /><path d="M384 62H436M384 76H436M384 118H436" fill="none" stroke="#e4613f" strokeWidth="6" />
</>
const Kettle = () => <g transform="translate(-4 0)">
  <ellipse cx="386" cy="452" rx="58" ry="8" fill={shade} />
  <g fill="none" stroke="#fffaf0" strokeWidth="7" strokeLinecap="round">{[0, 1].map(i => <path key={i} className={`sp-steam sp-steam-${i}`} d={`M${344 + i * 16} 364C${334 + i * 16} 352 ${354 + i * 16} 342 ${344 + i * 16} 328`} />)}</g>
  <path d="M352 372C352 332 420 332 420 372" fill="none" {...ink} strokeWidth={13} /><path d="M352 372C352 332 420 332 420 372" fill="none" stroke="#c67c3d" strokeWidth="6.500" />
  <path d="M348 410L330 384L344 380L358 396Z" fill="#e4613f" {...ink} />
  <path d="M340 448C336 404 354 378 386 378S436 404 432 448Z" fill="#e4613f" {...ink} /><path d="M430 446C432 412 420 388 400 381C416 400 418 424 412 446Z" fill="#cc4f30" />
  <path d="M364 381Q386 370 408 381" fill="none" {...ink} /><circle cx="386" cy="370" r="7" fill="#ffc53d" {...ink} /><path d="M354 426Q356 408 366 400" fill="none" stroke="#f6a58c" strokeWidth="6" strokeLinecap="round" />
</g>

const TableBack = () => <>
  {fill('#fbf0d9')}{fill('#f6e3bf', 250)}<path d="M-1400 250H1800" stroke="#fffaf0" strokeWidth="12" />
  <path d={row(36, i => `M${-1100 + i * 72} 262V388`)} fill="none" stroke="#ecd4a8" strokeWidth="5" />
  <circle cx="404" cy="82" r="40" fill="#2c5470" {...ink} /><circle cx="404" cy="82" r="29" fill="#fffaf0" {...ink} strokeWidth={2.6} /><path d="M404 82V63M404 82L417 90" fill="none" {...ink} strokeWidth={4.5} />
  <path d="M-80 132H36V146H-80Z" fill="#c67c3d" {...ink} /><path d="M-38 132V96Q-38 90 -32 90H-12Q-6 90 -6 96V132Z" fill="#e4613f" {...ink} /><path d="M2 132V106H26V132Z" fill="#fffaf0" {...ink} />
</>
const Teapot = () => <g>
  <ellipse cx="4" cy="452" rx="56" ry="8" fill={shade} />
  <path d="M42 424C66 424 62 400 74 396" fill="none" {...ink} strokeWidth={15} /><path d="M42 424C66 424 62 400 74 396" fill="none" stroke="#fffaf0" strokeWidth="8" /><path d="M-38 402C-66 398 -64 440 -34 434" fill="none" {...ink} strokeWidth={13} /><path d="M-38 402C-66 398 -64 440 -34 434" fill="none" stroke="#fffaf0" strokeWidth="6" />
  <path d="M-40 418C-40 394 -22 382 4 382S48 394 48 418S32 449 4 449S-40 442 -40 418Z" fill="#fffaf0" {...ink} /><path d="M-39 414Q4 426 47 414M-37 428Q4 440 45 428" fill="none" stroke="#7fa6b6" strokeWidth="6" /><path d="M-18 385Q4 374 26 385" fill="none" {...ink} /><circle cx="4" cy="373" r="7" fill="#e4613f" {...ink} />
</g>

const Clock = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><circle r="42" fill="#2c5470" {...ink} /><circle r="31" fill="#fffaf0" {...ink} strokeWidth={2.6} /><path d="M0 0V-20M0 0L14 8" fill="none" {...ink} strokeWidth={4.5} /></g>
const LivingBack = ({ wall = <Frame x={-52} y={70} /> }: { wall?: ReactNode }) => <>
  {fill('#f8ecd6')}<path d={row(28, i => `M${-1000 + i * 76} -1400H${-964 + i * 76}V388H${-1000 + i * 76}Z`)} fill="#f3e2c6" />
  {wall}
  <circle cx="412" cy="120" r="108" fill="#fff7dc" /><path d="M412 136V388" fill="none" {...ink} strokeWidth={9} /><path d="M412 136V388" fill="none" stroke="#c67c3d" strokeWidth="3" /><path d="M390 66H434L460 136Q412 146 364 136Z" fill="#2c5470" {...ink} /><path d="M400 78L390 126" fill="none" stroke="#7fa3b8" strokeWidth="5" strokeLinecap="round" />
</>
const Sofa = () => <>
  {fill('#7fa6b6', 424)}<path d="M-1400 388H1800V434Q200 444 -1400 434Z" fill="#97b9c6" /><path d="M-1400 388H1800" fill="none" {...ink} /><path d="M-1400 434Q200 444 1800 434" fill="none" stroke="#6a93a5" strokeWidth="5" />
  <Things><path d="M-70 452C-84 400 -62 366 -14 372C28 376 42 402 36 452Z" fill="#e4613f" {...ink} transform="rotate(-6 -10 420)" /><path d="M-42 402Q-30 388 -12 388" fill="none" stroke="#f6a58c" strokeWidth="6" strokeLinecap="round" /></Things>
</>

const Hooks = () => <>
  <path d="M-90 58H40V76H-90Z" fill="#c67c3d" {...ink} />
  <path d="M-14 72V92" fill="none" {...ink} strokeWidth={6} /><path d="M-14 92L-40 232Q-14 246 12 232Z" fill="#e4613f" {...ink} /><path d="M-14 94L-20 238M-14 94L-2 237" fill="none" stroke="#cc4f30" strokeWidth="4" /><path d="M-14 242V262" fill="none" {...ink} strokeWidth={6} />
</>
const hallWall = <>{fill('#f7e8da')}{fill('#f1dac6', 270)}<path d="M-1400 270H1800" stroke="#fffaf0" strokeWidth="12" /></>
const HallBack = () => <>{hallWall}<Hooks /><ellipse cx="410" cy="120" rx="40" ry="62" fill="#c67c3d" {...ink} /><ellipse cx="410" cy="120" rx="29" ry="50" fill="#d7e9e6" /><path d="M394 130L420 88M402 146L430 102" fill="none" stroke="#fffaf0" strokeWidth="6" strokeLinecap="round" /></>
const DoorBack = () => <>{hallWall}<Hooks /><path d="M330 -300H560V388H330Z" fill="#fffaf0" {...ink} /><path d="M346 -286H560V388H346Z" fill="#7fa6b6" {...ink} /><circle cx="428" cy="46" r="36" fill="#fbf4dc" {...ink} /><path d="M428 10V82M392 46H464" fill="none" {...ink} /><path d="M372 130H540V356H372Z" fill="none" stroke="#6a93a5" strokeWidth="6" /><path d="M362 292H392" fill="none" {...ink} strokeWidth={13} /><path d="M362 292H392" fill="none" stroke="#ffc53d" strokeWidth="6" strokeLinecap="round" /></>
const StairsBack = () => <>{hallWall}<Frame x={-52} y={70} />
  <path d="M300 388V346H342V300H384V254H426V208H468V162H800V388Z" fill="#dcae6e" {...ink} /><path d="M300 346H348M342 300H390M384 254H432M426 208H474" fill="none" stroke="#fffaf0" strokeWidth="8" strokeLinecap="round" />
  <path d="M363 300V206M405 254V160M447 208V114" fill="none" {...ink} strokeWidth={8} /><path d="M330 236L520 28" fill="none" {...ink} strokeWidth={17} /><path d="M330 236L520 28" fill="none" stroke="#c67c3d" strokeWidth="10" strokeLinecap="round" />
</>
const Keys = () => <g><ellipse cx="402" cy="452" rx="50" ry="7" fill={shade} /><path d="M374 412L366 384M386 410V374" fill="none" {...ink} strokeWidth={9} /><path d="M374 412L366 384M386 410V374" fill="none" stroke="#ffc53d" strokeWidth="4" /><circle cx="364" cy="378" r="10" fill="#ffc53d" {...ink} /><circle cx="386" cy="366" r="10" fill="#ffc53d" {...ink} /><path d="M356 408H448C448 436 432 449 402 449S356 436 356 408Z" fill="#2c5470" {...ink} /><path d="M446 412C444 434 430 446 408 447C424 438 430 426 432 412Z" fill="#1f3f57" /></g>

const WindowBack = () => <>
  {fill('#dcecec')}<Cloud x={410} y={64} /><Cloud x={-4} y={-70} s={.9} /><Cloud x={30} y={150} s={.6} />
  <path d="M-1400 300V286C-400 250 -100 232 40 240C200 250 320 262 460 236C700 210 1200 260 1800 270V400H-1400Z" fill="#b9d8cf" />{fill('#bcd9d5', 300)}
  <path d="M-74 -400V388M474 -400V388M-74 330H474" fill="none" {...ink} strokeWidth={25} /><path d="M-74 -400V388M474 -400V388M-74 330H474" fill="none" stroke="#fffaf0" strokeWidth="18" />
  {[-1, 1].map(s => <g key={s} transform={`translate(200) scale(${s} 1) translate(-200)`}><path d="M-1400 -1400H0C14 -900 8 -300 -6 60C-16 220 -22 300 -18 388H-1400Z" fill="#f3c9b2" {...ink} /><path d="M-22 -400C-12 -100 -34 160 -38 384" fill="none" stroke="#e6ab8e" strokeWidth="6" strokeLinecap="round" /></g>)}
</>
const BalconyBack = () => <>
  {fill('#f9e4d4')}<circle cx="404" cy="170" r="66" fill="#f5b99c" />
  <path d="M-1400 400V300C-500 262 -200 246 -60 250C80 254 180 280 300 270C420 258 500 240 640 250C1000 270 1400 290 1800 300V400Z" fill="#efc9b4" />
  <path d={row(34, i => `M${-1012 + i * 72} 270H${-994 + i * 72}V392H${-1012 + i * 72}Z`)} fill="#fffaf0" />{fill('#fffaf0', 250, 274)}{fill('#ecd3bf', 270, 276)}
</>
const Lemonade = () => <g><ellipse cx="398" cy="452" rx="36" ry="7" fill={shade} /><path d="M410 344L396 440" fill="none" {...ink} strokeWidth={11} /><path d="M410 344L396 440" fill="none" stroke="#e4613f" strokeWidth="5" /><path d="M372 372H424L417 446Q398 452 379 446Z" fill="#ffffff9c" {...ink} /><path d="M375 398H421L416 442Q398 448 380 442Z" fill="#ffd35e" /><circle cx="428" cy="372" r="17" fill="#ffd35e" {...ink} /><path d="M428 360V384M416 372H440" fill="none" stroke="#fffaf0" strokeWidth="3.500" /></g>

const sky = fill('#dcecec')
const House = ({ x, y, wall = '#fffaf0', roof }: { x: number; y: number; wall?: string; roof: string }) => <g transform={`translate(${x} ${y})`}><path d="M0 60H130V400H0Z" fill={wall} {...ink} /><path d="M-16 64L65 -14L146 64Z" fill={roof} {...ink} /><path d="M22 92H56V134H22ZM74 92H108V134H74ZM22 168H56V210H22ZM74 168H108V210H74Z" fill="#a9cbdc" {...ink} /></g>
const StreetBack = ({ sign }: { sign?: 'bus' | 'lamp' }) => <>
  {sky}<Cloud x={200} y={-120} /><Cloud x={396} y={26} s={.8} />{fill('#cfe0d8', 300)}
  <House x={-104} y={110} roof="#e4613f" />
  {sign ? <path d="M330 388V250H400V210H470V250H560V388Z" fill="#c5dad7" /> : <House x={356} y={130} wall="#fbe6c2" roof="#2c5470" />}
  {sign === 'bus' && <><path d="M406 130V388" fill="none" {...ink} strokeWidth={13} /><path d="M406 130V388" fill="none" stroke="#fffaf0" strokeWidth="6" /><circle cx="406" cy="96" r="37" fill="#ffc53d" {...ink} /><path d="M386 80Q386 74 392 74H420Q426 74 426 80V110H386Z" fill="#2c5470" {...ink} strokeWidth={3} /><path d="M391 80H421V94H391Z" fill="#d7e9e6" /><circle cx="395" cy="112" r="5" fill="#50200a" /><circle cx="417" cy="112" r="5" fill="#50200a" /></>}
  {sign === 'lamp' && <><path d="M406 110V388" fill="none" {...ink} strokeWidth={13} /><path d="M406 110V388" fill="none" stroke="#2c5470" strokeWidth="6" /><path d="M384 58H428L420 112H392Z" fill="#fff3c4" {...ink} /><path d="M378 58Q406 30 434 58Z" fill="#2c5470" {...ink} /></>}
</>
const Wall = () => <Table top="#efe3cc" front="#dccbab" edge="#c4b08b"><path d={'M-1400 520H1800M-1400 570H1800' + row(24, i => `M${-800 + i * 96} 471V520M${-752 + i * 96} 520V570M${-800 + i * 96} 570V640`)} fill="none" stroke="#c9b691" strokeWidth="5" /></Table>

const ParkBack = () => <>
  {sky}<Cloud x={-8} y={60} s={.9} /><Cloud x={330} y={-60} />
  <path d="M-1400 420V300C-500 280 -200 250 -60 252C100 256 200 290 320 276C440 262 520 250 700 262C1100 280 1500 300 1800 310V420Z" fill="#c9dfae" /><path d="M-1400 420V350C-300 320 60 330 240 338C460 346 900 330 1800 350V420Z" fill="#d8e8bd" />
  <path d="M408 150C404 210 436 240 420 300S380 360 372 392" fill="none" {...ink} strokeWidth={2.6} /><g transform="rotate(14 408 92)"><path d="M408 34L444 86L408 150L372 86Z" fill="#e4613f" {...ink} /><path d="M408 34L444 86H408ZM408 150L372 86H408Z" fill="#ffc53d" /><path d="M408 34V150M372 86H444M408 34L444 86L408 150L372 86Z" fill="none" {...ink} /></g>
  <path d="M414 214L398 204V222ZM414 214L430 206L428 224Z" fill="#ffc53d" {...ink} strokeWidth={2.6} />
</>
const Bench = () => <>{fill('#c9dfae', 470)}<path d="M-1400 388H1800V426H-1400ZM-1400 438H1800V474H-1400Z" fill="#dc9a55" {...ink} /><path d="M-1400 416H1800V424H-1400ZM-1400 464H1800V472H-1400Z" fill="#b9834b" /><path d="M-30 404H30M352 404H410M-16 452H40M372 452H430" fill="none" stroke="#f0c48a" strokeWidth="5" strokeLinecap="round" /></>

const BrookBack = () => <>
  {fill('#eaf1e4')}<path d={row(16, i => `M${-900 + i * 160} -1400h26V330h-26Z`)} fill="#dbe7d6" /><path d="M-48 -1400H-8L0 360H-60ZM388 -1400H428L442 360H378ZM-260 -1400h44V360h-44ZM580 -1400h44V360h-44Z" fill="#c8d9c6" />
  {fill('#d5e4c6', 318)}<path d="M520 300C440 306 380 322 356 346C340 364 340 380 350 400H-40C-20 372 -6 352 -70 336L-200 320L-300 400H700V300Z" fill="#bcd9d5" /><path d="M376 350h40M360 374h52M-30 364h26" fill="none" stroke="#e9f4f1" strokeWidth="6" strokeLinecap="round" />
</>
const Bird = () => <g><ellipse cx="4" cy="450" rx="32" ry="5" fill={shade} /><path d="M-4 432V448M10 432V448" fill="none" {...ink} strokeWidth={4} /><path d="M-28 406L-62 394L-40 418Z" fill="#1f3f57" {...ink} /><path d="M-38 414C-34 432 -14 440 6 438C32 436 42 416 38 396C34 378 12 372 -2 386C-12 396 -22 408 -38 414Z" fill="#2c5470" {...ink} /><path d="M-18 414C-12 404 4 402 14 410C8 424 -8 426 -18 414Z" fill="#7fa3b8" /><path d="M37 392L56 398L38 406Z" fill="#ffc53d" {...ink} /><circle cx="20" cy="394" r="4.500" fill="#fffaf0" /><circle cx="21" cy="394" r="2.600" fill="#50200a" /></g>
const planks = <path d={row(26, i => `M${-900 + i * 112} 471V1400`)} fill="none" stroke="#9a6837" strokeWidth="5" />

const HarborBack = () => <>
  {sky}<Cloud x={10} y={40} s={.9} /><Cloud x={260} y={-80} /><Sea y={252} />
  <g className="hs-boat"><path d="M406 250V88" fill="none" {...ink} strokeWidth={6} /><path d="M412 98C440 130 452 180 452 226H412Z" fill="#fffaf0" {...ink} /><path d="M400 122C376 154 366 194 364 226H400Z" fill="#ffd35e" {...ink} /><path d="M406 88L434 78L406 68Z" fill="#e4613f" {...ink} /><path d="M350 244H466C460 276 444 290 408 290S356 276 350 244Z" fill="#e4613f" {...ink} /><path d="M352 250H464" stroke="#fffaf0" strokeWidth="6" /></g>
</>
const Bollard = () => <g transform="translate(-4 0)"><ellipse cx="400" cy="452" rx="44" ry="7" fill={shade} /><path d="M380 400H420V448H380Z" fill="#2c5470" {...ink} /><path d="M368 384H432V402H368Z" fill="#3d6a88" {...ink} /><path d="M376 418Q400 430 424 418M376 430Q400 442 424 430" fill="none" {...ink} strokeWidth={11} /><path d="M376 418Q400 430 424 418M376 430Q400 442 424 430" fill="none" stroke="#f6d09a" strokeWidth="6" strokeLinecap="round" /></g>

const Tower = ({ x, y, s }: { x: number; y: number; s: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-34 0L-24 -200H24L34 0Z" fill="#fffaf0" {...ink} /><path d="M-26 -160L-23.500 -200H23.500L26 -160ZM-31 -60L-28.500 -110H28.500L31 -60Z" fill="#e4613f" /><path d="M-34 0L-24 -200H24L34 0Z" fill="none" {...ink} /><path d="M-34 -200H34V-210H-34Z" fill="#2c5470" {...ink} /><path d="M-18 -210V-242H18V-210Z" fill="#fff3c4" {...ink} /><path d="M-24 -242Q0 -270 24 -242Z" fill="#e4613f" {...ink} /><path d="M-8 -18V-34Q0 -44 8 -34V-18Z" fill="#2c5470" {...ink} strokeWidth={2.6} /></g>
const CoastBack = () => <>
  {sky}<circle cx="402" cy="96" r="62" fill="#fbf4dc" /><Cloud x={90} y={-70} /><Sea y={256} /><path d="M66 300C50 266 26 250 -2 250S-64 262 -154 252V330H76Z" fill="#b9d8cf" /><Tower x={-6} y={254} s={.66} />
</>
const Beach = () => <>{fill('#ecd3a0', 462)}{fill('#f6e6c0', 388, 466)}<path d="M-1400 388H1800" fill="none" {...ink} /><path d="M-20 520h8M60 560h8M330 540h8M410 510h8M140 590h8M260 600h8" stroke="#d8b878" strokeWidth="7" strokeLinecap="round" />
  <Things><ellipse cx="402" cy="452" rx="44" ry="7" fill={shade} /><path d="M372 398C372 354 432 354 432 398" fill="none" {...ink} /><path d="M364 396H440L430 449H374Z" fill="#e4613f" {...ink} /><path d="M362 388H442V402H362Z" fill="#ffc53d" {...ink} />
  <path d="M-40 446C-50 416 -30 396 -2 396S48 416 38 446Q-2 456 -40 446Z" fill="#fbe0d3" {...ink} /><path d="M-2 398V448M-22 404L-18 448M18 404L14 448" fill="none" stroke="#e6ab8e" strokeWidth="5" strokeLinecap="round" /></Things>
</>
const TowerBack = () => <>
  {sky}<path d="M-4 -24L1100 -260V120Z" fill="#fff7dc" opacity=".85" /><Cloud x={404} y={92} s={.8} /><Sea y={262} /><path d="M76 400C66 330 40 306 6 304S-74 316 -214 300V400Z" fill="#b9d8cf" /><Tower x={-6} y={326} s={1.44} />
</>

const leaning = { top: '#dcae6e', front: '#b9834b' }

// ---------- for the days on which he is seen from head to toe ----------
/** He stands at y 398; the floor meets the wall at y 338. */
const Floor = ({ color = '#e6bd85', line = '#d3a66b', children }: { color?: string; line?: string; children?: ReactNode }) => <>{fill(color, 338)}<path d="M-1400 372H1800M-1400 420H1800M-1400 486H1800M-1400 570H1800" stroke={line} strokeWidth="4" />{children}<path d="M-1400 338H1800" fill="none" {...ink} /><ellipse cx="202" cy="399" rx="118" ry="11" fill={shade} /></>
const Counter = ({ open = false, children }: { open?: boolean; children?: ReactNode }) => <g><path d="M346 290H800V404H346Z" fill="#a9c3cf" {...ink} /><path d="M336 276H800V292H336Z" fill="#e3b678" {...ink} />{open ? <path d="M356 306H470V340H340L330 320Z" fill="#c6d9e1" {...ink} /> : <path d="M358 304H470V338H358Z" fill="#c6d9e1" {...ink} />}<path d="M358 350H470V390H358Z" fill="#c6d9e1" {...ink} /><path d={`M${open ? 382 : 396} 321H${open ? 412 : 426}M396 368H426`} {...ink} strokeWidth={6} />{children}</g>
const Seat = ({ wide = 0 }: { wide?: number }) => <g><path d={`M${126 - wide} 372L${120 - wide} 412M${278 + wide} 372L${284 + wide} 412`} fill="none" {...ink} strokeWidth={17} /><path d={`M${126 - wide} 372L${120 - wide} 412M${278 + wide} 372L${284 + wide} 412`} fill="none" stroke="#b47840" strokeWidth="10" /><path d={`M${128 - wide} 330V206M${276 + wide} 330V206`} fill="none" {...ink} strokeWidth={19} /><path d={`M${128 - wide} 330V206M${276 + wide} 330V206`} fill="none" stroke="#d59a5c" strokeWidth="12" /><path d={`M${114 - wide} 206Q202 190 ${290 + wide} 206V236Q202 222 ${114 - wide} 236ZM${124 - wide} 262Q202 250 ${280 + wide} 262V284Q202 274 ${124 - wide} 284Z`} fill="#ecbd83" {...ink} /><path d={`M${104 - wide} 330H${300 + wide}Q${308 + wide} 330 ${308 + wide} 340V356Q${308 + wide} 364 ${298 + wide} 364H${106 - wide}Q${96 - wide} 364 ${96 - wide} 356V340Q${96 - wide} 330 ${104 - wide} 330Z`} fill="#ecbd83" {...ink} /></g>
const Couch = () => <g><path d="M22 404V420M384 404V420" {...ink} strokeWidth={15} /><path d="M10 250C10 200 30 184 70 184H336C376 184 396 200 396 250V360H10Z" fill="#7fa6b6" {...ink} /><path d="M203 190V320" stroke="#6a93a5" strokeWidth="5" /><path d="M34 318H372V404H34Z" fill="#97b9c6" {...ink} /><path d="M34 350H372" fill="none" stroke="#6a93a5" strokeWidth="5" /><path d="M-30 290C-30 262 40 262 40 290V408H-30ZM366 290C366 262 436 262 436 290V408H366Z" fill="#8db2c1" {...ink} /></g>
const ParkSeat = ({ bag = false }: { bag?: boolean }) => <g><path d="M10 336V412M396 336V412M10 336V232M396 336V232" fill="none" {...ink} strokeWidth={15} /><path d="M-34 226H440V256H-34ZM-34 272H440V300H-34Z" fill="#dc9a55" {...ink} /><path d="M-44 328H450V360H-44Z" fill="#ecbd83" {...ink} />{bag && <><path d="M374 262C372 226 420 226 418 262" fill="none" {...ink} strokeWidth={5} /><path d="M352 260H440L446 330H346Z" fill="#e4613f" {...ink} /><path d="M352 280H441" stroke="#cc4f30" strokeWidth="5" /></>}</g>
/** Steps on his left, the lowest one under the lifted foot. */
const Steps = ({ high = false, rail = false }: { high?: boolean; rail?: boolean }) => <g><path d={high ? 'M134 414V388H74V316H8V268H-60V210H-800V414Z' : 'M134 414V388H74V346H8V304H-60V262H-800V414Z'} fill="#dcae6e" {...ink} /><path d={high ? 'M134 388H70M74 316H4M8 268H-64' : 'M134 388H70M74 346H4M8 304H-64'} fill="none" stroke="#fffaf0" strokeWidth="8" strokeLinecap="round" />{high && <path d="M74 388V316" fill="none" stroke="#e4613f" strokeWidth="8" />}{rail && <><path d="M60 352V262M-10 306V212" fill="none" {...ink} strokeWidth={9} /><path d="M96 258L-80 136" fill="none" {...ink} strokeWidth={19} /><path d="M96 258L-80 136" fill="none" stroke="#c67c3d" strokeWidth="12" strokeLinecap="round" /></>}</g>

/** The table of a place, and its floor for the days on which he stands. */
const places: Record<Exclude<Spot, 'O'>, [back: ReactNode, table: ReactNode, things: ReactNode, floor: ReactNode]> = {
  K: [<KitchenBack />, <Table top="#e3b678" front="#a9c3cf" edge="#86a7b5"><path d={row(20, i => `M${-900 + i * 160} 471V1400`)} fill="none" stroke="#86a7b5" strokeWidth="5" /></Table>, <Kettle />, <Floor color="#e9d9ba" line="#d8c49e" />],
  T: [<TableBack />, <Table {...leaning} />, <Teapot />, <Floor />],
  L: [<LivingBack />, <Table {...leaning} />, null, <Floor />],
  H: [<HallBack />, <Table {...leaning} />, <Keys />, <Floor />],
  D: [<DoorBack />, <Table {...leaning} />, <g transform="translate(-400)"><Keys /></g>, <Floor />],
  S: [<>{hallWall}<Frame x={366} y={70} /></>, <Table {...leaning} />, null, <Floor />],
  W: [<WindowBack />, <Table {...leaning} />, <Cup />, <Floor />],
  B: [<BalconyBack />, <Table {...leaning} />, <Lemonade />, <Floor />],
  F: [<StreetBack />, <Wall />, null, null],
  V: [<StreetBack sign="lamp" />, <Wall />, null, <Floor color="#efe3cc" line="#d9c8a6" />],
  U: [<StreetBack sign="bus" />, <Wall />, null, <Floor color="#efe3cc" line="#d9c8a6" />],
  G: [<GardenBack />, <GardenFront />, null, null],
  A: [<ParkBack />, <Bench />, null, <Floor color="#cfe2b0" line="#bdd49a" />],
  R: [<BrookBack />, <Table {...leaning}>{planks}</Table>, <Bird />, <>{fill('#bcd9d5', 338)}<path d="M-1400 338H1800" fill="none" {...ink} /><path d="M330 372h44M384 410h36M-30 440h40M300 470h50" fill="none" stroke="#e3f0ec" strokeWidth="6" strokeLinecap="round" /><path d="M140 402C136 384 170 374 220 376S320 384 322 404C324 424 290 430 230 430S144 424 140 402Z" fill="#d8cdb8" {...ink} /><path d="M26 400C26 384 58 378 88 382S140 396 134 410 96 426 64 422S26 414 26 400Z" fill="#c9bda6" {...ink} /><path d="M50 392Q70 386 92 390" fill="none" stroke="#fffaf0" strokeWidth="5" strokeLinecap="round" /></>],
  P: [<HarborBack />, <Table {...leaning}>{planks}</Table>, <Bollard />, null],
  C: [<CoastBack />, <Table {...leaning}>{planks}</Table>, null, <>{fill('#f6e6c0', 338)}<path d="M-1400 338H1800" fill="none" {...ink} /><ellipse cx="202" cy="399" rx="118" ry="11" fill={shade} /><g fill="none" stroke="#d8b878" strokeWidth="6" strokeLinecap="round"><path d="M336 366h22M366 382h22M396 360h22M-20 370h22M10 400h22" /></g></>],
  X: [<TowerBack />, <Wall />, null, <Floor color="#efe3cc" line="#d9c8a6" />],
}

const sheetPaper = <path d="M150 398H300L318 452H132Z" fill="#fffaf0" {...ink} />
/** The sheet he writes on lies left of the key "I can do it!"; three lines appear under the pencil. */
const noteSheet = <><path d="M22 398H186L190 430H4Z" fill="#fffaf0" {...ink} />{['M40 406H92', 'M36 414H104', 'M32 422H86'].map((line, i) => <path key={line} className="hs-draw" style={{ animationDelay: `${i * .5}s` }} pathLength="1" d={line} fill="none" stroke="#7fa3b8" strokeWidth="4" strokeLinecap="round" />)}</>
const bookPage = <><path d="M112 398H206L202 456H88ZM206 398H318L344 456H202Z" fill="#fffaf0" {...ink} /><path d="M130 412H184M126 426H182" stroke="#7fa3b8" strokeWidth="4" strokeLinecap="round" /></>
const rustle = <g fill="none" stroke="#e4613f" strokeWidth="6" strokeLinecap="round"><path className="hs-ring" d="M402 206Q412 222 402 238" /><path className="hs-ring" d="M414 194Q432 222 414 250" /><path className="hs-ring" d="M428 182Q452 222 428 262" /></g>
const Note = ({ x, y }: { x: number; y: number }) => <g className="hs-note"><path d={`M${x} ${y}V${y - 38}L${x + 22} ${y - 44}V${y - 8}`} fill="none" {...ink} strokeWidth={4.5} /><ellipse cx={x - 7} cy={y} rx="9" ry="7" fill="#e4613f" {...ink} /><ellipse cx={x + 15} cy={y - 7} rx="9" ry="7" fill="#e4613f" {...ink} /></g>
const fly = <g className="hs-fly"><ellipse cx="-6" cy="-6" rx="8" ry="5" fill="#fffaf0" {...ink} strokeWidth={2} transform="rotate(30 -6 -6)" /><ellipse cx="6" cy="-6" rx="8" ry="5" fill="#fffaf0" {...ink} strokeWidth={2} transform="rotate(-30 6 -6)" /><ellipse rx="6" ry="7" fill="#50200a" /></g>
const bike = <><path d="M-1400 314H1800" stroke="#9fc3bb" strokeWidth="5" /><g className="hs-go"><path d="M-22 296A16 16 0 1 1 -21.9 296ZM40 296A16 16 0 1 1 40.1 296Z" transform="translate(0 16) " fill="none" {...ink} strokeWidth={4} /><path d="M-22 296L-6 270H28L40 296M-6 270L12 296L28 270M28 270L24 256H34M-10 262H4" fill="none" stroke="#e4613f" strokeWidth="5" strokeLinejoin="round" /></g></>
const parked = <g transform="translate(398 342) scale(1.5)"><circle cx="-30" cy="0" r="20" fill="none" {...ink} strokeWidth={3} /><circle cx="30" cy="0" r="20" fill="none" {...ink} strokeWidth={3} /><path d="M-30 0L-12 -30H20L30 0M-12 -30L4 0L20 -30M20 -30L16 -44H28M-18 -38H-4" fill="none" stroke="#e4613f" strokeWidth="5" strokeLinejoin="round" /></g>
const pot = <g className="hs-sway"><ellipse cx="4" cy="452" rx="46" ry="7" fill={shade} /><ellipse cx="4" cy="392" rx="38" ry="9" fill="#8a5a34" {...ink} /><path d="M-38 390H46V404H-38ZM-32 404H40L30 450H-22Z" fill="#e4613f" {...ink} /></g>
const phone = <><g className="hs-flash"><circle cx="396" cy="420" r="52" fill="#fff3c4" /></g><path d="M372 388H430L440 450H364Z" fill="#2c5470" {...ink} /><path d="M379 396H423L431 442H373Z" fill="#7fa3b8" /><g className="hs-flash"><path d="M379 396H423L431 442H373Z" fill="#fffaf0" /><path d="M386 410H416M385 422H408" stroke="#2c5470" strokeWidth="5" strokeLinecap="round" /></g></>
const ringing = <><g fill="none" stroke="#ffc53d" strokeWidth="5"><ellipse className="hs-ring" cx="396" cy="352" rx="22" ry="8" /><ellipse className="hs-ring" cx="396" cy="338" rx="34" ry="12" /><ellipse className="hs-ring" cx="396" cy="322" rx="48" ry="16" /></g><path d="M374 364H418L412 444Q396 450 380 444Z" fill="#ffffff9c" {...ink} /><path d="M377 402H415L411 440Q396 446 381 440Z" fill="#9fd0dc" /></>
const click = <path className="hs-flash" d="M352 300L338 280M374 290L370 264M398 290L406 266" fill="none" stroke="#e4613f" strokeWidth="7" strokeLinecap="round" />
const nail = <path d="M-14 84V96" {...ink} strokeWidth={7} />

type Day = { does: PoseName | Act; behind?: ReactNode; things?: ReactNode; at?: Exclude<Spot, 'O'>; back?: ReactNode; over?: ReactNode }
const d = (does: Day['does'], more: Omit<Day, 'does'> = {}): Day => ({ does, ...more })
/** What he does on each day: exactly what the line in his bubble says (data/homeInvite.ts). `behind` stands behind him, `things` on the table in place of the usual ones. */
const days: Day[] = [
  /*  1 */ d('sway', { behind: <Counter><g transform="translate(92 -84) scale(.8)"><Kettle /></g></Counter> }), d('fist', { things: null }), d('turn', { over: click }), d('shrug'), d('forward', { behind: <Seat /> }),
  /*  6 */ d('listen', { things: rustle }), d('earth', { things: <g transform="translate(-4 0)"><ellipse cx="4" cy="452" rx="46" ry="7" fill={shade} /><ellipse cx="4" cy="392" rx="38" ry="9" fill="#8a5a34" {...ink} /><path d="M-38 390H46V404H-38ZM-32 404H40L30 450H-22Z" fill="#e4613f" {...ink} /></g> }), d('pocket'), d('sides', { things: null }), d('write', { behind: noteSheet, things: null }),
  /* 11 */ d('key'), d('look'), d('step', { behind: <><path d="M-1400 384H146L118 452H-1400Z" fill="#e4613f" {...ink} /><path d="M-1400 396H118L100 440H-1400Z" fill="none" stroke="#f6a58c" strokeWidth="5" /><path d="M146 384l12 4M140 398l12 4M134 414l12 4M128 430l12 4M121 446l12 4" {...ink} strokeWidth={4} /></> }), d('jar', { things: null }), d('still', { behind: <Counter><path d="M372 208H420L414 274Q396 280 378 274Z" fill="#ffffff9c" {...ink} /><path className="hs-sway" d="M380 240Q396 232 412 240L410 270Q396 276 382 270Z" fill="#9fd0dc" /></Counter> }),
  /* 16 */ d('rest'), d('cup', { things: null }), d('reach'), d('listen', { things: ringing }), d('stance', { behind: <Counter /> }),
  /* 21 */ d('hum', { things: <><Note x={392} y={150} /><Note x={420} y={190} /><Note x={380} y={110} /></> }), d('stroll', { back: <><WindowBack />{bike}<path d="M-74 -400V388M474 -400V388M-74 330H474" fill="none" {...ink} strokeWidth={25} /><path d="M-74 -400V388M474 -400V388M-74 330H474" fill="none" stroke="#fffaf0" strokeWidth="18" /></>, things: null }), d('sit', { behind: <Couch /> }), d('warm', { things: phone }), d('tilt', { things: pot }),
  /* 26 */ d('pinch'), d('bowl', { things: null }), d('stamp', { behind: <g transform="translate(-96 0)">{sheetPaper}</g>, things: null }), d('sidestep', { behind: <Counter open /> }), d('elbows', { things: null }),
  /* 31 */ d('shoe', { behind: <g transform="translate(356 404) scale(1.1)"><path d="M-20 -40H14L18 -18C34 -16 46 -10 46 0V6H-22Z" fill="#c67c3d" {...ink} /><path d="M-24 4H48V13H-24Z" fill="#7a4524" {...ink} /></g> }), d('upright', { behind: <Couch /> }), d('sidestep', { behind: <><path d="M236 420C232 396 280 384 340 388S470 396 468 420 400 448 340 446S240 444 236 420Z" fill="#a9cbdc" {...ink} /><path d="M290 412Q320 402 356 406M372 430h40" fill="none" stroke="#fffaf0" strokeWidth="6" strokeLinecap="round" /></> }), d('aside', { behind: <ParkSeat bag /> }), d('feather', { things: null }),
  /* 36 */ d('rise', { behind: <ParkSeat /> }), d('look', { behind: parked }), d('bag'), d('draw', { behind: noteSheet, things: null }), d('heart'),
  /* 41 */ d('clasp'), d('step'), d('push', { things: null }), d('listen', { things: rustle }), d('scoot'),
  /* 46 */ d('tilt', { things: <g className="hs-sway"><path d="M396 -20C400 30 392 60 398 92" fill="none" {...ink} strokeWidth={4} /><path d="M398 92C372 104 366 136 392 164C420 144 424 112 398 92Z" fill="#b7cf94" {...ink} /><path d="M398 96L393 156" {...ink} strokeWidth={2.6} /></g> }), d('twist'), d('roll'), d('feel'), d('walk'),
  /* 51 */ d('twist', { behind: <Counter /> }), d('pass', { things: null }), d('offer', { things: null }), d('sidestep'), d('middle', { behind: <Seat wide={44} /> }),
  /* 56 */ d('light', { back: <><BrookBack />{<path d="M-1400 -1400H1800V1400H-1400Z" fill="#16303f" opacity=".7" />}</>, things: <g opacity=".9">{rustle}</g> }), d('press', { things: null }), d('read'), d('behind'), d('map'),
  /* 61 */ d('rise', { behind: <Seat /> }), d('spiral', { things: <path className="hs-draw" pathLength="1" transform="translate(-6 34)" d="M8 112C14 106 22 112 20 120C17 130 2 130 -4 120C-11 106 2 90 18 92C38 95 44 122 30 138C14 154 -18 146 -26 122C-34 94 -10 70 18 70" fill="none" stroke="#e4613f" strokeWidth="6" strokeLinecap="round" />, back: <LivingBack wall={null} /> }), d('rail'), d('step', { behind: <Steps /> }), d('letgo'),
  /* 66 */ d('back'), d('step', { behind: <Steps high /> }), d('read', { back: <LivingBack wall={<Clock x={-10} y={120} />} /> }), d('count'), d('settle'),
  /* 71 */ d('stairs', { behind: <Steps rail /> }), d('both'), d('reach'), d('lamp', { behind: <path d="M60 396H344V426H60Z" fill="#dcae6e" {...ink} /> }), d('think'),
  /* 76 */ d('stroll', { things: fly }), d('write', { behind: <g transform="translate(-80 0)">{bookPage}</g>, things: null }), d('other', { things: null }), d('line', { behind: <path d="M-1400 400H1800" stroke="#2c5470" strokeWidth="9" /> }), d('look'),
  /* 81 */ d('picture', { back: <LivingBack wall={nail} /> }), d('sitListen', { behind: <Couch /> }), d('swap', { things: null }), d('look', { at: 'W', back: <><WindowBack /><Tower x={398} y={318} s={.8} /></> }), d('glass', { behind: <Counter /> }),
  /* 86 */ d('shoulder', { behind: <Couch /> }), d('knee'), d('flag'), d('around', { behind: <Seat /> }), d('sway', { behind: <Counter><g transform="translate(92 -84) scale(.8)"><Kettle /></g></Counter> }),
]
const ACTS = ['rest', 'stroll', 'think'] as const // older movements that already fit
const isAct = (does: string): does is (typeof ACTS)[number] => (ACTS as readonly string[]).includes(does)
const ofDay = (day: number) => days[Math.min(days.length, Math.max(1, day)) - 1]
/** Days at the desk have a room of their own (pages/DailyStory.tsx). */
export const atDesk = (day: number) => placeOfDay(day) === 'O' && !ofDay(day).at
/** The pictures of a day, and of his cheer. */
export const homeFiles = (day: number) => { const { does } = ofDay(day); return [...(isAct(does) ? actFiles(does) : poseFiles(does as PoseName)), ...(atDesk(day) ? [] : actFiles('yay'))] }
/** Vestibu at the desk, on the canvas of home/study.webp. */
export const DeskPose = ({ day }: { day: number }) => <DayPose name={ofDay(day).does as PoseName} canvas={[-58.4, -453.9, 562.5, 999.6]} /> // a little smaller than the old pictures, his arms at the same height

/** tryPose: development only, another movement on the same scene (/?day=2&pose=fists). */
export function HomeScene({ day, happy, tryPose }: { day: number; happy: boolean; tryPose?: string | null }) {
  const { does: usualPose, behind, things, at, back, over } = ofDay(day), spot = at ?? placeOfDay(day), does = tryPose && (isAct(tryPose) || tryPose in poseNames) ? tryPose : usualPose
  if (spot === 'O') return null
  const [wall, table, usual, floor] = places[spot], canvas = HOME.join(' '), pose = isAct(does) ? undefined : does as PoseName, stands = pose && poseWhole(pose)
  const ground = <svg className="adv-room" viewBox={canvas}>{stands ? floor : table}{behind}</svg>
  return <div className="home-place" aria-hidden="true"><div className="adv-study">
    <svg className="adv-room" viewBox={canvas}>{back ?? wall}</svg>
    {(stands || !happy) && ground}
    {happy ? <VestibuMotion key="yay" act="yay" canvas={pose ? poseCanvas(pose) : HOME} /> : pose ? <DayPose key={day} name={pose} /> : <VestibuMotion key={day} act={does as Act} canvas={HOME} />}
    {happy && !stands && ground}
    {!stands && <svg className="adv-room" viewBox={canvas}><Things>{things === undefined ? usual : things}</Things>{over}</svg>}
  </div></div>
}

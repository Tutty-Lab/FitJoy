import type { ReactNode } from 'react'
import Stance from './Stance'

// The training room of the mockup "Selbsttest Game V5" with one demonstrator for all 18 tasks:
// seen from the front while standing, from the side while walking and sitting. The inset shows where the feet go.
const CLOTH = '#535d60', EDGE = '#414b4d', SKIN = '#c99570', SKIN_EDGE = '#906247', SLEEVE = '#527b6e', SLEEVE_EDGE = '#3f6157'

const Limb = ({ d, w, fill, edge }: { d: string; w: number; fill: string; edge: string }) => <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={edge} strokeWidth={w + 3} /><path d={d} stroke={fill} strokeWidth={w} /></g>
const Leg = ({ d }: { d: string }) => <Limb d={d} w={21} fill={CLOTH} edge={EDGE} />
const Arm = ({ d, hand }: { d: string; hand: [number, number] }) => <><circle cx={hand[0]} cy={hand[1]} r="7.5" fill={SKIN} stroke={SKIN_EDGE} strokeWidth="1.7" /><Limb d={d} w={14} fill={SLEEVE} edge={SLEEVE_EDGE} /></>
/** Bare foot from the front (x, y = ankle) and from the side (pointing right). */
const Front = ({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) => <path transform={`translate(${x} ${y}) rotate(${turn})`} d="M-9 -3Q-15 7 -10 13 0 17 10 13 15 7 9 -3Z" fill={SKIN} stroke={SKIN_EDGE} strokeWidth="1.7" strokeLinejoin="round" />
const Side = ({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) => <path transform={`translate(${x} ${y}) rotate(${turn})`} d="M-8 -5 -9 8Q-9 12 -4 12H20Q26 11 22 6 14 3 8 -5Z" fill={SKIN} stroke={SKIN_EDGE} strokeWidth="1.7" strokeLinejoin="round" />

const FrontBody = ({ closed, arms }: { closed: boolean; arms: 'rest' | 'out' }) => <>
  {arms === 'rest' ? <><Arm d="M178 115Q168 137 166 168" hand={[164, 184]} /><Arm d="M220 115Q230 137 232 168" hand={[234, 184]} /></> : <><Arm d="M179 116Q160 128 147 146" hand={[137, 158]} /><Arm d="M219 116Q238 128 251 146" hand={[261, 158]} /></>}
  <path d="M178 105Q198 98 220 105L226 158Q201 166 173 158Z" fill="url(#es-shirt)" stroke="#52756a" strokeWidth="2" /><path d="M191 96V105Q199 115 207 105V95" fill="#ba855f" />
  <ellipse cx="199" cy="74" rx="24" ry="29" fill="#cf9d77" stroke="#9a6949" strokeWidth="1.5" /><path d="M175 74Q166 45 185 39Q200 27 220 46Q228 55 223 73L217 57Q195 62 181 54Z" fill="#d6d1c6" stroke="#a9a69c" strokeWidth="2" /><path d="M181 48Q194 39 212 49" stroke="#f2eee4" strokeWidth="2.5" fill="none" />
  {closed ? <path d="M185 75q5 4 9 0M204 75q5 4 9 0" fill="none" stroke="#6d4937" strokeWidth="2.4" /> : <><circle cx="190" cy="75" r="2.5" fill="#5b4538" /><circle cx="208" cy="75" r="2.5" fill="#5b4538" /></>}
  <path d="M193 89Q199 93 206 89" stroke="#935d47" strokeWidth="1.8" fill="none" />
</>
const SideBody = ({ arm, hand }: { arm: string; hand: [number, number] }) => <>
  <path d="M183 108Q198 99 213 109L215 158Q198 166 180 158Z" fill="url(#es-shirt)" stroke="#52756a" strokeWidth="2" strokeLinejoin="round" /><path d="M191 92V105Q200 112 209 104V92" fill="#ba855f" />
  <path d="M222 66Q223 72 228 79 228 83 222 83 222 101 206 102 178 101 177 74 177 46 201 46 219 47 222 66Z" fill="#cf9d77" stroke="#9a6949" strokeWidth="1.5" strokeLinejoin="round" />
  <path d="M220 60Q205 63 201 71L195 70 193 84Q178 88 174 72 170 45 190 38 212 32 222 49 224 56 220 60Z" fill="#d6d1c6" stroke="#a9a69c" strokeWidth="2" strokeLinejoin="round" /><path d="M182 52Q194 41 211 46" stroke="#f2eee4" strokeWidth="2.5" fill="none" />
  <path d="M193 73Q187 72 188 79 189 85 195 84" fill="#cf9d77" stroke="#9a6949" strokeWidth="1.5" /><circle cx="213" cy="72" r="2.5" fill="#5b4538" /><path d="M212 90Q216 91 220 89" stroke="#935d47" strokeWidth="1.8" fill="none" />
  <Arm d={arm} hand={hand} />
</>
const Chair = ({ x = 248 }: { x?: number }) => <g transform={`translate(${x} 111)`} stroke="#704823" strokeLinecap="round" strokeLinejoin="round"><path d="M13 0V119M62 0V119" strokeWidth="9" /><rect x="10" width="55" height="11" rx="3" fill="#b7854b" strokeWidth="3" /><path d="M25 14V52M48 14V52" strokeWidth="5" /><path d="M3 63 71 63 77 77 0 77Z" fill="#c49355" strokeWidth="3" /><path d="M4 78V121M72 78V121M7 105H69" strokeWidth="7" /></g>
const Way = ({ back }: { back?: boolean }) => <g fill="none" stroke="#2f6265" strokeLinecap="round" strokeLinejoin="round"><path d="M142 245H386" stroke="#fff6dd" strokeWidth="5" /><path d="M142 245H386" strokeWidth="2.5" strokeDasharray="9 8" /><path d={back ? 'M164 112H120M133 99 120 112 133 125' : 'M244 112H288M275 99 288 112 275 125'} stroke="#fff6dd" strokeWidth="11" /><path d={back ? 'M164 112H120M133 99 120 112 133 125' : 'M244 112H288M275 99 288 112 275 125'} strokeWidth="5.5" /></g>
const standing = <><Leg d="M186 162 187 222" /><Leg d="M211 162 210 222" /><Front x={186} y={225} /><Front x={211} y={225} /></>
const apart = <><Leg d="M186 162 178 222" /><Leg d="M211 162 220 222" /><Front x={177} y={225} /><Front x={221} y={225} /></>

const under = { mat: <g stroke="#1f4a4d" strokeWidth="2.2"><rect x="141" y="218" width="112" height="28" rx="14" fill="#5f9a91" /><path d="M150 227H238" opacity=".4" /><ellipse cx="247" cy="232" rx="9" ry="14" fill="#8fbcae" /><path d="M247 226Q251 229 250 234 247 238 244 234 244 230 247 230" fill="none" /></g>, cushion: <g stroke="#1f4a4d" strokeWidth="2.2"><path d="M144 232Q144 247 199 247T254 232Z" fill="#4c857c" /><ellipse cx="199" cy="231" rx="55" ry="11" fill="#8fbcae" /></g> }

// Front views: legs per task. The demonstrator faces us, so the right leg is on the left of the picture.
const front: Record<string, { legs: ReactNode; arms?: 'out'; lift?: number; under?: keyof typeof under; mark?: ReactNode }> = {
  parallel: { legs: standing },
  tandem: { arms: 'out', legs: <><Leg d="M188 162Q190 195 199 214" /><Front x={200} y={217} /><Leg d="M210 162Q208 196 199 226" /><Front x={199} y={229} /></> },
  'flamingo-light-r': { arms: 'out', legs: <><Leg d="M211 162 208 222" /><Front x={208} y={226} /><Leg d="M187 162Q176 190 193 214" /><Front x={197} y={216} turn={-24} /></> },
  'flamingo-light-l': { arms: 'out', legs: <><Leg d="M187 162 190 222" /><Front x={190} y={226} /><Leg d="M211 162Q222 190 205 214" /><Front x={201} y={216} turn={24} /></> },
  'flamingo-r': { arms: 'out', legs: <><Leg d="M211 162Q220 178 217 194" /><Front x={217} y={203} turn={-8} /><Leg d="M187 162 193 222" /><Front x={193} y={226} /></> },
  'flamingo-l': { arms: 'out', legs: <><Leg d="M187 162Q178 178 181 194" /><Front x={181} y={203} turn={8} /><Leg d="M211 162 205 222" /><Front x={205} y={226} /></> },
  steps: { legs: <><Leg d="M211 162 210 222" /><Front x={211} y={225} /><Leg d="M187 162Q181 176 184 188" /><Front x={184} y={197} /></>, mark: <path d="M146 226V196M136 206 146 196 156 206" fill="none" stroke="#2f6265" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /> },
  'mat-parallel': { legs: standing, lift: 14, under: 'mat' },
  'mat-hip': { legs: apart, lift: 14, under: 'mat' },
  cushion: { legs: standing, lift: 10, under: 'cushion' },
}

// Side views, walking to the right.
const tandemWalk = <><Arm d="M192 115Q184 134 176 150" hand={[171, 161]} /><Leg d="M194 160Q184 192 182 220" /><Side x={182} y={225} /><Leg d="M203 160Q217 188 217 220" /><Side x={217} y={225} /></>
const toeWalk = <><Arm d="M192 115Q184 134 176 150" hand={[171, 161]} /><Leg d="M194 160Q184 188 176 212" /><Side x={175} y={217} turn={36} /><Leg d="M203 160Q218 186 222 212" /><Side x={221} y={217} turn={36} /></>
const block = (x: number, tall = 17) => <g key={x} stroke="#1f4a4d" strokeWidth="2.2" strokeLinejoin="round"><rect x={x} y={239 - tall} width="22" height={tall} rx="3" fill="#8fbcae" /><path d={`M${x} ${239 - tall}l6 -6h22l-6 6ZM${x + 22} ${239 - tall}l6 -6v${tall}l-6 6Z`} fill="#b5d5c4" /></g>

/** Picture of one task. */
export default function ExerciseScene({ id, label }: { id: string; label: string }) {
  const closed = id.endsWith('-eyes'), key = closed ? id.slice(0, -5) : id
  const pose = front[key]
  const swing = { arm: 'M200 116Q208 136 218 150', hand: [224, 161] as [number, number] }
  return <svg viewBox="0 0 400 270" role="img" aria-label={label}>
    <defs><linearGradient id="es-wall" x2="0" y2="1"><stop stopColor="#f9edd4" /><stop offset="1" stopColor="#e4c69c" /></linearGradient><linearGradient id="es-floor" x2="0" y2="1"><stop stopColor="#c38e55" /><stop offset="1" stopColor="#e6b878" /></linearGradient><linearGradient id="es-shirt" x2="1" y2="1"><stop stopColor="#91b2a1" /><stop offset="1" stopColor="#527c70" /></linearGradient><clipPath id="es-inset"><rect x="9" y="176" width="122" height="84" rx="13" /></clipPath></defs>
    <rect width="400" height="270" fill="url(#es-wall)" /><rect width="90" height="161" fill="#d6ad73" /><rect x="9" width="72" height="150" fill="#e9f2da" stroke="#a97a44" strokeWidth="7" /><path d="M45 0V150M10 73H82" stroke="#c09153" strokeWidth="6" /><path d="M0 162H92V170H0" fill="#b78146" /><path d="M90 0 260 192H130L20 0" fill="#fff7de" opacity=".24" />
    <path d="M0 199H400V270H0" fill="url(#es-floor)" /><path d="M0 201H400M0 226H400M0 254H400M65 199-10 270M160 199 145 270M250 199 280 270M340 199 415 270" stroke="#ab773f" opacity=".5" strokeWidth="2" />
    <ellipse cx="206" cy="241" rx="72" ry="9" fill="#936838" opacity=".24" />
    {pose ? <>
      <Chair x={272} />
      {pose.under && under[pose.under]}
      <g transform={`translate(0 -${pose.lift ?? 0})`}>{pose.legs}<FrontBody closed={closed} arms={pose.arms ?? 'rest'} /></g>
      {pose.mark}
    </> : key === 'sit-stand' ? <>
      <g stroke="#704823" strokeLinecap="round" strokeLinejoin="round"><path d="M173 108V238M234 190V238M177 222H230" strokeWidth="8" /><path d="M168 184H238V196H168Z" fill="#c49355" strokeWidth="3" /></g>
      <g transform="translate(2 22)"><SideBody arm="M200 116Q212 134 224 143" hand={[236, 148]} /></g>
      <Leg d="M204 178Q236 174 240 184Q243 198 241 222" /><Side x={242} y={227} />
      <g transform="translate(2 22)"><Arm d="M200 116Q208 134 222 143" hand={[234, 148]} /></g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">{[['#fff6dd', 12], ['#2f6265', 5.5]].map(([c, w]) => <path key={c} stroke={c as string} strokeWidth={w as number} d="M294 176V104M280 118 294 104 308 118M334 104V176M320 162 334 176 348 162" />)}</g>
    </> : key === 'dynamic' ? <>
      {block(146, 13)}{block(292)}{block(350, 13)}
      <Arm d="M192 115Q180 130 168 140" hand={[158, 146]} /><Leg d="M194 160Q190 192 190 220" /><Side x={190} y={225} />{block(228, 22)}<Leg d="M203 160Q236 162 238 174Q240 184 236 194" /><Side x={237} y={200} turn={8} />
      <SideBody arm="M200 116Q214 132 228 140" hand={[239, 145]} />
    </> : <>
      <Way back={key.endsWith('back')} />
      {key.startsWith('toes') ? toeWalk : tandemWalk}
      <SideBody {...swing} />
    </>}
    <rect x="9" y="176" width="122" height="84" rx="13" fill="#f0d9ad" />
    <g clipPath="url(#es-inset)"><svg x="6" y="176" width="128" height="84" viewBox={pose ? key === 'tandem' ? '56 37 208 137' : '66 44 188 123' : '0 0 320 210'}><Stance id={key} plain /></svg></g>
    <rect x="9" y="176" width="122" height="84" rx="13" fill="none" stroke="#fff7e0" strokeWidth="4" /><rect x="7" y="174" width="126" height="88" rx="15" fill="none" stroke="#b58d55" strokeWidth="1.5" />
  </svg>
}

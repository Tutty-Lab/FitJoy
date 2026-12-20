import type { ReactNode } from 'react'
import { L } from '../../lib/i18n'

// Where the feet go in each of the 18 self-test tasks, seen from above.
type FootProps = { x: number; y: number; left?: boolean; turn?: number; size?: number; toes?: boolean; ghost?: boolean }
function Foot({ x, y, left, turn = 0, size = 1, toes, ghost }: FootProps) {
  const look = ghost ? { fill: 'none', strokeDasharray: '5 5', opacity: .55 } : { fill: '#fdbe8d' }
  return <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${left ? -size : size} ${size})`} stroke="#62301a" strokeWidth="2.4" strokeLinejoin="round">
    {toes
      ? <><path d="M-11 -2C-18 -10 -19 -25 -12 -30 -4 -35 12 -32 15 -20 17 -10 10 0 -1 1Z" {...look} /><path d="M-7 8C-12 20 -14 34 -6 41 0 45 10 42 11 32 12 22 9 14 8 6" fill="none" strokeDasharray="4 5" opacity=".5" /></>
      : <path d="M-9 40C-16 34 -11 14 -10 2 -9 -8 -18 -14 -16 -24 -14 -32 -3 -34 5 -31 14 -28 17 -19 15 -8 13 2 10 14 11 26 12 38 6 43 0 43 -4 43 -7 42 -9 40Z" {...look} />}
    {[[-11, -38, 6.4, 7.4], [0, -40, 4.6, 5.6], [8, -37, 4.2, 5], [14.5, -31.5, 3.8, 4.5], [18, -24.5, 3.3, 4]].map(([cx, cy, rx, ry]) => <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} {...look} />)}
  </g>
}
const Arrow = ({ d, head }: { d: string; head: string }) => <g fill="none" stroke="#2f6265" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /><path d={head} /></g>
const Line = () => <path d="M22 105H298" stroke="#2f6265" strokeWidth="3" strokeDasharray="9 8" opacity=".6" />
const Roll = () => <g stroke="#1f4a4d" strokeWidth="2.4"><rect x="74" y="78" width="172" height="54" rx="14" fill="#5f9a91" /><path d="M78 94H242M78 112H242" opacity=".45" /><ellipse cx="246" cy="105" rx="11" ry="27" fill="#8fbcae" /><path d="M246 92Q252 98 250 108 246 116 242 108 242 100 247 101" fill="none" /></g>
const pair = (gap: number) => <><Foot left x={160 - gap} y={108} /><Foot x={160 + gap} y={108} /></>

const walk = (kind: 'heel' | 'toes', back: boolean) => <>
  <Line />
  {[0, 1, 2].map(i => <Foot key={i} x={kind === 'heel' ? 78 + i * 76 : 74 + i * 78} y={105 + (kind === 'heel' ? 0 : i % 2 ? 11 : -11)} left={i % 2 === 0} turn={90} size={.82} toes={kind === 'toes'} />)}
  {back ? <Arrow d="M236 172H92" head="M108 158L92 172 108 186" /> : <Arrow d="M84 172H228" head="M212 158L228 172 212 186" />}
  <text x="262" y="179" fontSize="21" fontWeight="900" fill="#2f6265">3 m</text>
</>
const pictures: Record<string, ReactNode> = {
  parallel: pair(19),
  tandem: <><Line /><Foot x={204} y={105} turn={90} /><Foot left x={116} y={105} turn={90} /></>,
  'flamingo-light-r': <><Foot left x={146} y={112} /><Foot x={168} y={94} turn={-14} /></>,
  'flamingo-light-l': <><Foot x={174} y={112} /><Foot left x={152} y={94} turn={14} /></>,
  'flamingo-r': <><Foot left ghost x={128} y={96} /><Foot x={176} y={108} /></>,
  'flamingo-l': <><Foot ghost x={192} y={96} /><Foot left x={144} y={108} /></>,
  steps: <>{pair(22)}<Arrow d="M92 142V74" head="M78 90L92 74 106 90" /><Arrow d="M228 74V142" head="M214 126L228 142 242 126" /></>,
  'mat-parallel': <><Roll />{pair(19)}</>,
  'mat-hip': <><Roll />{pair(44)}</>,
  cushion: <><circle cx="160" cy="106" r="80" fill="#8fbcae" stroke="#1f4a4d" strokeWidth="2.4" /><circle cx="160" cy="106" r="64" fill="none" stroke="#1f4a4d" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" opacity=".6" />{pair(19)}</>,
  'tandem-fwd': walk('heel', false), 'tandem-back': walk('heel', true), 'toes-fwd': walk('toes', false), 'toes-back': walk('toes', true),
  dynamic: <>
    {[0, 1, 2, 3].map(i => <rect key={i} x={52 + i * 68} y={52} width={15} height={106} rx={5} fill={i % 2 ? '#8fbcae' : '#5f9a91'} stroke="#1f4a4d" strokeWidth="2.4" />)}
    {[0, 1, 2].map(i => <Foot key={i} x={94 + i * 68} y={i % 2 ? 128 : 84} left={i % 2 === 0} turn={90} size={.56} />)}
    <Arrow d="M92 184H228" head="M213 172L228 184 213 196" />
  </>,
  'sit-stand': <>
    <g fill="#c78a4c" stroke="#62301a" strokeWidth="3" strokeLinejoin="round"><path d="M122 24H198V88H122ZM112 96H208V118H112ZM118 118H130V182H118ZM190 118H202V182H190Z" /><path d="M140 34V80M160 34V80M180 34V80" fill="none" /></g>
    <Arrow d="M70 148V66" head="M54 84L70 66 86 84" /><Arrow d="M250 66V148" head="M234 130L250 148 266 130" />
  </>,
}

/** `plain`: only the drawing, as an inset of another picture. */
export default function Stance({ id, label, plain }: { id: string; label?: string; plain?: boolean }) {
  const closed = id.endsWith('-eyes')
  if (plain) return <g><path d="M0 42H320M0 84H320M0 126H320M0 168H320M70 0V42M210 42V84M110 84V126M260 126V168M150 168V210" stroke="#c99c5f" strokeWidth="1.6" opacity=".5" />{pictures[id]}</g>
  return <svg viewBox="0 0 320 210" role="img" aria-label={label}>
    <rect width="320" height="210" fill="#f0d9ad" />
    <path d="M0 42H320M0 84H320M0 126H320M0 168H320M70 0V42M210 42V84M110 84V126M260 126V168M150 168V210" stroke="#c99c5f" strokeWidth="1.6" opacity=".5" />
    {pictures[closed ? id.slice(0, -5) : id]}
    {closed && <g transform="translate(12 12)"><rect width={L('Augen zu', 'Nhắm mắt', 'Eyes closed').length * 9 + 50} height="32" rx="16" fill="#2f6265" /><path d="M12 14Q21 23 30 14M14 19L11 22M21 20V24M28 19L31 22" fill="none" stroke="#fff5dd" strokeWidth="2.6" strokeLinecap="round" /><text x="38" y="21" fontSize="14" fontWeight="800" fill="#fff5dd">{L('Augen zu', 'Nhắm mắt', 'Eyes closed')}</text></g>}
  </svg>
}

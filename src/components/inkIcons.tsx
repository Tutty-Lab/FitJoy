import type { SVGProps } from 'react'

// Small icons drawn like Vestibu: his brown ink line and flat colours (see ink.css).
type P = SVGProps<SVGSVGElement>
const ink = { stroke: '#50200a', strokeWidth: 2.8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const art = (p: P) => ({ viewBox: '0 0 48 48', fill: 'none', 'aria-hidden': true, ...p } as const)

export const InkDice = (p: P) => <svg {...art(p)}>
  <path d="M27 8.500 41 12.500Q43.500 13.300 42.800 15.800L38.800 29.500Q38 32 35.500 31.200L21.500 27.200Z" fill="#e4613f" {...ink} />
  <path d="M7.500 17.500Q7 15 9.500 14.400L25 11.400Q27.600 11 28.200 13.500L31.500 29.800Q32 32.400 29.400 33L14 36.200Q11.400 36.700 10.800 34.100Z" fill="#fffaf0" {...ink} transform="translate(-1 5)" />
  <g fill="#50200a"><circle cx="13" cy="25" r="2.300" /><circle cx="18.500" cy="29" r="2.300" /><circle cx="24" cy="33" r="2.300" /></g><circle cx="35" cy="20" r="2.200" fill="#fffaf0" />
</svg>
export const InkMap = (p: P) => <svg {...art(p)}>
  <path d="M5 13 17 8 31 13 43 8V35L31 40 17 35 5 40Z" fill="#fffaf0" {...ink} /><path d="M17 8 31 13V40L17 35Z" fill="#bcd8dd" {...ink} />
  <path d="M10 31Q14 24 20 27T30 24" stroke="#e4613f" strokeWidth="2.800" strokeLinecap="round" strokeDasharray=".1 5" /><path d="M34 17 39.500 22M39.500 16.500 34 22.500" {...ink} stroke="#e4613f" strokeWidth={3.200} />
</svg>
export const InkBook = (p: P) => <svg {...art(p)}>
  <path d="M10 10Q10 6 14 6H38V36H14Q10 36 10 40Z" fill="#2c5470" {...ink} /><path d="M38 36H14Q10 36 10 39.500T14 43H38Z" fill="#fffaf0" {...ink} />
  <path d="M28 6V20L31.500 17 35 20V6Z" fill="#ffc53d" {...ink} strokeWidth={2.400} /><path d="M16 14V28" stroke="#7fa3b8" strokeWidth="2.800" strokeLinecap="round" />
</svg>
export const InkGear = (p: P) => <svg {...art(p)}>
  <path d={'M' + Array.from({ length: 8 }, (_, i) => [[-.24, 15], [-.17, 20], [.17, 20], [.24, 15]].map(([a, r]) => `${(24 + Math.sin(i * Math.PI / 4 + a) * r).toFixed(1)} ${(24 - Math.cos(i * Math.PI / 4 + a) * r).toFixed(1)}`).join(' ')).join(' ') + 'Z'} fill="#ffc53d" {...ink} />
  <circle cx="24" cy="24" r="6.500" fill="#fffaf0" {...ink} />
</svg>
/** The two signs on the gold button of Home: first the self-test, then the day's minute. */
export const InkTest = (p: P) => <svg {...art(p)}>
  <path d="M10 10H38V43H10Z" fill="#fffaf0" {...ink} /><path d="M18 6H30V13H18Z" fill="#2c5470" {...ink} />
  <path d="m15 22 2.500 2.500L21.500 20M15 33l2.500 2.500L21.500 31" {...ink} stroke="#e4613f" strokeWidth={3.200} /><path d="M27 23H33M27 34H33" {...ink} />
</svg>
export const InkPlay = (p: P) => <svg {...art(p)}><path d="M13 9.500Q13 5.500 16.500 7.500L38 21Q41.500 23.500 38 26.500L17 40Q13 42.500 13 38Z" fill="#fffaf0" {...ink} strokeWidth={3.200} /></svg>
export const InkStop = (p: P) => <svg {...art(p)}><path d="M11 12Q11 9 14 9L35 10Q38 10 38 13L37 36Q37 39 34 39L13 38Q10 38 10 35Z" fill="#fffaf0" {...ink} strokeWidth={3.200} /></svg>
export const InkDone = (p: P) => <svg {...art(p)}><circle cx="24" cy="24" r="18" fill="#fffaf0" {...ink} /><path d="m15 25 6.500 6.500L33.500 17.500" {...ink} stroke="#e4613f" strokeWidth={4.600} /></svg>
export const InkHome = (p: P) => <svg {...art(p)}><path d="M10 23V39Q10 42 13 42H35Q38 42 38 39V23L24 10Z" fill="#fffaf0" {...ink} /><path d="M20 42V31Q20 28 24 28T28 31V42Z" fill="#2c5470" {...ink} /><path d="M4 25.500Q3 23.500 5 22L22 6.500Q24 5 26 6.500L43 22Q45 23.500 44 25.500T40 27L24 13L8 27Q5 27.500 4 25.500Z" fill="#e4613f" {...ink} /></svg>
export const InkAgain = (p: P) => <svg {...art(p)}><path d="M37.500 29A15 15 0 1 1 35 14.500" {...ink} strokeWidth={9.500} /><path d="M37.500 29A15 15 0 1 1 35 14.500" {...ink} stroke="#e4613f" strokeWidth={4.400} /><path d="M41 5.500L40.500 21.500L26 16Z" fill="#e4613f" {...ink} /></svg>
/** What the gold button opens after a minute: the chest with the day's bonus, or the favourite of the week. */
export const InkChest = (p: P) => <svg {...art(p)}><path d="M6 22H42V38Q42 41 39 41H9Q6 41 6 38Z" fill="#cc4f30" {...ink} /><path d="M6 22Q5.500 8.500 17 8H31Q42.500 8.500 42 22Z" fill="#e4613f" {...ink} /><path d="M11 10.500Q13 8.500 16 8.200V41H11ZM32 8.200Q35 8.500 37 10.500V41H32Z" fill="#ffc53d" {...ink} strokeWidth={2.200} /><path d="M19.500 18.500H28.500V26Q28.500 30 24 30T19.500 26Z" fill="#fffaf0" {...ink} /><path d="M24 22.500V25.500" {...ink} strokeWidth={3.200} /></svg>
export const InkPlus = (p: P) => <svg {...art(p)}><circle cx="24" cy="24" r="18" fill="#2c5470" {...ink} /><path d="M24 15V33M15 24H33" fill="none" stroke="#50200a" strokeWidth="11" strokeLinecap="round" /><path d="M24 15V33M15 24H33" fill="none" stroke="#fffaf0" strokeWidth="6" strokeLinecap="round" /></svg>
export const InkWheel = (p: P) => <svg {...art(p)}><circle cx="24" cy="26" r="17.500" fill="#fffaf0" {...ink} /><path d="M24 26L15.200 10.900A17.500 17.500 0 0 1 32.800 10.900ZM24 26L41.500 26A17.500 17.500 0 0 1 32.800 41.200ZM24 26L15.200 41.200A17.500 17.500 0 0 1 6.500 26Z" fill="#e4613f" {...ink} strokeWidth={2} /><circle cx="24" cy="26" r="4" fill="#ffc53d" {...ink} strokeWidth={2} /><path d="M24 15L18.500 5Q24 1.500 29.500 5Z" fill="#2c5470" {...ink} strokeWidth={2.200} /></svg>
export const InkBubbles = (p: P) => <svg {...art(p)}><circle cx="19" cy="28" r="14.500" fill="#dcebe6" {...ink} /><circle cx="37" cy="15" r="8" fill="#dcebe6" {...ink} /><circle cx="39" cy="37" r="4.500" fill="#dcebe6" {...ink} /><path d="M10.500 27A9 9 0 0 1 17 19.500M32.500 14A5 5 0 0 1 36 10.800" stroke="#fff" strokeWidth="3.600" strokeLinecap="round" /><path d="M27.500 31A9 9 0 0 1 21 36.500" stroke="#e4613f" strokeWidth="3" strokeLinecap="round" /></svg>
export const InkStar = (p: P) => <svg {...art(p)}><path d="M24 5.500Q25.800 5.500 26.700 7.400L31 16.500L41 17.800Q44.600 18.400 42 21.200L34.800 28.200L36.600 38.200Q37 41.800 33.800 40.200L24 35.200L14.200 40.200Q11 41.800 11.400 38.200L13.200 28.200L6 21.200Q3.400 18.400 7 17.800L17 16.500L21.300 7.400Q22.200 5.500 24 5.500Z" fill="#fffaf0" {...ink} /></svg>
export const InkPause = (p: P) => <svg {...art(p)}><path d="M11 10Q11 7.500 13.500 7.500L19 8Q21 8 21 10.500L20.500 38Q20.500 40.500 18 40.500L13 40Q10.500 40 10.500 37.500ZM27.500 10Q27.500 7.500 30 7.500L35.500 8Q37.500 8 37.500 10.500L37 38Q37 40.500 34.500 40.500L29.500 40Q27 40 27 37.500Z" fill="#fffaf0" {...ink} strokeWidth={3.200} /></svg>

/** The stopwatch: a honey slice gets smaller while the 30 seconds run. */
export const InkWatch = ({ value, left, label }: { value: number; left: number; label: string }) => {
  const a = left * Math.PI * 2
  return <svg className="chk-clock" viewBox="0 0 100 112" role="img" aria-label={label}>
    <path d="M42 4H58V16H42ZM80 22 88 30" fill="#f29c22" {...ink} /><circle cx="50" cy="61" r="45" fill="#f29c22" {...ink} /><circle cx="50" cy="61" r="35" fill="#fffaf0" {...ink} />
    {left > .999 ? <circle cx="50" cy="61" r="33" fill="#ffe39a" /> : left > 0 && <path d={`M50 61V28A33 33 0 ${a > Math.PI ? 1 : 0} 1 ${50 + 33 * Math.sin(a)} ${61 - 33 * Math.cos(a)}Z`} fill="#ffe39a" />}
    <text x="50" y="74" textAnchor="middle">{value}</text>
  </svg>
}
/** Where a day happens (journal, map card). */
export const InkPin = (p: P) => <svg {...art(p)}><path d="M24 43Q11 29 11 19.500A13 13 0 0 1 37 19.500Q37 29 24 43Z" fill="#e4613f" {...ink} /><circle cx="24" cy="19.500" r="5" fill="#fffaf0" {...ink} /></svg>
/** Compared with last time: harder (down), the same, easier (up). */
const trend = (d: string, fill: string) => (p: P) => <svg {...art(p)}><circle cx="24" cy="24" r="18" fill={fill} {...ink} /><path d={d} {...ink} strokeWidth={3.400} /></svg>
export const InkHarder = trend('M16 17 31 31M31 21V31H21', '#f6c9b5')
export const InkSame = trend('M14 24H33M26 17 33 24 26 31', '#fff0cb')
export const InkEasier = trend('M16 31 31 17M21 17H31V27', '#cfe5d6')
/** The whole island at once (map). */
export const InkFit = (p: P) => <svg {...art(p)}><path d="M8 17V11Q8 8 11 8H17M31 8H37Q40 8 40 11V17M40 31V37Q40 40 37 40H31M17 40H11Q8 40 8 37V31" {...ink} strokeWidth={3.400} /><path d="M17 26Q19 17 26 18Q33 19 31 27Q29 32 22 31Q16 30 17 26Z" fill="#bcd8dd" {...ink} /></svg>
/** Plain faces for "how do you feel today?" (journal): one yellow round face, only eyes and mouth change. */
const MOOD_FACES: Record<string, string> = {
  uncomfortable: '<path d="M14.500 19.500 20 17M33.500 19.500 28 17"/><circle cx="18" cy="23" r="2.300" fill="#50200a" stroke="none"/><circle cx="30" cy="23" r="2.300" fill="#50200a" stroke="none"/><path d="M16.500 34Q24 28 31.500 34"/>',
  tired: '<path d="M14 22Q17.500 24.500 21 22M27 22Q30.500 24.500 34 22"/><path d="M18 32.500Q21 30.500 24 32.500T30 32.500"/>',
  neutral: '<circle cx="18" cy="21.500" r="2.300" fill="#50200a" stroke="none"/><circle cx="30" cy="21.500" r="2.300" fill="#50200a" stroke="none"/><path d="M17.500 31.500H30.500"/>',
  okay: '<circle cx="18" cy="21" r="2.300" fill="#50200a" stroke="none"/><circle cx="30" cy="21" r="2.300" fill="#50200a" stroke="none"/><path d="M16 28.500Q24 36 32 28.500"/>',
  great: '<path d="M14 22.500Q17.500 17.500 21 22.500M27 22.500Q30.500 17.500 34 22.500"/><path d="M14.500 28H33.500Q33 37.500 24 37.500Q15 37.500 14.500 28Z" fill="#b64a34"/>',
}
export const InkMood = ({ mood, ...p }: P & { mood: string }) => <svg {...art(p)}>
  <circle cx="24" cy="24" r="19" fill="#ffd35e" {...ink} /><g fill="none" {...ink} dangerouslySetInnerHTML={{ __html: MOOD_FACES[mood] ?? MOOD_FACES.neutral }} />
</svg>
/** Settings: one small drawing per row, like the keys on Home. */
export const InkAlarm = (p: P) => <svg {...art(p)}><path d="M8 15Q8 7 16 7M40 15Q40 7 32 7" {...ink} strokeWidth={3.200} /><path d="M15 39 12 43M33 39 36 43" {...ink} /><circle cx="24" cy="26" r="15" fill="#fffaf0" {...ink} /><path d="M24 17V26L30 30" {...ink} stroke="#e4613f" strokeWidth={3.200} /></svg>
export const InkBell = (p: P) => <svg {...art(p)}><path d="M12 33Q15 30 15 22Q15 11 24 11Q33 11 33 22Q33 30 36 33Z" fill="#ffc53d" {...ink} /><path d="M20 37Q24 42 28 37" {...ink} /><circle cx="24" cy="8.500" r="2.500" fill="#ffc53d" {...ink} /></svg>
export const InkSound = (p: P) => <svg {...art(p)}><path d="M8 19H15L25 11V37L15 29H8Z" fill="#2c5470" {...ink} /><path d="M31 18Q35 24 31 30M36 13Q43 24 36 35" {...ink} /></svg>
export const InkGlobe = (p: P) => <svg {...art(p)}><circle cx="24" cy="24" r="17" fill="#bcd8dd" {...ink} /><path d="M24 7Q15 24 24 41Q33 24 24 7M8 19H40M8 29H40" {...ink} strokeWidth={2.400} /></svg>
export const InkMoon = (p: P) => <svg {...art(p)}><path d="M30 8A17 17 0 1 0 40 32A14 14 0 0 1 30 8Z" fill="#ffc53d" {...ink} /><path d="M36 9V15M33 12H39" {...ink} strokeWidth={2.400} /></svg>
export const InkShield = (p: P) => <svg {...art(p)}><path d="M24 6 39 11V23Q39 36 24 43Q9 36 9 23V11Z" fill="#2c5470" {...ink} /><path d="M17 24 22 29 31 19" {...ink} stroke="#fffaf0" strokeWidth={3.400} /></svg>
export const InkDoor = (p: P) => <svg {...art(p)}><path d="M12 42V8H32V42" fill="#c67c3d" {...ink} /><circle cx="27" cy="26" r="2" fill="#50200a" /><path d="M8 42H40M36 20 42 26 36 32M42 26H33" {...ink} /></svg>
export const InkSunrise = (p: P) => <svg {...art(p)}><path d="M11 33A13 13 0 0 1 37 33Z" fill="#ffc53d" {...ink} /><path d="M6 38H42M24 9V14M10 18 13.500 21.500M38 18 34.500 21.500" {...ink} /></svg>
export const InkSun = (p: P) => <svg {...art(p)}><circle cx="24" cy="24" r="9.500" fill="#ffc53d" {...ink} /><path d="M24 5V10M24 38V43M5 24H10M38 24H43M10.500 10.500 14 14M34 34 37.500 37.500M37.500 10.500 34 14M14 34 10.500 37.500" {...ink} /></svg>
export const InkLock = (p: P) => <svg {...art(p)}><path d="M16 22V15.500Q16 8 24 8Q32 8 32 15.500V22" {...ink} strokeWidth={3.200} /><path d="M10.500 23.500Q10.500 21 13 21H35Q37.500 21 37.500 23.500V38Q37.500 41 34.500 41H13.500Q10.500 41 10.500 38Z" fill="#ffc53d" {...ink} /><path d="M24 28.500V33.500" {...ink} strokeWidth={3.400} /></svg>
export const InkPiece = (p: P) => <svg {...art(p)}><path d="M9 14Q9 11 12 11H19Q18 5 24 5Q30 5 29 11H36Q39 11 39 14V21Q45 20 45 26Q45 32 39 31V38Q39 41 36 41H12Q9 41 9 38V31Q14.500 32 14.500 26Q14.500 20 9 21Z" fill="#8fb3c7" {...ink} /><path d="M16 17Q20 15.500 23 17.500" stroke="#fffaf0" strokeWidth={2.600} strokeLinecap="round" /></svg>
export const InkLetter = (p: P) => <svg {...art(p)}><path d="M7 14.500Q7 12 9.500 12H38.500Q41 12 41 14.500V34.500Q41 37 38.500 37H9.500Q7 37 7 34.500Z" fill="#fffaf0" {...ink} /><path d="M8.500 13.500 24 26 39.500 13.500" {...ink} /><circle cx="24" cy="26" r="4.800" fill="#f29c22" {...ink} strokeWidth={2.400} /></svg>
/** A picture to keep. */
export const InkPicture = (p: P) => <svg {...art(p)}><path d="M6 13Q6 10 9 10H39Q42 10 42 13V36Q42 39 39 39H9Q6 39 6 36Z" fill="#fffaf0" {...ink} /><path d="M11 34L19 23L25.500 30L30 25.500L37 34Z" fill="#a9c98f" {...ink} strokeWidth={2.400} /><circle cx="32" cy="18.500" r="3.800" fill="#ffc53d" {...ink} strokeWidth={2.200} /></svg>
export const InkShell = (p: P) => <svg {...art(p)}><path d="M24 40.500 12.500 35Q4.500 22 13 12.500Q24 3.500 35 12.500Q43.500 22 35.500 35Z" fill="#ffc53d" {...ink} /><path d="M24 39 14.500 15M24 39 19 9.500M24 39 24 8M24 39 29 9.500M24 39 33.500 15" {...ink} strokeWidth={2.200} /><path d="M19.500 40.500H28.500V44H19.500Z" fill="#f29c22" {...ink} strokeWidth={2.200} /></svg>

// Sign-in: the traveller, the name on a luggage tag, a repeated password, the eye that shows it, a tick
export const InkPerson = (p: P) => <svg {...art(p)}><path d="M8.500 41Q9 28.500 24 28.500Q39 28.500 39.500 41Z" fill="#2c5470" {...ink} /><circle cx="24" cy="17" r="9.500" fill="#f9b95a" {...ink} /></svg>
export const InkTag = (p: P) => <svg {...art(p)}><path d="M17 15 24 6 31 15" {...ink} strokeWidth={2.400} /><path d="M8 19Q8 15.500 11.500 15.500H36.500Q40 15.500 40 19V36.500Q40 40 36.500 40H11.500Q8 40 8 36.500Z" fill="#fffaf0" {...ink} /><path d="M14.500 25H33.500M14.500 32H26" {...ink} strokeWidth={2.600} /></svg>
export const InkLocks = (p: P) => <svg {...art(p)}><path d="M16 22V15.500Q16 8 24 8Q32 8 32 15.500V22" {...ink} strokeWidth={3.200} /><path d="M10.500 23.500Q10.500 21 13 21H35Q37.500 21 37.500 23.500V38Q37.500 41 34.500 41H13.500Q10.500 41 10.500 38Z" fill="#ffc53d" {...ink} /><path d="M17.500 31 22.500 35.500 31 26.500" {...ink} strokeWidth={3.400} /></svg>
export const InkEye = ({ shut, ...p }: P & { shut?: boolean }) => <svg {...art(p)}>{shut
  ? <path d="M7 21Q24 36 41 21M12.500 26.500 9 31.500M24 30.500V36.500M35.500 26.500 39 31.500" {...ink} strokeWidth={3} />
  : <><path d="M6 24.500Q24 6.500 42 24.500Q24 41.500 6 24.500Z" fill="#fffaf0" {...ink} strokeWidth={3} /><circle cx="24" cy="24" r="6" fill="#50200a" /><circle cx="26.200" cy="21.800" r="1.800" fill="#fffaf0" /></>}</svg>
export const InkTick = (p: P) => <svg {...art(p)}><path d="M9 26Q15 30 19 37Q26 20 39 11" {...ink} stroke="#2c5470" strokeWidth={6} /></svg>
export const InkPhone = (p: P) => <svg {...art(p)}><path d="M13 9.500Q13 6 16.500 6H31.500Q35 6 35 9.500V38.500Q35 42 31.500 42H16.500Q13 42 13 38.500Z" fill="#2c5470" {...ink} /><path d="M17.500 11.500H30.500V34H17.500Z" fill="#fffaf0" {...ink} strokeWidth={2.200} /><path d="M22.500 38H25.500" stroke="#fffaf0" strokeWidth={2.600} strokeLinecap="round" /></svg>
export const InkHeart = (p: P) => <svg {...art(p)}><path d="M24 40.500C10 31 5 24.500 5 17.500C5 11 10 7.500 15 7.500C19 7.500 22.500 9.800 24 13.500C25.500 9.800 29 7.500 33 7.500C38 7.500 43 11 43 17.500C43 24.500 38 31 24 40.500Z" fill="#e4613f" {...ink} /></svg>

// Small round pictures of the island's signs, drawn like Vestibu (brown ink line, flat colours, see ink.css).
const INK = '#50200a', DENIM = '#2c5470', HONEY = '#ffc53d', RED = '#e4613f', WOOD = '#c67c3d', SKY = '#bcd8dd', PAPER = '#fffaf0', LEAF = '#9cc28f'
const pic = (inner: string) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${PAPER}"/><g stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`)
const wave = (y: number, color = DENIM) => `<path d="M7 ${y}Q11 ${y - 4} 15 ${y}T23 ${y}T31 ${y}T39 ${y}" fill="none" stroke="${color}" stroke-width="3"/>`
const ICONS: Record<string, string> = {
  home: `<path d="M12 23V38H36V23L24 12Z" fill="${HONEY}"/><path d="M20.5 38V29.5H27.5V38" fill="${DENIM}"/><path d="M9 25 24 11 39 25" fill="none" stroke-width="3"/>`,
  harbor: `<path d="M24 29V9L35 26H24" fill="${PAPER}"/><path d="M9 29H39L34 37H14Z" fill="${RED}"/>${wave(42)}`,
  brook: `<path d="M24 7 35 21H29.5L37 32H11L18.5 21H13Z" fill="${LEAF}"/><path d="M24 32V41" fill="none"/>`,
  stream: `<path d="M24 8C24 8 14 20 14 27A10 10 0 0 0 34 27C34 20 24 8 24 8Z" fill="${SKY}"/><path d="M19 27Q20 32 24.5 33" fill="none" stroke="${PAPER}" stroke-width="2.8"/>`,
  coast: `<circle cx="31" cy="17" r="6.5" fill="${HONEY}"/>${wave(29)}${wave(37)}`,
  tower: `<path d="M19 40 21 16H27L29 40Z" fill="${PAPER}"/><path d="M20.3 25H27.7M19.7 32.5H28.3" fill="none" stroke="${RED}" stroke-width="3.4"/><path d="M18.5 16H29.5L27 9.5H21Z" fill="${RED}"/><path d="M13 40H35" fill="none"/>`,
  bridge: `<path d="M6 31H42V36H6Z" fill="${WOOD}"/><path d="M6 31Q24 15 42 31M12 26.5V31M18 23V31M24 21.5V31M30 23V31M36 26.5V31" fill="none"/>`,
  garden: `<path d="M24 11V41" fill="none"/><path d="M12 13H32L36 17.5L32 22H12Z" fill="${HONEY}"/><path d="M36 25H16L12 29.5L16 34H36Z" fill="${PAPER}"/>`,
  street: `<path d="M24 18V41M18 41H30" fill="none"/><path d="M17 18H31L28 9H20Z" fill="${HONEY}"/>`,
  bus: `<path d="M10 14Q10 10 14 10H34Q38 10 38 14V34H10Z" fill="${HONEY}"/><path d="M14 15H34V24H14Z" fill="${SKY}"/><circle cx="16.5" cy="35.5" r="3.5" fill="${INK}"/><circle cx="31.5" cy="35.5" r="3.5" fill="${INK}"/>`,
  park: `<path d="M9 20H39V26H9Z" fill="${WOOD}"/><path d="M8 29H40V33H8Z" fill="${WOOD}"/><path d="M13 33V40M35 33V40M13 26V29M35 26V29" fill="none"/>`,
  stones: `<ellipse cx="14" cy="34" rx="7" ry="4.5" fill="#d9c3a0"/><ellipse cx="26" cy="26" rx="6.5" ry="4" fill="#d9c3a0"/><ellipse cx="35" cy="18" rx="5.5" ry="3.5" fill="#d9c3a0"/>`,
  lookout: `<path d="M20 21H28V26H20Z" fill="${INK}"/><circle cx="15.5" cy="28" r="7.5" fill="${DENIM}"/><circle cx="32.5" cy="28" r="7.5" fill="${DENIM}"/><circle cx="13.5" cy="26" r="2" fill="${PAPER}" stroke="none"/><circle cx="30.5" cy="26" r="2" fill="${PAPER}" stroke="none"/>`,
}
/** The picture of a sign: its stop on the island; the forest and the stream share one stop. */
export const placeIcon = (stop: string, main?: boolean) => pic(ICONS[stop === 'brook' && !main ? 'stream' : stop] ?? ICONS.home)

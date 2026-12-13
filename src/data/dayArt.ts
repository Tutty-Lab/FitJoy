// 2D cartoon day scenes (9:16, /home/days/day{n}.webp). Home shows the full picture, the journal crops its middle.
// Add a day here once its picture exists; other days use the neutral scene on Home and the older picture in the journal.
const PAINTED = new Set([...Array.from({ length: 30 }, (_, i) => i + 1), 33, 56, 88])
const BASE = import.meta.env.BASE_URL

export const hasDayArt = (day: number) => PAINTED.has(day)
export const homeArt = (day: number) => `${BASE}home/days/${PAINTED.has(day) ? `day${day}` : 'neutral'}.webp`
export const journalArt = (day: number) => PAINTED.has(day) ? homeArt(day) : `${BASE}story/day${day}.webp`

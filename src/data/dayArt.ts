// 2D cartoon scene of each day 1–90 (9:16, /home/days/day{n}.webp). Home shows the full picture, the journal crops its middle.
// Bump ART_VERSION whenever the pictures are redrawn under the same names, so phones fetch the new ones.
const ART_VERSION = '20261214'
export const dayArt = (day: number) => `${import.meta.env.BASE_URL}home/days/day${day}.webp?v=${ART_VERSION}`

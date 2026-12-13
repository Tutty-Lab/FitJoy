// 2D cartoon scene of each day 1–90 (9:16, /home/days/day{n}.webp). Home shows the full picture, the journal crops its middle.
export const dayArt = (day: number) => `${import.meta.env.BASE_URL}home/days/day${day}.webp`

// The client's own picture of each day 1–90 (16:9, from FitJoy_Tagesbilder_01-90.pdf).
export const dayArt = (day: number) => `${import.meta.env.BASE_URL}days/day${day}.webp`

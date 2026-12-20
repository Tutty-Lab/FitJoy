// What follows the daily base minute. Source: "Vestibu_90_Tage_Begleitgeschichte Tage 7 u 11.xlsx", column E.
// Ordinary days have their own bonus exercise. Every 7th day the user picks a favourite of the past six days
// ("Lieblingsübung"), and four days later a game draws one exercise ("Glücksrad oder Spiel").
export type BonusKind = 'exercise' | 'favorite' | 'game'
export type GameKind = 'chest' | 'wheel' | 'bubbles'

export const FAVORITE_DAYS = [7, 14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84]
// The customer leaves the choice of game open; chest, wheel and bubbles take turns. Each draws one exercise at random.
export const GAME_DAYS: Record<number, GameKind> = {
  11: 'chest', 18: 'wheel', 25: 'bubbles', 32: 'chest', 39: 'wheel', 46: 'bubbles',
  53: 'chest', 60: 'wheel', 67: 'bubbles', 74: 'chest', 81: 'wheel', 88: 'bubbles',
}

export const bonusKind = (day: number): BonusKind => FAVORITE_DAYS.includes(day) ? 'favorite' : GAME_DAYS[day] ? 'game' : 'exercise'
export const nextGameDay = (day: number) => Object.keys(GAME_DAYS).map(Number).find(d => d >= day)

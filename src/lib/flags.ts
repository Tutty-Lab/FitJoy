// V3 reward model. The approved spec allows only "resolve hearts" (tim quyết tâm):
// no streak, XP, diamonds, lucky wheel or leaderboard. We keep that legacy logic in the
// codebase but hide it from the UI behind this flag, so it can be restored if needed.
// Flip to false to bring the old streak/XP/wheel chrome back.
export const HEARTS_ONLY = true

// Convenience negations for readability at call sites.
export const SHOW_STREAK = !HEARTS_ONLY
export const SHOW_XP = !HEARTS_ONLY
export const SHOW_LUCKY_WHEEL = !HEARTS_ONLY
export const SHOW_DIAMONDS = !HEARTS_ONLY

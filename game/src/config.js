// The Letter Forge — game constants. One job: every number the rules use,
// in one place, so a balance change never hides inside the game logic.
export const RACK_SIZE = 8;
export const FLAMES = 3;
export const ORDERS_TO_WIN = 8;
export const DEFAULT_SEED = 20261205;
export const MELT_COST = 5;
export const REDRAW_COST = 10;
export const REDRAW_COUNT = 3;
export const COMBO_CAP = 3;
export const PATTERN_BONUS = 15;
export const POINTS_PER_LETTER = 10;
// The letter bag: Scrabble-style counts, so common letters turn up often
// and rare letters feel precious. The bag is drawn with the seeded RNG.
export const BAG = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1,
  L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2,
  W: 2, X: 1, Y: 2, Z: 1,
};

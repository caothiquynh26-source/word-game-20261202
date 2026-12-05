// The Letter Forge — the screenshot scenes behind ?shot=start|play|forge|end.
// Each one plays the real rules forward from a fresh game with a fixed
// seed, steered by a simple autopilot (always forge the best word the rack
// can answer the order with), so every frame is what a short game really
// looks like and the same seed always gives the same frame.
import { bestWordForOrder, startGame, submitWord, typeLetter } from './state.js';

/** Forge the best word the rack can answer the current order with. */
function playBestWord(game) {
  const word = bestWordForOrder(game);
  if (!word) return false;
  for (const letter of word) {
    if (!typeLetter(game, letter)) return false;
  }
  return submitWord(game) === 'forged';
}

/** Build the best word into the tray without forging it (a mid-round frame). */
function buildBestWord(game) {
  const word = bestWordForOrder(game);
  if (!word) return false;
  for (const letter of word) {
    if (!typeLetter(game, letter)) return false;
  }
  game.feedback = 'A word is ready — press FORGE to strike it.';
  game.feedbackKind = 'info';
  return true;
}

/**
 * Set `game` to the named scene and return the screen to show. Any other
 * name is the title screen. The game itself is already a fresh seeded
 * game; this only plays it forward.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    startGame(game);
    playBestWord(game);
    playBestWord(game);
    buildBestWord(game);
    return { screen: 'play' };
  }
  if (name === 'forge') {
    startGame(game);
    playBestWord(game);
    playBestWord(game);
    playBestWord(game);
    return { screen: 'play' };
  }
  if (name === 'end') {
    startGame(game);
    let guard = 0;
    while (!game.over && guard < 40) {
      guard += 1;
      if (!playBestWord(game)) break;
    }
    return { screen: 'over' };
  }
  return { screen: 'title' };
}

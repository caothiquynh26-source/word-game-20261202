// The Letter Forge — the boot. One job: read the page's query, build the
// game, wire the controls, draw the first frame, and hand the test driver
// a handle to the live game. No rules live here; they live in state.js.
import { DEFAULT_SEED } from './config.js';
import { bestWordForOrder, createGame } from './state.js';
import { render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || DEFAULT_SEED);
const shot = params.get('shot');

let game = createGame(seed);

if (shot) {
  stageShot(shot, game);
  render(game);
  window.__shotReady = true;
} else {
  render(game);
}

wireInput(
  () => game,
  (next) => { game = next; },
);

// The handle the screenshot driver and the playtest read: the live game,
// its screen, and a small plain summary of the state.
window.__forge = {
  get state() {
    return game;
  },
  screen() {
    return game.screen;
  },
  shotState() {
    return {
      screen: game.screen,
      score: game.score,
      combo: game.combo,
      flames: game.flames,
      order: game.orderIndex + 1,
      orderText: game.orders[game.orderIndex] ? game.orders[game.orderIndex].text : null,
      rack: game.rack.slice(),
      tray: game.tray.slice(),
      feedback: game.feedback,
      forged: game.forged.map((entry) => entry.word),
      over: game.over,
    };
  },
  // Test affordance for the playtest driver: the best word the rack can
  // answer the current order with. The game itself never calls it.
  bestWord() {
    return bestWordForOrder(game);
  },
};

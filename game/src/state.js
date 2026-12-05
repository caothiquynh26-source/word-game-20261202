// The Letter Forge — the rules. One job: the whole game state and every
// move a player can make, with no DOM in it, so the rules can be tested
// on their own and the screenshots play them for real.
//
// The loop: a customer orders a word that fits a pattern. You build it
// from your rack of letter tiles and forge it. A good word earns coins,
// raises your combo and draws fresh tiles. A bad word cools the forge:
// three wrong words and the fire goes out. Forge all 8 orders to win.
import {
  BAG, COMBO_CAP, FLAMES, MELT_COST, ORDERS_TO_WIN, PATTERN_BONUS,
  POINTS_PER_LETTER, RACK_SIZE, REDRAW_COST, REDRAW_COUNT,
} from './config.js';
import { makeRng, shuffle } from './random.js';
import { WORDS, isWord } from './words.js';
import { ORDERS, buildableFromRack, matchesOrder, matchingWords } from './patterns.js';

/** Draw one letter from the bag, weighted by the bag's counts. */
function drawLetter(rng, bag) {
  let total = 0;
  for (const letter of Object.keys(bag)) total += bag[letter];
  let roll = rng.int(total);
  for (const letter of Object.keys(bag)) {
    roll -= bag[letter];
    if (roll < 0) return letter;
  }
  return 'E';
}

/** A fresh game: same seed, same rack, same orders, every load. */
export function createGame(seed) {
  const rng = makeRng(seed);
  const game = {
    seed,
    rng,
    screen: 'title',
    rack: [],
    tray: [],
    orderIndex: 0,
    orders: shuffle(ORDERS, rng).slice(0, ORDERS_TO_WIN),
    score: 0,
    combo: 0,
    flames: FLAMES,
    forged: [],
    feedback: '',
    feedbackKind: '',
    meltMode: false,
    over: null,
    plays: 0,
  };
  drawRack(game);
  ensurePlayable(game);
  return game;
}

export function currentOrder(game) {
  return game.orders[game.orderIndex];
}

function drawRack(game) {
  game.rack = [];
  for (let i = 0; i < RACK_SIZE; i += 1) game.rack.push(drawLetter(game.rng, BAG));
}

/**
 * The forge never leaves you stuck: if no dictionary word that fits the
 * current order can be spelled from the rack, swap one tile for a letter
 * a fitting word needs. It looks like a lucky draw; it is the forge
 * keeping the game playable.
 */
export function ensurePlayable(game) {
  const order = currentOrder(game);
  if (!order) return;
  const candidates = matchingWords(order, WORDS);
  for (let tries = 0; tries < 8; tries += 1) {
    const fitting = candidates.filter((w) => buildableFromRack(w, game.rack));
    if (fitting.length > 0) return;
    // Pick ONE fitting word and swap in every letter the rack is short on,
    // replacing only tiles the word does not need. Swapping in the whole
    // word at once is what makes this converge: chasing a new random word
    // every try can undo the last swap and never settle.
    const target = game.rng.pick(candidates);
    const neededCounts = {};
    for (const letter of target.toUpperCase()) neededCounts[letter] = (neededCounts[letter] || 0) + 1;
    const rackCounts = {};
    for (const letter of game.rack) rackCounts[letter] = (rackCounts[letter] || 0) + 1;
    const missing = [];
    const have = { ...rackCounts };
    for (const letter of target.toUpperCase()) {
      if (have[letter]) have[letter] -= 1;
      else missing.push(letter);
    }
    if (missing.length === 0) return;
    // Surplus tiles: letters the rack holds more of than the word needs.
    // There is always at least one (the rack holds 8 tiles, the word at
    // most 7, and at least one of its letters is missing).
    const surplus = [];
    const used = { ...rackCounts };
    for (let i = 0; i < game.rack.length; i += 1) {
      const letter = game.rack[i];
      if ((used[letter] || 0) > (neededCounts[letter] || 0)) {
        surplus.push(i);
        used[letter] -= 1;
      }
    }
    const spots = shuffle(surplus, game.rng).slice(0, missing.length);
    spots.forEach((pos, i) => { game.rack[pos] = missing[i]; });
  }
}

/** Move the rack tile at `index` into the word tray. */
export function addTile(game, index) {
  if (game.screen !== 'play' || game.over) return false;
  if (index < 0 || index >= game.rack.length) return false;
  if (game.tray.length >= 7) return false;
  const letter = game.rack.splice(index, 1)[0];
  game.tray.push(letter);
  game.feedback = '';
  game.feedbackKind = '';
  return true;
}

/** Take the tray letter at `index` back to the rack. */
export function returnTile(game, index) {
  if (game.screen !== 'play' || game.over) return false;
  if (index < 0 || index >= game.tray.length) return false;
  const letter = game.tray.splice(index, 1)[0];
  game.rack.push(letter);
  return true;
}

/** Type a letter: use the first matching tile in the rack, if there is one. */
export function typeLetter(game, letter) {
  const upper = letter.toUpperCase();
  const index = game.rack.indexOf(upper);
  if (index < 0) return false;
  return addTile(game, index);
}

/** Clear the tray, returning every letter to the rack. */
export function clearTray(game) {
  if (game.screen !== 'play' || game.over) return false;
  while (game.tray.length > 0) returnTile(game, game.tray.length - 1);
  game.feedback = '';
  game.feedbackKind = '';
  return true;
}

/** Melt one rack tile: discard it, draw a fresh one, lose 5 points. */
export function meltTile(game, index) {
  if (game.screen !== 'play' || game.over) return false;
  if (index < 0 || index >= game.rack.length) return false;
  game.rack.splice(index, 1);
  game.rack.push(drawLetter(game.rng, BAG));
  game.score = Math.max(0, game.score - MELT_COST);
  game.meltMode = false;
  game.feedback = `Melted a tile for a fresh one (−${MELT_COST} coins).`;
  game.feedbackKind = 'info';
  ensurePlayable(game);
  return true;
}

/** Redraw three rack tiles for 10 points. */
export function redrawTiles(game) {
  if (game.screen !== 'play' || game.over) return false;
  if (game.score < REDRAW_COST) {
    game.feedback = `New tiles cost ${REDRAW_COST} coins — forge a word first.`;
    game.feedbackKind = 'info';
    return false;
  }
  game.score -= REDRAW_COST;
  for (let i = 0; i < REDRAW_COUNT && game.rack.length > 0; i += 1) {
    game.rack.splice(game.rng.int(game.rack.length), 1);
  }
  for (let i = 0; i < REDRAW_COUNT; i += 1) game.rack.push(drawLetter(game.rng, BAG));
  game.feedback = `Fresh tiles, −${REDRAW_COST} coins.`;
  game.feedbackKind = 'info';
  ensurePlayable(game);
  return true;
}

/**
 * Forge the word in the tray. A word earns its letters times ten plus the
 * pattern bonus, multiplied by the combo; a wrong word costs a flame and
 * resets the combo. Returns 'forged', 'not-a-word', 'no-match', 'too-short'
 * or 'empty'.
 */
export function submitWord(game) {
  if (game.screen !== 'play' || game.over) return 'empty';
  const word = game.tray.join('').toLowerCase();
  if (word.length === 0) return 'empty';
  if (word.length < 3) {
    loseFlame(game, 'Too short — forge a word of 3 letters or more.');
    return 'too-short';
  }
  if (!isWord(word)) {
    loseFlame(game, `"${word.toUpperCase()}" is not in the forge's dictionary.`);
    return 'not-a-word';
  }
  const order = currentOrder(game);
  if (!matchesOrder(word, order)) {
    loseFlame(game, `"${word.toUpperCase()}" is a real word, but it does not fit the order: ${order.text}.`);
    return 'no-match';
  }
  const combo = Math.min(game.combo + 1, COMBO_CAP);
  game.combo = combo;
  const earned = (word.length * POINTS_PER_LETTER + PATTERN_BONUS) * combo;
  game.score += earned;
  game.forged.push({ word, order: order.text, points: earned });
  game.plays += 1;
  game.tray = [];
  for (let i = 0; i < word.length; i += 1) game.rack.push(drawLetter(game.rng, BAG));
  game.feedback = `FORGED! ${word.toUpperCase()} — ${word.length} letters, fits the order, +${earned} coins${combo > 1 ? ` (combo ×${combo})` : ''}.`;
  game.feedbackKind = 'good';
  game.orderIndex += 1;
  if (game.orderIndex >= game.orders.length) {
    game.over = 'win';
    game.screen = 'over';
    return 'forged';
  }
  ensurePlayable(game);
  return 'forged';
}

function loseFlame(game, message) {
  game.flames -= 1;
  game.combo = 0;
  clearTray(game);
  game.feedback = `${message} The forge cools — ${game.flames} flame${game.flames === 1 ? '' : 's'} left.`;
  game.feedbackKind = 'bad';
  if (game.flames <= 0) {
    game.over = 'cold';
    game.screen = 'over';
  }
}

/** Start playing from the title screen. */
export function startGame(game) {
  game.screen = 'play';
  game.feedback = 'Forge a word that fits the order — click tiles or type.';
  game.feedbackKind = 'info';
}

/** A fresh game with the next seed, so Play Again is a new deal, not a rerun. */
export function restartGame(game) {
  const next = createGame(game.seed + 1);
  next.screen = 'play';
  return next;
}

/** The best word the rack can forge for the current order, or null. */
export function bestWordForOrder(game) {
  const order = currentOrder(game);
  if (!order) return null;
  const fitting = matchingWords(order, WORDS).filter((w) => buildableFromRack(w, game.rack));
  return fitting.length > 0 ? fitting[0] : null;
}

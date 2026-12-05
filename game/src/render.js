// The Letter Forge — the screen. One job: turn the game state into DOM
// and nothing else. It never changes the rules; every button and key
// goes through state.js and input.js, and this file only shows the result.
import { FLAMES } from './config.js';
import { currentOrder } from './state.js';

const $ = (id) => document.getElementById(id);

function show(id, visible) {
  $(id).classList.toggle('hidden', !visible);
}

/** Redraw the whole screen from `game`. Safe to call after every move. */
export function render(game) {
  show('screen-title', game.screen === 'title');
  show('screen-play', game.screen === 'play');
  show('screen-over', game.screen === 'over');

  // Header: coins, combo, flames, order count.
  $('score').textContent = String(game.score);
  const comboEl = $('combo');
  comboEl.textContent = game.combo > 1 ? `Combo ×${game.combo}` : 'Combo ×1';
  comboEl.classList.toggle('zero', game.combo <= 1);
  const flamesEl = $('flames');
  flamesEl.textContent = '';
  for (let i = 0; i < FLAMES; i += 1) {
    const flame = document.createElement('span');
    flame.className = 'flame' + (i < game.flames ? '' : ' out');
    flamesEl.appendChild(flame);
  }
  $('orderNum').textContent = `${Math.min(game.orderIndex + 1, game.orders.length)}/${game.orders.length}`;

  if (game.screen === 'play') renderPlay(game);
  if (game.screen === 'over') renderOver(game);
}

function renderPlay(game) {
  const order = currentOrder(game);
  if (order) {
    $('orderLabel').textContent = `CUSTOMER ORDER ${game.orderIndex + 1} / ${game.orders.length}`;
    $('orderPattern').textContent = order.text;
  }
  // The word tray: filled slots are the letters built so far; the rest
  // are empty outlines. Click a filled slot to send its letter back.
  const tray = $('tray');
  tray.textContent = '';
  for (let i = 0; i < 7; i += 1) {
    const slot = document.createElement('div');
    slot.className = 'slot' + (i < game.tray.length ? ' filled' : '');
    slot.textContent = i < game.tray.length ? game.tray[i] : '';
    slot.dataset.index = String(i);
    tray.appendChild(slot);
  }
  const feedback = $('feedback');
  feedback.textContent = game.feedback;
  feedback.className = `feedback ${game.feedbackKind || 'info'}`;
  // The rack: one tile per letter, in rack order.
  const rack = $('rack');
  rack.textContent = '';
  rack.classList.toggle('melt', game.meltMode);
  game.rack.forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.type = 'button';
    tile.dataset.index = String(index);
    tile.textContent = letter;
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = letter === 'Q' || letter === 'Z' ? '10' : letter === 'J' || letter === 'X' ? '8' : '1';
    tile.appendChild(pts);
    rack.appendChild(tile);
  });
  $('forgeBtn').disabled = game.tray.length === 0;
  $('meltBtn').classList.toggle('active', game.meltMode);
  $('meltBtn').textContent = game.meltMode ? 'Melt: click a tile' : 'Melt a tile (−5)';
  const chips = $('forgedChips');
  chips.textContent = '';
  if (game.forged.length === 0) {
    const none = document.createElement('span');
    none.style.color = 'var(--dim)';
    none.textContent = 'Nothing forged yet — the anvil is waiting.';
    chips.appendChild(none);
  }
  for (const entry of game.forged) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    const word = document.createElement('b');
    word.textContent = entry.word.toUpperCase();
    const points = document.createElement('span');
    points.textContent = ` +${entry.points}`;
    chip.appendChild(word);
    chip.appendChild(points);
    chips.appendChild(chip);
  }
}

function renderOver(game) {
  const won = game.over === 'win';
  $('overTitle').textContent = won ? 'Master Wordsmith!' : 'The forge went cold…';
  $('overText').textContent = won
    ? `All ${game.orders.length} orders forged. The customers leave happy, and the fire burns bright.`
    : `The fire went out with ${game.orders.length - game.orderIndex} order${game.orders.length - game.orderIndex === 1 ? '' : 's'} still waiting. Warm the forge and try again.`;
  $('finalScore').textContent = String(game.score);
  const chips = $('overChips');
  chips.textContent = '';
  if (game.forged.length === 0) {
    const none = document.createElement('span');
    none.style.color = 'var(--dim)';
    none.textContent = 'No words forged this time.';
    chips.appendChild(none);
  }
  for (const entry of game.forged) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    const word = document.createElement('b');
    word.textContent = entry.word.toUpperCase();
    const points = document.createElement('span');
    points.textContent = ` +${entry.points} · ${entry.order}`;
    chip.appendChild(word);
    chip.appendChild(points);
    chips.appendChild(chip);
  }
}

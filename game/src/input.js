// The Letter Forge — the controls. One job: turn clicks and keys into
// calls on state.js, then ask render.js to show the result. It holds no
// rules of its own: a move is legal only if state.js says so.
import {
  addTile, clearTray, meltTile, redrawTiles, restartGame, returnTile,
  startGame, submitWord, typeLetter,
} from './state.js';
import { render } from './render.js';

const $ = (id) => document.getElementById(id);

/**
 * Wire every button and key for one game object. Returns a function that
 * swaps in a fresh game (used by Play Again) without rewiring the page.
 */
export function wireInput(getGame, setGame) {
  $('startBtn').addEventListener('click', () => {
    const game = getGame();
    startGame(game);
    render(game);
  });
  $('againBtn').addEventListener('click', () => {
    const next = restartGame(getGame());
    setGame(next);
    render(next);
  });
  $('forgeBtn').addEventListener('click', () => {
    const game = getGame();
    submitWord(game);
    render(game);
  });
  $('clearBtn').addEventListener('click', () => {
    const game = getGame();
    clearTray(game);
    render(game);
  });
  $('meltBtn').addEventListener('click', () => {
    const game = getGame();
    if (game.screen !== 'play' || game.over) return;
    game.meltMode = !game.meltMode;
    game.feedback = game.meltMode
      ? 'Melt mode: click a rack tile to melt it for a fresh one (−5 coins).'
      : '';
    game.feedbackKind = 'info';
    render(game);
  });
  $('redrawBtn').addEventListener('click', () => {
    const game = getGame();
    redrawTiles(game);
    render(game);
  });
  $('helpBtn').addEventListener('click', () => {
    const game = getGame();
    if (game.screen !== 'play') return;
    game.screen = 'title';
    game.feedback = '';
    render(game);
    // The title screen's Start button resumes the same game.
    $('startBtn').textContent = 'Back to the forge';
  });
  // The rack: click a tile to build with it, or to melt it in melt mode.
  $('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    const game = getGame();
    const index = Number(tile.dataset.index);
    if (game.meltMode) meltTile(game, index);
    else addTile(game, index);
    render(game);
  });
  // The tray: click a letter to send it back to the rack.
  $('tray').addEventListener('click', (event) => {
    const slot = event.target.closest('.slot.filled');
    if (!slot) return;
    const game = getGame();
    returnTile(game, Number(slot.dataset.index));
    render(game);
  });
  // Keyboard: letters build, Enter forges, Backspace takes a letter back,
  // Escape clears the tray, M toggles melt mode.
  document.addEventListener('keydown', (event) => {
    const game = getGame();
    if (game.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      startGame(game);
      render(game);
      return;
    }
    if (game.screen === 'over' && event.key === 'Enter') {
      const next = restartGame(game);
      setGame(next);
      render(next);
      return;
    }
    if (game.screen !== 'play' || game.over) return;
    if (/^[a-zA-Z]$/.test(event.key) && event.key.length === 1) {
      if (typeLetter(game, event.key)) render(game);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      submitWord(game);
      render(game);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      if (game.tray.length > 0) {
        returnTile(game, game.tray.length - 1);
        render(game);
      }
    } else if (event.key === 'Escape') {
      clearTray(game);
      render(game);
    }
  });
}

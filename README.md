# The Letter Forge

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/caothiquynh26-source/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/caothiquynh26-source/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

make.fun bounty: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

A small, complete word game you play in a desktop browser with no
install and no network. You are a wordsmith at a forge. Customers
come with orders for words — “5 letters · ends with ER”, “6 letters ·
contains TH” — and you forge them from your rack of letter tiles.

## The twist

Every letter is fuel. Tiles you spend are gone, and a wrong word cools
the forge: lose all 3 flames and the fire goes out. Forge all 8 orders
to become a Master Wordsmith. The forge quietly makes sure your rack
can always answer the next order — a lucky draw is the forge looking
after you. Melt a tile or buy fresh tiles when the rack fights you.
Streaks build a combo multiplier (up to ×3).

## How to play

1. Read the **customer's order**: a pattern your word must fit.
2. **Click tiles** or **type letters** to build the word in the tray,
   then press **FORGE** (or <kbd>Enter</kbd>).
3. A word that is real *and* fits the order earns coins, raises your
   combo and draws fresh tiles. A wrong word costs a flame.
4. Click a tray letter to send it back. <kbd>Backspace</kbd> takes the
   last letter back, <kbd>Esc</kbd> clears the tray, the **Melt a tile**
   button melts a tile for a fresh one (−5 coins), **New tiles** redraws
   three (−10 coins).

The forge's dictionary holds 5,645 real English words, 3 to 7 letters.
Every order is checked against it, so an order always has an answer.

## How to run

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No build step, no network requests, no external files.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080/
```

## Files

- `game/index.html` — the page shell (title, play and end screens)
- `game/style.css` — the forge's look (CSS only, no images or fonts)
- `game/src/config.js` — every number the rules use
- `game/src/random.js` — the seeded RNG (mulberry32); no `Math.random`,
  no `Date.now`, so a fresh load with the same seed deals the same game
- `game/src/words.js` — the 5,645-word dictionary
- `game/src/patterns.js` — the customers' orders and how a word fits one
- `game/src/state.js` — the rules: rack, tray, forge, melt, redraw, score
- `game/src/render.js` — the screen (DOM only, no rules)
- `game/src/input.js` — keyboard and mouse controls
- `game/src/shots.js` — the four screenshot scenes (`?shot=`)
- `game/src/main.js` — the boot
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored
  make.fun library (`vendor/makefun-game.ts`, unchanged from the kit)
- `screenshots/` — 4 real renders of the game in a browser
- `shots.json` — the four shots and their queries

## Screenshots

1. `1-start.jpg` — the title screen with the rules and controls
2. `2-play.jpg` — a round in progress, a word built in the tray
3. `3-forge.jpg` — a word just forged, combo rising
4. `4-end.jpg` — the end of a game, Master Wordsmith

## License

MIT — see `LICENSE`.

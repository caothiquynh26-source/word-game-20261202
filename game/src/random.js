// The Letter Forge — seeded randomness. One job: every random choice in the
// game flows through one mulberry32 stream, so a fresh load with the same
// seed deals the same rack and the same orders, every time. No Math.random
// and no Date.now anywhere in the game: the initial state is reproducible,
// which is what makes the screenshots honest and the playtests repeatable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A small RNG object: next() in [0,1), int(n) in [0,n), pick(array). */
export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    int(n) {
      return Math.floor(next() * n);
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
  };
}

/** Fisher-Yates shuffle that draws only from the seeded RNG. */
export function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = rng.int(i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

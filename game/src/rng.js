// A small seeded random generator (xorshift32 with a splitmix-style seed
// mixer), so the screenshot scenes are repeatable from a seed in the URL.

export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  // Mix the seed once so small seeds still spread across the state space.
  state ^= state >>> 16;
  state = Math.imul(state, 0x45d9f3b);
  state ^= state >>> 16;
  state = Math.imul(state, 0x45d9f3b);
  state ^= state >>> 16;
  if (state === 0) state = 0x1234567;
  return function random() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

/** Pick one item of an array with the seeded generator. */
export function pick(random, items) {
  return items[Math.floor(random() * items.length)];
}

/** A number in [min, max) from the seeded generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

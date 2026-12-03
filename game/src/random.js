// A small seeded random source (mulberry32), so one seed always deals the same
// words in the same order: screenshots and replays agree, and a game can be
// shared by its seed. The seed comes from ?seed=N, or from the clock.
export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    /** A float in [0, 1). */
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    /** A whole number in [0, count). */
    below(count) {
      return Math.floor(this.next() * count);
    },
  };
}

/** A copy of `items` shuffled in place order by `random`, the original untouched. */
export function shuffled(random, items) {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = random.below(index + 1);
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

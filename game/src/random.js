// Seeded randomness: one mulberry32 stream drives bite timing, species rolls,
// weights and weather, so ?seed=N replays the same day and every screenshot
// scene is deterministic. Visual-only shimmer uses its own throwaway stream.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const range = (rng, lo, hi) => lo + rng() * (hi - lo);
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

// Weighted species roll: common fish dominate near the pier, rare and
// legendary fish need a long cast, good bait and a little luck.
export function rollSpecies(rng, species, castZone, rareMul) {
  let total = 0;
  const weights = species.map((s, i) => {
    const rarityBase = [26, 22, 18, 13, 11, 7, 6, 6, 3.4, 2.2, 1.7, 0.45][i] || 1;
    const zoneFit = 1 - Math.min(0.85, Math.abs(s.zone - castZone) * 1.15);
    const rareBoost = i >= 5 ? rareMul : 1;
    const w = rarityBase * zoneFit * rareBoost;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < species.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return species[i];
  }
  return species[0];
}

// Weight skews small; the top of the range is the trophy everyone screenshots.
export function rollWeight(rng, species) {
  const t = Math.pow(rng(), 1.55);
  return species.minKg + t * (species.maxKg - species.minKg);
}

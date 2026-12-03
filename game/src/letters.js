// Letters module: letter values, weighted random letter generation, and seeded RNG (mulberry32).

export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10
};

// Weighted distribution for tile drops to ensure enough vowels/common letters
const LETTER_POOL = [
  ...Array(12).fill('A'),
  ...Array(9).fill('B'),
  ...Array(3).fill('C'),
  ...Array(4).fill('D'),
  ...Array(12).fill('E'),
  ...Array(2).fill('F'),
  ...Array(3).fill('G'),
  ...Array(4).fill('H'),
  ...Array(9).fill('I'),
  ...Array(1).fill('J'),
  ...Array(1).fill('K'),
  ...Array(4).fill('L'),
  ...Array(3).fill('M'),
  ...Array(6).fill('N'),
  ...Array(8).fill('O'),
  ...Array(2).fill('P'),
  ...Array(1).fill('Q'),
  ...Array(6).fill('R'),
  ...Array(6).fill('S'),
  ...Array(9).fill('T'),
  ...Array(4).fill('U'),
  ...Array(2).fill('V'),
  ...Array(2).fill('W'),
  ...Array(1).fill('X'),
  ...Array(3).fill('Y'),
  ...Array(1).fill('Z')
];

/**
 * Creates a mulberry32 seeded pseudo-random number generator function.
 * @param {number} seed 
 * @returns {function(): number} function returning float in [0, 1)
 */
export function makeRng(seed = 12345) {
  let s = Math.floor(seed);
  return function() {
    s |= 0; 
    s = s + 0x6d2b79f5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/**
 * Returns a random letter using the provided rng or Math.random, weighted by frequency.
 * @param {function(): number} [rng=Math.random]
 * @returns {string} uppercase letter
 */
export function randomLetter(rng = Math.random) {
  const index = Math.floor(rng() * LETTER_POOL.length);
  return LETTER_POOL[index];
}

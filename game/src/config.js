// The Vowel Thief: the numbers that tune one game. Everything the rules promise
// lives here, so a balance change is one edit, not a hunt through the logic.
export const WORDS_PER_GAME = 10;
export const HEARTS = 3;
export const START_COINS = 40;
export const STRIKES_PER_WORD = 3;
export const REVEAL_COST = 3;
export const COMPLETE_REFUND_BONUS = 2;
export const BEST_KEY = 'vowel-thief-best';

// Points for finishing a word: a flat award, a reward for long words, and a
// bonus for the streak of words finished in a row before this one.
export function wordPoints(wordLength, streakBefore) {
  return 50 + 10 * wordLength + 20 * streakBefore;
}

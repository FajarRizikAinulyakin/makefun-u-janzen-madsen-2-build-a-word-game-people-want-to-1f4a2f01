// The Vowel Thief's rules, with no screen in sight: a state, and the moves a
// player can make on it. The renderer only reads this state; main.js only calls
// these moves. That split is what lets the same logic run a real game, a
// scripted screenshot scene and a Node playtest without a browser.
import {
  COMPLETE_REFUND_BONUS,
  HEARTS,
  REVEAL_COST,
  START_COINS,
  STRIKES_PER_WORD,
  WORDS_PER_GAME,
  wordPoints,
} from './config.js';
import { GAME_MIX, WORDS } from './words.js';
import { shuffled } from './random.js';

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_OVER = 'over';

const isVowel = (letter) => VOWELS.includes(letter);

/** The word as the player sees it: consonants in place, null where a vowel was stolen. */
export function skeletonOf(word) {
  return [...word].map((letter) => (isVowel(letter) ? null : letter));
}

/** The stolen vowels, in the order their blanks appear. */
export function vowelsOf(word) {
  return [...word].filter(isVowel);
}

/** One game's ten words: easy first, hard last, shuffled inside each tier. */
export function dealWords(random) {
  const picked = [];
  for (const tier of ['easy', 'medium', 'hard']) {
    picked.push(...shuffled(random, WORDS[tier]).slice(0, GAME_MIX[tier]));
  }
  return picked.slice(0, WORDS_PER_GAME).map(({ word, clue }) => ({
    word,
    clue,
    skeleton: skeletonOf(word),
    vowels: vowelsOf(word),
  }));
}

export function createSession(words) {
  return {
    words,
    index: 0,
    // What the player has typed into each vowel blank, null when empty.
    slots: [],
    // Which blanks are locked in green: checked right, or bought with Reveal.
    locked: [],
    // The blank the next typed vowel goes into, or null for the first empty one.
    selected: null,
    strikes: 0,
    hearts: HEARTS,
    coins: START_COINS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    restored: 0,
    checks: 0,
    checkedVowels: 0,
    rightVowels: 0,
    phase: PHASE_TITLE,
    won: false,
    // Set while a failed word's answer is on screen, before the next word.
    wordOver: false,
    overReason: '',
    // The last move's news, for the message line: { kind, text }.
    message: { kind: 'info', text: '' },
    // The last check's per-blank verdict, cleared by the next move.
    lastCheck: null,
    // Points the last finished word earned, for the score pop.
    lastPoints: 0,
  };
}

function currentWord(session) {
  return session.words[session.index];
}

function freshWord(session) {
  const word = currentWord(session);
  session.slots = word.vowels.map(() => null);
  session.locked = word.vowels.map(() => false);
  session.selected = null;
  session.strikes = 0;
  session.wordOver = false;
  session.overReason = '';
  session.lastCheck = null;
  session.lastPoints = 0;
}

export function startGame(session) {
  session.index = 0;
  session.hearts = HEARTS;
  session.coins = START_COINS;
  session.score = 0;
  session.streak = 0;
  session.bestStreak = 0;
  session.restored = 0;
  session.checks = 0;
  session.checkedVowels = 0;
  session.rightVowels = 0;
  session.phase = PHASE_PLAY;
  session.won = false;
  session.message = { kind: 'info', text: 'Type the stolen vowels — A, E, I, O, U.' };
  freshWord(session);
  return session;
}

function firstOpenBlank(session) {
  for (let index = 0; index < session.slots.length; index += 1) {
    if (!session.locked[index] && session.slots[index] === null) return index;
  }
  return -1;
}

function allLocked(session) {
  return session.locked.every(Boolean);
}

/** Type a vowel into a blank. Costs one coin; a locked or full word takes none. */
export function placeVowel(session, vowel) {
  if (session.phase !== PHASE_PLAY || session.wordOver) return { type: 'idle' };
  if (!isVowel(vowel)) return { type: 'idle' };
  let target = session.selected;
  if (target === null || session.locked[target] || session.slots[target] !== null) target = firstOpenBlank(session);
  if (target === -1) return { type: 'full' };
  if (session.coins < 1) {
    session.message = { kind: 'bad', text: 'Out of coins! Give up the word or earn coins by finishing one.' };
    return { type: 'broke' };
  }
  session.coins -= 1;
  session.slots[target] = vowel;
  session.lastCheck = null;
  session.selected = null;
  return { type: 'placed', slot: target };
}

/** Clear the last vowel typed (or the selected blank), refunding its coin. */
export function eraseVowel(session) {
  if (session.phase !== PHASE_PLAY || session.wordOver) return { type: 'idle' };
  let target = session.selected;
  if (target === null || session.locked[target] || session.slots[target] === null) {
    target = -1;
    for (let index = session.slots.length - 1; index >= 0; index -= 1) {
      if (!session.locked[index] && session.slots[index] !== null) {
        target = index;
        break;
      }
    }
  }
  if (target === -1) return { type: 'empty' };
  session.slots[target] = null;
  session.coins += 1;
  session.lastCheck = null;
  session.selected = null;
  return { type: 'erased', slot: target };
}

/** Point at one blank, so the next typed vowel lands there. */
export function selectBlank(session, index) {
  if (session.phase !== PHASE_PLAY || session.wordOver) return;
  if (index < 0 || index >= session.slots.length || session.locked[index]) return;
  session.selected = index;
}

/** Buy one vowel: the leftmost open blank fills with its true vowel and locks. */
export function revealVowel(session) {
  if (session.phase !== PHASE_PLAY || session.wordOver) return { type: 'idle' };
  const target = firstOpenBlank(session);
  if (target === -1) return { type: 'full' };
  if (session.coins < REVEAL_COST) {
    session.message = { kind: 'bad', text: `Reveal costs ${REVEAL_COST} coins — you have ${session.coins}.` };
    return { type: 'broke' };
  }
  session.coins -= REVEAL_COST;
  const word = currentWord(session);
  session.slots[target] = word.vowels[target];
  session.locked[target] = true;
  session.lastCheck = null;
  if (allLocked(session)) return finishWord(session);
  session.message = { kind: 'info', text: `The thief gives back “${word.vowels[target]}” for ${REVEAL_COST} coins.` };
  return { type: 'revealed', slot: target };
}

function finishWord(session) {
  const word = currentWord(session);
  const points = wordPoints(word.word.length, session.streak);
  session.score += points;
  session.lastPoints = points;
  session.streak += 1;
  session.bestStreak = Math.max(session.bestStreak, session.streak);
  session.restored += 1;
  // The purse pays the word back: its true vowels, plus a bonus for a clean job.
  session.coins += word.vowels.length + COMPLETE_REFUND_BONUS;
  session.message = {
    kind: 'good',
    text: `“${word.word}” restored! +${points} points, +${word.vowels.length + COMPLETE_REFUND_BONUS} coins back.`,
  };
  session.lastCheck = { type: 'complete', correct: word.vowels.length, wrong: [] };
  session.wordOver = true;
  session.overReason = 'done';
  return { type: 'complete', points };
}

function failWord(session, reason) {
  const word = currentWord(session);
  session.hearts -= 1;
  session.streak = 0;
  session.wordOver = true;
  session.overReason = reason;
  session.lastCheck = { type: 'failed', correct: 0, wrong: [] };
  session.message = {
    kind: 'bad',
    text: reason === 'strikes'
      ? `Three wrong guesses — the word was “${word.word}”.`
      : `You gave up — the word was “${word.word}”.`,
  };
  return { type: 'failed', reason };
}

/** Check the filled blanks: right ones lock green, wrong ones clear and cost a strike. */
export function checkWord(session) {
  if (session.phase !== PHASE_PLAY || session.wordOver) return { type: 'idle' };
  const word = currentWord(session);
  if (session.slots.some((slot, index) => !session.locked[index] && slot === null)) {
    session.message = { kind: 'info', text: 'Fill every blank first — Backspace erases a vowel.' };
    return { type: 'incomplete' };
  }
  session.checks += 1;
  const wrong = [];
  let correct = 0;
  word.vowels.forEach((vowel, index) => {
    if (session.locked[index]) return;
    session.checkedVowels += 1;
    if (session.slots[index] === vowel) {
      session.locked[index] = true;
      session.rightVowels += 1;
      correct += 1;
    } else {
      // Keep the wrong vowel for the red flash, then clear the blank.
      wrong.push({ index, vowel: session.slots[index] });
      session.slots[index] = null;
    }
  });
  if (wrong.length === 0) return finishWord(session);
  session.strikes += 1;
  session.lastCheck = { type: 'partial', correct, wrong };
  if (session.strikes >= STRIKES_PER_WORD) return failWord(session, 'strikes');
  session.message = {
    kind: 'bad',
    text: correct === 0
      ? `No vowel right — ${STRIKES_PER_WORD - session.strikes} ${STRIKES_PER_WORD - session.strikes === 1 ? 'strike' : 'strikes'} left on this word.`
      : `${correct} ${correct === 1 ? 'vowel' : 'vowels'} right, ${wrong.length} wrong — ${STRIKES_PER_WORD - session.strikes} ${STRIKES_PER_WORD - session.strikes === 1 ? 'strike' : 'strikes'} left.`,
  };
  return { type: 'partial', correct, wrong };
}

/** Give up on this word: lose a heart and see the answer. */
export function giveUpWord(session) {
  if (session.phase !== PHASE_PLAY || session.wordOver) return { type: 'idle' };
  return failWord(session, 'gave-up');
}

/** Move on after a word ends: the next word, or the end of the game. */
export function advance(session) {
  if (session.phase !== PHASE_PLAY || !session.wordOver) return { type: 'idle' };
  if (session.hearts <= 0) {
    session.phase = PHASE_OVER;
    session.won = false;
    session.message = { kind: 'bad', text: 'Out of hearts — the Vowel Thief got away.' };
    return { type: 'over', won: false };
  }
  session.index += 1;
  if (session.index >= session.words.length) {
    session.phase = PHASE_OVER;
    session.won = true;
    session.message = { kind: 'good', text: 'Every word restored — you caught the Vowel Thief!' };
    return { type: 'over', won: true };
  }
  freshWord(session);
  session.message = { kind: 'info', text: `Word ${session.index + 1} of ${session.words.length} — ${currentWord(session).clue}` };
  return { type: 'next' };
}

/** The share of checked vowels that were right, as a whole percent, or null before any check. */
export function accuracy(session) {
  if (session.checkedVowels === 0) return null;
  return Math.round((100 * session.rightVowels) / session.checkedVowels);
}

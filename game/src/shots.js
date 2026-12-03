// The screenshot scenes behind ?shot=start|play|tight|end. Each one plays the
// real rules forward from a fresh game, steered by scripted moves — type the
// true vowels, or the wrong ones on purpose — so every frame is what a short
// game really looks like, and the same seed always gives the same frame.
import {
  advance,
  checkWord,
  placeVowel,
  revealVowel,
  startGame,
} from './game.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** A wrong vowel for a blank whose true vowel is `right`. */
function wrongVowelFor(right) {
  return right === 'A' ? 'E' : 'A';
}

/** Type the true vowels into every open blank, in order, then check. */
function solveWord(session) {
  const word = session.words[session.index];
  word.vowels.forEach((vowel, index) => {
    if (!session.locked[index]) placeVowel(session, vowel);
  });
  return checkWord(session);
}

/** Fill every open blank with a wrong vowel and check: a strike, some coins gone. */
function wrongCheck(session) {
  const word = session.words[session.index];
  word.vowels.forEach((vowel, index) => {
    if (!session.locked[index]) placeVowel(session, wrongVowelFor(vowel));
  });
  return checkWord(session);
}

/** Three wrong checks: the word fails and a heart is lost. */
function failWord(session) {
  wrongCheck(session);
  wrongCheck(session);
  const result = wrongCheck(session);
  if (result.type !== 'failed') throw new Error('scripted fail did not fail');
  return advance(session);
}

/** Buy every vowel with Reveal until the word completes. */
function revealAll(session) {
  for (;;) {
    const result = revealVowel(session);
    if (result.type === 'complete') return result;
    if (result.type !== 'revealed') throw new Error(`scripted reveal stopped: ${result.type}`);
  }
}

/** Finish the current word (it is already complete) and step to the next. */
function nextWord(session) {
  const result = advance(session);
  if (result.type !== 'next') throw new Error(`scripted advance stopped: ${result.type}`);
  return result;
}

/**
 * Set `session` to the named scene (start, play, tight or end; any other name
 * is start) and return the screen to draw and what to announce.
 */
export function stageShot(name, session) {
  startGame(session);
  if (name !== 'play' && name !== 'tight' && name !== 'end') {
    session.phase = 'title';
    return { screen: SCREEN_TITLE, announce: 'The Vowel Thief. Press Space or click to start.' };
  }

  if (name === 'play') {
    // Word 1: a clean restore. Word 2: one wrong guess, then the fix.
    // Word 3: two vowels placed, the rest still stolen — a game in progress.
    solveWord(session);
    nextWord(session);
    wrongCheck(session);
    solveWord(session);
    nextWord(session);
    const word = session.words[session.index];
    placeVowel(session, word.vowels[0]);
    placeVowel(session, word.vowels[1]);
    session.message = { kind: 'info', text: 'Two vowels back — sound out the rest before you spend a coin.' };
    return { screen: SCREEN_PLAY, announce: 'Playing.' };
  }

  if (name === 'tight') {
    // A careless run to word 8: wrong guesses, two lost words, one heart left,
    // and a purse nearly empty — the game's tension, played for real.
    wrongCheck(session);
    solveWord(session);
    nextWord(session);
    failWord(session);
    wrongCheck(session);
    solveWord(session);
    nextWord(session);
    failWord(session);
    wrongCheck(session);
    revealAll(session);
    nextWord(session);
    wrongCheck(session);
    wrongCheck(session);
    revealAll(session);
    nextWord(session);
    wrongCheck(session);
    wrongCheck(session);
    revealAll(session);
    nextWord(session);
    const word = session.words[session.index];
    placeVowel(session, word.vowels[0]);
    placeVowel(session, word.vowels[1]);
    session.message = {
      kind: 'bad',
      text: `One heart left and only ${session.coins} coins — every vowel counts now.`,
    };
    return { screen: SCREEN_PLAY, announce: 'Playing.' };
  }

  // end: a perfect run — every word restored, the thief caught.
  for (let round = 0; round < session.words.length; round += 1) {
    solveWord(session);
    const result = advance(session);
    if (round < session.words.length - 1 && result.type !== 'next') {
      throw new Error(`scripted end stopped early: ${result.type}`);
    }
  }
  return { screen: SCREEN_OVER, announce: 'You caught the Vowel Thief!' };
}

// Boot and the one screen machine: title, play, paused and over. Input arrives
// as verbs from input.js; this file decides what each verb does on the screen
// the game is on, and asks the renderer to repaint after every move.
//
// ?seed=N fixes the dealt words. ?shot=start|play|tight|end (with &seed=N)
// stages that scene instead of running the game, paints it and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import {
  PHASE_OVER,
  PHASE_PLAY,
  advance,
  checkWord,
  createSession,
  dealWords,
  eraseVowel,
  giveUpWord,
  placeVowel,
  revealVowel,
  selectBlank,
  startGame,
} from './game.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import {
  ACTION_ADVANCE,
  ACTION_CHECK,
  ACTION_ERASE,
  ACTION_GIVE_UP,
  ACTION_PAUSE,
  ACTION_REVEAL,
  ACTION_START,
  ACTION_VOWEL,
  createInput,
} from './input.js';
import { stageShot } from './shots.js';

/** How long a finished word stays on screen before the next one arrives. */
const ADVANCE_AFTER_DONE_MS = 2600;
const ADVANCE_AFTER_FAIL_MS = 3400;
/** How long a wrong vowel stays red before the blank clears visually. */
const FLASH_MS = 800;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const session = createSession(dealWords(createRandom(seed)));
const status = document.getElementById('status');
const renderer = createRenderer((index) => {
  if (screen !== SCREEN_PLAY || paused) return;
  selectBlank(session, index);
  draw();
});

let screen = SCREEN_TITLE;
let paused = false;
let best = readBest();
let advanceTimer = null;
let flashTimer = null;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

function draw() {
  if (screen === SCREEN_TITLE) renderer.drawTitle(best);
  else if (screen === SCREEN_PLAY) renderer.drawPlay(session);
  else if (screen === SCREEN_PAUSED) renderer.drawPaused(session);
  else renderer.drawOver(session, best);
}

function clearTimers() {
  if (advanceTimer !== null) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }
  if (flashTimer !== null) {
    clearTimeout(flashTimer);
    flashTimer = null;
  }
}

function afterWordEnds() {
  clearTimers();
  const wait = session.overReason === 'done' ? ADVANCE_AFTER_DONE_MS : ADVANCE_AFTER_FAIL_MS;
  advanceTimer = setTimeout(() => {
    advanceTimer = null;
    moveOn();
  }, wait);
}

function moveOn() {
  clearTimers();
  const result = advance(session);
  if (result.type === 'over') {
    if (session.score > best) {
      best = session.score;
      saveBest(best);
    }
    screen = SCREEN_OVER;
    announce(session.won
      ? `You caught the Vowel Thief! Score ${session.score}.`
      : `Game over. Score ${session.score}. Best ${best}.`);
  } else {
    announce(`Word ${session.index + 1} of ${session.words.length}. ${session.words[session.index].clue}`);
  }
  draw();
}

function startFresh() {
  clearTimers();
  startGame(session);
  paused = false;
  screen = SCREEN_PLAY;
  announce(`Playing. ${session.hearts} hearts, ${session.coins} vowel coins.`);
  draw();
}

function act(action, value) {
  if (shot) return;
  if (action === ACTION_PAUSE) {
    if (screen === SCREEN_PLAY && session.phase === PHASE_PLAY) {
      paused = true;
      screen = SCREEN_PAUSED;
      announce('Paused.');
      draw();
    } else if (screen === SCREEN_PAUSED) {
      paused = false;
      screen = SCREEN_PLAY;
      announce('Playing.');
      draw();
    }
    return;
  }
  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
    if (action === ACTION_START) startFresh();
    return;
  }
  if (screen !== SCREEN_PLAY || paused || session.phase !== PHASE_PLAY) return;

  if (session.wordOver) {
    if (action === ACTION_START || action === ACTION_CHECK || action === ACTION_ADVANCE) moveOn();
    return;
  }

  if (action === ACTION_VOWEL) {
    const result = placeVowel(session, value);
    if (result.type === 'placed') announce(`Placed ${value}. ${session.coins} coins left.`);
    else if (result.type === 'broke') announce(session.message.text);
  } else if (action === ACTION_ERASE) {
    eraseVowel(session);
  } else if (action === ACTION_CHECK) {
    const result = checkWord(session);
    if (result.type === 'complete') {
      announce(session.message.text);
      draw();
      afterWordEnds();
      return;
    }
    if (result.type === 'partial') {
      announce(session.message.text);
      flashTimer = setTimeout(() => {
        flashTimer = null;
        session.lastCheck = null;
        if (screen === SCREEN_PLAY) draw();
      }, FLASH_MS);
    } else {
      announce(session.message.text);
    }
  } else if (action === ACTION_REVEAL) {
    const result = revealVowel(session);
    if (result.type === 'complete') {
      announce(session.message.text);
      draw();
      afterWordEnds();
      return;
    }
    announce(session.message.text);
  } else if (action === ACTION_GIVE_UP) {
    const result = giveUpWord(session);
    if (result.type === 'failed') {
      announce(session.message.text);
      draw();
      afterWordEnds();
      return;
    }
  }
  draw();
}

function runShot(name) {
  const scene = stageShot(name, session);
  screen = scene.screen;
  if (scene.screen === SCREEN_OVER) {
    if (session.score > best) best = session.score;
    renderer.drawOver(session, best);
  } else if (scene.screen === SCREEN_PLAY) {
    renderer.drawPlay(session);
  } else {
    renderer.drawTitle(best);
  }
  announce(scene.announce);
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(act);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY && session.phase === PHASE_PLAY) {
      paused = true;
      screen = SCREEN_PAUSED;
      announce('Paused.');
      draw();
    }
  });
  announce('The Vowel Thief. Press Space or click to start.');
  draw();
}

if (shot) runShot(shot);
else runGame();

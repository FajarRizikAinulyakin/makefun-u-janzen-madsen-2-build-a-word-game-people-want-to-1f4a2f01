// Drawing only, in the DOM: the session's state in, pixels out. It builds the
// word's tiles and the vowel buttons once, then repaints them from the state.
import { VOWELS } from './game.js';
import { HEARTS, REVEAL_COST, STRIKES_PER_WORD, WORDS_PER_GAME } from './config.js';
import { accuracy } from './game.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

function $(id) {
  return document.getElementById(id);
}

export function createRenderer(onBlankClick) {
  const vowelsBox = $('vowels');
  for (const vowel of VOWELS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'vowel-button';
    button.textContent = vowel;
    button.dataset.vowel = vowel;
    button.setAttribute('aria-label', `Vowel ${vowel}`);
    vowelsBox.appendChild(button);
  }

  function drawHud(session) {
    $('hud').hidden = session.phase === SCREEN_TITLE;
    $('hud-score').textContent = String(session.score);
    $('hud-word').textContent = `${Math.min(session.index + 1, WORDS_PER_GAME)} / ${WORDS_PER_GAME}`;
    $('hud-streak').textContent = String(session.streak);
    $('hud-coins').textContent = String(session.coins);
    const hearts = $('hud-hearts');
    hearts.textContent = '♥'.repeat(session.hearts) + '♡'.repeat(HEARTS - session.hearts);
    hearts.setAttribute('aria-label', `${session.hearts} hearts`);
  }

  function drawWord(session) {
    const word = session.words[session.index];
    const box = $('word');
    box.innerHTML = '';
    const wrongByIndex = new Map();
    if (session.lastCheck?.type === 'partial') {
      for (const entry of session.lastCheck.wrong) wrongByIndex.set(entry.index, entry.vowel);
    }
    let blankIndex = -1;
    // A failed word shows its answer: every vowel revealed in green.
    const revealed = session.wordOver && session.overReason !== 'done';
    for (const letter of word.skeleton) {
      const tile = document.createElement('span');
      tile.className = 'tile';
      if (letter !== null) {
        tile.textContent = letter;
      } else {
        blankIndex += 1;
        const index = blankIndex;
        tile.classList.add('blank');
        tile.dataset.blank = String(index);
        if (revealed) {
          tile.classList.add('locked');
          tile.textContent = word.vowels[index];
        } else if (session.locked[index]) {
          tile.classList.add('locked');
          tile.textContent = word.vowels[index];
        } else if (wrongByIndex.has(index)) {
          tile.classList.add('wrong');
          tile.textContent = wrongByIndex.get(index);
        } else if (session.slots[index] !== null) {
          tile.classList.add('filled');
          tile.textContent = session.slots[index];
        } else {
          tile.textContent = '·';
        }
        if (session.selected === index) tile.classList.add('selected');
        tile.addEventListener('click', () => onBlankClick(index));
      }
      box.appendChild(tile);
    }
    $('clue').textContent = word.clue;
    const strikes = $('strikes');
    strikes.textContent = session.strikes > 0 ? '✕'.repeat(session.strikes) + '·'.repeat(STRIKES_PER_WORD - session.strikes) : '';
    strikes.setAttribute('aria-label', `${session.strikes} strikes on this word`);
  }

  function drawMessage(session) {
    const message = $('message');
    message.textContent = session.message.text;
    message.className = `message ${session.message.kind}`;
  }

  function drawButtons(session) {
    const over = session.wordOver;
    for (const button of vowelsBox.querySelectorAll('.vowel-button')) {
      button.disabled = over || session.phase !== SCREEN_PLAY;
    }
    $('check-button').disabled = over || session.phase !== SCREEN_PLAY;
    $('reveal-button').disabled = over || session.phase !== SCREEN_PLAY || session.coins < REVEAL_COST;
    $('giveup-button').disabled = over || session.phase !== SCREEN_PLAY;
  }

  function drawPlay(session) {
    show(SCREEN_PLAY);
    drawHud(session);
    drawWord(session);
    drawMessage(session);
    drawButtons(session);
  }

  function drawOver(session, best) {
    $('over-title').textContent = session.won
      ? 'You caught the Vowel Thief!'
      : 'The Vowel Thief got away…';
    $('over-line').textContent = session.won
      ? 'Every word is readable again — the dictionary is safe.'
      : 'The words are still missing their vowels. The thief laughs from the stacks.';
    $('stat-score').textContent = String(session.score);
    $('stat-words').textContent = `${session.restored} / ${WORDS_PER_GAME}`;
    $('stat-streak').textContent = String(session.bestStreak);
    const precise = accuracy(session);
    $('stat-accuracy').textContent = precise === null ? '—' : `${precise}%`;
    $('stat-coins').textContent = String(session.coins);
    $('over-best').textContent = session.score >= best && session.score > 0
      ? `A new best score: ${session.score}!`
      : `Best score yet: ${best}`;
  }

  function show(screen) {
    $('screen-title').hidden = screen !== SCREEN_TITLE;
    $('screen-play').hidden = screen !== SCREEN_PLAY;
    $('screen-over').hidden = screen !== SCREEN_OVER;
    $('screen-paused').hidden = screen !== SCREEN_PAUSED;
  }

  return {
    drawTitle(best) {
      $('best-line').textContent = `Best score yet: ${best}`;
      drawHud({ phase: SCREEN_TITLE, score: 0, index: 0, streak: 0, coins: 0, hearts: HEARTS });
      show(SCREEN_TITLE);
    },
    drawPlay,
    drawOver(session, best) {
      drawHud(session);
      drawOver(session, best);
      show(SCREEN_OVER);
    },
    drawPaused(session) {
      drawPlay(session);
      show(SCREEN_PAUSED);
    },
    show,
  };
}

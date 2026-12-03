// Input only: keyboard and mouse, turned into the game's verbs. It knows
// nothing about the rules — main.js decides what each verb does.
export const ACTION_START = 'start';
export const ACTION_VOWEL = 'vowel';
export const ACTION_ERASE = 'erase';
export const ACTION_CHECK = 'check';
export const ACTION_REVEAL = 'reveal';
export const ACTION_GIVE_UP = 'give-up';
export const ACTION_PAUSE = 'pause';
export const ACTION_ADVANCE = 'advance';

const VOWEL_KEYS = new Set(['a', 'e', 'i', 'o', 'u']);

/** Wire the page's keys and buttons to `act(action, value)`. Returns a cleanup. */
export function createInput(act) {
  function onKey(event) {
    const key = event.key.toLowerCase();
    if (VOWEL_KEYS.has(key) && key.length === 1) {
      event.preventDefault();
      act(ACTION_VOWEL, key.toUpperCase());
    } else if (key === 'backspace') {
      event.preventDefault();
      act(ACTION_ERASE);
    } else if (key === 'enter') {
      event.preventDefault();
      act(ACTION_CHECK);
    } else if (key === 'h') {
      act(ACTION_REVEAL);
    } else if (key === 'p' || key === 'escape') {
      act(ACTION_PAUSE);
    } else if (key === ' ' || key === 'spacebar') {
      event.preventDefault();
      act(ACTION_START);
    }
  }

  function bind(id, action, value) {
    const element = document.getElementById(id);
    if (!element) return;
    element.addEventListener('click', () => act(action, value));
  }

  bind('start-button', ACTION_START);
  bind('again-button', ACTION_START);
  bind('resume-button', ACTION_PAUSE);
  bind('check-button', ACTION_CHECK);
  bind('reveal-button', ACTION_REVEAL);
  bind('giveup-button', ACTION_GIVE_UP);

  document.querySelectorAll('.vowel-button').forEach((button) => {
    button.addEventListener('click', () => act(ACTION_VOWEL, button.dataset.vowel));
  });

  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}

# The Vowel Thief

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/FajarRizikAinulyakin/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/FajarRizikAinulyakin/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for the make.fun bounty **u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01**:
a small, complete, original word game that runs in a desktop browser from
static files, with no install and no network.

## The game

Last night a thief slipped into the dictionary and stole **every vowel**.
The words are still there — `C_M P_T_R`, `L_PH_NT` — but without their
vowels nobody can read them. Restore **10 words** and the thief is caught.

## The wordplay at its heart

Every word is shown as its **consonant skeleton** with blanks where the
vowels were stolen, plus one short clue. The player rebuilds the word by
typing only the missing vowels — sounding the word out from its consonants
and its clue. That is the whole puzzle: no anagrams, no guessing a hidden
word from scratch, just the shape of a word with its vowels knocked out.

## The twist: the vowel purse

Every vowel you place costs **1 vowel coin**. A wrong vowel is gone for
good. Finish a word and the purse pays its vowels back, **plus 2 coins** —
so careful players grow rich and wild guessers go broke. Stuck?
**Reveal** buys one vowel for 3 coins, and **Give up** costs a heart.
The purse turns a spelling puzzle into a budgeting game: sounding a word
out before spending a coin is the skill that wins.

## Rules

- 10 words a game: 3 easy, 4 medium, 3 hard, shuffled inside each tier.
- 3 hearts. A word is lost after **3 wrong checks**, or by giving up;
  losing a word costs a heart and shows its answer.
- Finish all 10 words with a heart left and you win. Lose all 3 hearts
  and the thief gets away.
- Points for a finished word: 50 + 10 per letter + 20 per word in your
  current streak. Your best score is kept in the browser.

## Controls

- **A E I O U** — type a vowel into the next blank (click a blank to fill that one)
- **Backspace** — erase a vowel (its coin comes back)
- **Enter** — check the word (right vowels lock green, wrong ones flash red)
- **H** — reveal one vowel for 3 coins
- **P** or **Esc** — pause
- **Space** — start / play again / move on after a word ends
- Mouse works for everything: the vowel buttons, Check, Reveal, Give up.

## How to run

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Then open <http://localhost:8080>. No build step, no dependencies, no
network — every file the page loads sits under `game/`. `?seed=N` deals
the same words every time; `?shot=start|play|tight|end&seed=N` stages
one of the screenshot scenes.

## Files

- `game/index.html` — the page: title, play and end screens.
- `game/src/game.js` — the rules, with no screen in sight (state + moves).
- `game/src/words.js` — the 48 words and their clues, by tier.
- `game/src/random.js` — the seeded random source behind `?seed=N`.
- `game/src/render.js` — DOM rendering: tiles, HUD, feedback.
- `game/src/input.js` — keyboard and mouse, turned into game verbs.
- `game/src/shots.js` — the four screenshot scenes, played for real.
- `game/src/main.js` — boot and the screen machine.
- `game/src/config.js` — the numbers that tune one game.
- `game/src/style.css` — the old-dictionary look.
- `main.ts` — the hand-in: copies `game/` + `screenshots/` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the dossier house's library, unchanged from the kit.
- `screenshots/` — 1-start (the rules), 2-play (a game in progress),
  3-tight (one heart, coins nearly gone), 4-end (the thief caught).

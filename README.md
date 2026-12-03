# makefun-wordfall

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Europeowz/makefun-wordfall/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Europeowz/makefun-wordfall/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORDFALL — letters rain, words save you

An original browser word game for the make.fun bounty
"Build a Word Game People Want to Play".

## The twist

Letters rain down into a 7x8 grid, one tile at a time, faster and
faster. Click adjacent tiles (8-direction) to spell a real English
word of 3+ letters, then submit it. The word's tiles vanish, the
tiles above fall, and you score by letter rarity x word length.
If any column fills to the top row, the round ends. It is a race
between your vocabulary and the rain.

## How to play

- Click tiles in order to spell a word (tiles must touch, including
  diagonally). Click SUBMIT or press Enter to bank it.
- Arrow keys move a cursor, Space selects, Enter submits,
  Backspace / Esc clears the selection.
- Words must be 3+ letters and in the word list (2,155 words).
  Score = (sum of letter values) x word length; rare letters
  (Q, Z, J, X) are worth 8-10.
- Clearing a word drops the tiles above and buys time; the rain
  speeds up as you clear more words.
- Game over when any column fills to the top.

## Run it

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) — no build step, no network, no libraries.

## Layout

- `game/index.html`, `game/style.css` — page shell and styling
- `game/src/words.js` — 2,155-word list + validation
- `game/src/letters.js` — letter values, weighted bag, seeded RNG
- `game/src/board.js` — grid rules: drop, select, submit, gravity
- `game/src/render.js` — DOM rendering (board, HUD, tray, feedback)
- `game/src/shots.js` — deterministic staged scenes for screenshots
- `game/src/main.js` — wiring: rain timer, input, screens, `?shot=`
- `screenshots/` — 4 real renders (cover, how-to, mid-play, game over)

---

<sub>Entered on [make.fun](https://make.fun/?ref=ghde83b6&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

// Shots module: deterministic screenshot staging for WORDFALL using seeded RNG (seed 7).

import { Board } from './board.js';
import { makeRng } from './letters.js';

/**
 * Places specified letters directly into board grid cells.
 * @param {Board} board 
 * @param {Array<[number, number, string]>} placements - [[row, col, letter], ...]
 */
function placeLetters(board, placements) {
  for (const [r, c, letter] of placements) {
    if (r >= 0 && r < 8 && c >= 0 && c < 7) {
      board.grid[r][c] = {
        letter: letter.toUpperCase(),
        id: board.nextTileId++
      };
    }
  }
}

/**
 * Stages a screenshot scene deterministically.
 * @param {string} name - 'cover' | 'howto' | 'play' | 'end'
 * @param {object} gameInstance - reference to main game controller/object
 * @returns {string} stage name
 */
export function stageShot(name, gameInstance) {
  const rng = makeRng(7);
  const board = new Board(rng);
  gameInstance.board = board;
  gameInstance.rng = rng;

  if (name === 'cover') {
    // Scatter ~18 letters rows 4-7 including W O R D F A L L in row 7
    placeLetters(board, [
      [7, 0, 'W'], [7, 1, 'O'], [7, 2, 'R'], [7, 3, 'D'], [7, 4, 'F'], [7, 5, 'A'], [7, 6, 'L'],
      [6, 1, 'S'], [6, 2, 'T'], [6, 3, 'A'], [6, 4, 'R'], [6, 5, 'T'],
      [5, 2, 'C'], [5, 3, 'A'], [5, 4, 'T'],
      [4, 3, 'E'], [4, 4, 'R'], [4, 5, 'S']
    ]);
    gameInstance.showScreen('title');
  } 
  else if (name === 'howto') {
    // Place R A I N in row 6 cols 1-4 plus scatter in rows 5-7
    placeLetters(board, [
      [6, 1, 'R'], [6, 2, 'A'], [6, 3, 'I'], [6, 4, 'N'],
      [5, 1, 'S'], [5, 2, 'T'], [5, 3, 'A'], [5, 4, 'R'],
      [7, 1, 'C'], [7, 2, 'O'], [7, 3, 'W'], [7, 4, 'D'],
      [7, 5, 'G'], [7, 0, 'B']
    ]);
    board.clearSelection();
    board.select(6, 1); // R
    board.select(6, 2); // A
    board.select(6, 3); // I
    board.select(6, 4); // N
    gameInstance.showScreen('howto');
  }
  else if (name === 'play') {
    // Half-full board rows 3-7 with FLOW in row 6 cols 2-5
    placeLetters(board, [
      [6, 2, 'F'], [6, 3, 'L'], [6, 4, 'O'], [6, 5, 'W'],
      [5, 2, 'C'], [5, 3, 'A'], [5, 4, 'T'],
      [4, 1, 'S'], [4, 2, 'T'], [4, 3, 'A'], [4, 4, 'R'],
      [7, 1, 'M'], [7, 2, 'O'], [7, 3, 'O'], [7, 4, 'N'],
      [3, 3, 'P'], [3, 4, 'L'], [3, 5, 'A'], [3, 6, 'Y'],
      [5, 1, 'B'], [5, 5, 'I']
    ]);
    board.score = 55;
    board.wordsFound = [
      { word: 'CAT', score: 15 },
      { word: 'STAR', score: 16 },
      { word: 'MOON', score: 24 }
    ];
    board.bestWord = 'STAR';

    board.clearSelection();
    board.select(6, 2); // F
    board.select(6, 3); // L
    board.select(6, 4); // O
    board.select(6, 5); // W

    gameInstance.showScreen('play');
    gameInstance.setFeedback('+40 FLOW — nice!', false);
  }
  else if (name === 'end') {
    // Fill column 0 rows 0-7 plus scatter
    placeLetters(board, [
      [0, 0, 'Q'], [1, 0, 'U'], [2, 0, 'A'], [3, 0, 'R'], [4, 0, 'T'], [5, 0, 'Z'], [6, 0, 'E'], [7, 0, 'S'],
      [7, 1, 'C'], [7, 2, 'A'], [7, 3, 'T'],
      [6, 1, 'S'], [6, 2, 'T'], [6, 3, 'A'], [6, 4, 'R'],
      [5, 2, 'M'], [5, 3, 'O'], [5, 4, 'O'], [5, 5, 'N'],
      [4, 2, 'B'], [4, 3, 'E'], [4, 4, 'A'], [4, 5, 'R'],
      [3, 3, 'F'], [3, 4, 'I'], [3, 5, 'R'], [3, 6, 'E'],
      [2, 3, 'W'], [2, 4, 'I'], [2, 5, 'N'], [2, 6, 'D'],
      [1, 3, 'R'], [1, 4, 'A'], [1, 5, 'I'], [1, 6, 'N'],
      [0, 3, 'T'], [0, 4, 'R'], [0, 5, 'E'], [0, 6, 'E']
    ]);
    board.over = true;
    board.score = 315;
    board.bestWord = 'QUARTZ';
    board.wordsFound = [
      { word: 'CAT', score: 15 },
      { word: 'STAR', score: 16 },
      { word: 'MOON', score: 24 },
      { word: 'BEAR', score: 24 },
      { word: 'FIRE', score: 28 },
      { word: 'WIND', score: 32 },
      { word: 'RAIN', score: 16 },
      { word: 'TREE', score: 16 },
      { word: 'QUARTZ', score: 144 }
    ];
    gameInstance.showScreen('over');
  }

  return name;
}

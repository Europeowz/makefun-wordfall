// Board module: core game state and rules for WORDFALL without DOM dependencies.

import { LETTER_VALUES, randomLetter, makeRng } from './letters.js';
import { isWord } from './words.js';

export const COLS = 7;
export const ROWS = 8;

export class Board {
  /**
   * @param {function(): number} [rng=Math.random]
   */
  constructor(rng = Math.random) {
    this.rng = rng;
    this.grid = Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
    this.selected = [];
    this.score = 0;
    this.wordsFound = [];
    this.bestWord = '';
    this.over = false;
    this.nextTileId = 1;
  }

  /**
   * Drops a letter into a random column.
   * If the chosen column's top row is full, sets over = true and returns false.
   * @param {string} [forcedLetter]
   * @returns {boolean} success
   */
  dropLetter(forcedLetter) {
    if (this.over) return false;

    // Pick a random column 0..COLS-1
    const col = Math.floor(this.rng() * COLS);

    // Check if top row of this column is filled
    if (this.grid[0][col] !== null) {
      this.over = true;
      return false;
    }

    // Find lowest empty cell in this column
    let targetRow = -1;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.grid[r][col] === null) {
        targetRow = r;
        break;
      }
    }

    if (targetRow === -1) {
      this.over = true;
      return false;
    }

    const letter = forcedLetter || randomLetter(this.rng);
    this.grid[targetRow][col] = {
      letter,
      id: this.nextTileId++
    };

    return true;
  }

  /**
   * Checks whether a tile at (row, col) can be selected.
   * Must be adjacent (8-direction) to the last selected tile (or any tile if none selected),
   * not already selected, and not null.
   * @param {number} row 
   * @param {number} col 
   * @returns {boolean}
   */
  canSelect(row, col) {
    if (this.over) return false;
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
    if (this.grid[row][col] === null) return false;

    // Check if already selected
    if (this.selected.some(s => s.row === row && s.col === col)) {
      return false;
    }

    // If first selection, valid
    if (this.selected.length === 0) return true;

    // Check 8-direction adjacency to last selected
    const last = this.selected[this.selected.length - 1];
    const dr = Math.abs(row - last.row);
    const dc = Math.abs(col - last.col);

    return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
  }

  /**
   * Selects a tile at (row, col) if valid.
   * @param {number} row 
   * @param {number} col 
   * @returns {boolean}
   */
  select(row, col) {
    if (!this.canSelect(row, col)) return false;
    const tile = this.grid[row][col];
    this.selected.push({
      row,
      col,
      letter: tile.letter,
      id: tile.id
    });
    return true;
  }

  /**
   * Clears the current tile selection.
   */
  clearSelection() {
    this.selected = [];
  }

  /**
   * Calculates score for a word: sum of letter values * word length.
   * @param {string} word 
   * @returns {number}
   */
  scoreWord(word) {
    let sumValues = 0;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i].toUpperCase();
      sumValues += LETTER_VALUES[ch] || 1;
    }
    return sumValues * word.length;
  }

  /**
   * Submits the currently selected word.
   * Validates length >= 3 and isWord.
   * On success: removes tiles, applies gravity, updates score, adds to wordsFound, returns score.
   * @returns {{ok: boolean, word: string, score: number, reason: string}}
   */
  submitWord() {
    if (this.over) return { ok: false, word: '', score: 0, reason: 'Game is over' };

    const word = this.selected.map(s => s.letter).join('');

    if (word.length < 3) {
      this.clearSelection();
      return { ok: false, word, score: 0, reason: 'Too short — need 3+ letters' };
    }

    if (!isWord(word)) {
      this.clearSelection();
      return { ok: false, word, score: 0, reason: 'Not in the word list — try again' };
    }

    const wordScore = this.scoreWord(word);
    this.score += wordScore;
    this.wordsFound.push({ word, score: wordScore });

    if (word.length > this.bestWord.length || (word.length === this.bestWord.length && wordScore > this.scoreWord(this.bestWord))) {
      this.bestWord = word;
    }

    // Remove selected tiles
    for (const s of this.selected) {
      this.grid[s.row][s.col] = null;
    }

    // Apply gravity per column
    for (let c = 0; c < COLS; c++) {
      const colTiles = [];
      for (let r = 0; r < ROWS; r++) {
        if (this.grid[r][c] !== null) {
          colTiles.push(this.grid[r][c]);
          this.grid[r][c] = null;
        }
      }
      // Place tiles at the bottom of the column
      let writeRow = ROWS - 1;
      for (let i = colTiles.length - 1; i >= 0; i--) {
        this.grid[writeRow][c] = colTiles[i];
        writeRow--;
      }
    }

    this.clearSelection();
    return { ok: true, word, score: wordScore, reason: '' };
  }

  /**
   * Returns a snapshot of the board state.
   */
  getState() {
    return {
      grid: this.grid.map(row => row.map(cell => (cell ? { ...cell } : null))),
      selected: this.selected.map(s => ({ ...s })),
      score: this.score,
      wordsFound: [...this.wordsFound],
      bestWord: this.bestWord,
      over: this.over
    };
  }
}

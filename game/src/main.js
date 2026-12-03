// Main game controller module for WORDFALL.

import { Board, COLS, ROWS } from './board.js';
import { renderBoard, renderHud, renderTray, renderFeedback, renderWordsList, announce } from './render.js';
import { stageShot } from './shots.js';
import { randomLetter, makeRng } from './letters.js';

export const game = {
  /** @type {Board|null} */
  board: null,
  /** @type {function(): number|null} */
  rng: null,
  screen: 'title', // 'title' | 'howto' | 'play' | 'over'
  cursor: { row: 7, col: 3 },
  rainMs: 1400,
  nextLetter: 'A',
  /** @type {number|null} */
  timerId: null,
  frozen: false,
  rememberedScreen: 'title',

  /**
   * Shows a specific screen overlay and updates UI state.
   * @param {string} name - 'title' | 'howto' | 'play' | 'over'
   */
  showScreen(name) {
    this.screen = name;
    const titleOverlay = document.getElementById('title-overlay');
    const howtoOverlay = document.getElementById('howto-overlay');
    const overOverlay = document.getElementById('gameover-overlay');

    if (titleOverlay) titleOverlay.classList.remove('active');
    if (howtoOverlay) howtoOverlay.classList.remove('active');
    if (overOverlay) overOverlay.classList.remove('active');

    if (name === 'title' && titleOverlay) {
      titleOverlay.classList.add('active');
    } else if (name === 'howto' && howtoOverlay) {
      howtoOverlay.classList.add('active');
    } else if (name === 'over' && overOverlay) {
      overOverlay.classList.add('active');
      const finalScore = document.getElementById('final-score');
      const finalWords = document.getElementById('final-words');
      const finalBest = document.getElementById('final-best');
      const state = this.board ? this.board.getState() : { score: 0, wordsFound: [], bestWord: '' };
      if (finalScore) finalScore.textContent = state.score;
      if (finalWords) finalWords.textContent = state.wordsFound.length;
      if (finalBest) finalBest.textContent = state.bestWord || '—';
    }

    this.updateRainState();
  },

  /**
   * Sets and announces feedback message.
   * @param {string} msg 
   * @param {boolean} [isError=false] 
   */
  setFeedback(msg, isError = false) {
    const feedbackEl = document.getElementById('feedback-line');
    renderFeedback(feedbackEl, msg, isError);
    announce(msg);
  },

  /**
   * Renders all game components (board, hud, tray, words list).
   */
  renderAll() {
    const boardEl = document.getElementById('board');
    const state = this.board ? this.board.getState() : {
      grid: Array(ROWS).fill(null).map(() => Array(COLS).fill(null)),
      selected: [],
      score: 0,
      wordsFound: [],
      bestWord: '',
      over: false
    };

    renderBoard(
      boardEl,
      state,
      this.cursor,
      (r, c) => this.onTileClick(r, c),
      (r, c) => this.onTileMouseEnter(r, c)
    );

    const hudElements = {
      scoreEl: document.getElementById('hud-score'),
      wordsCountEl: document.getElementById('hud-words-count'),
      bestWordEl: document.getElementById('hud-best-word'),
      speedEl: document.getElementById('hud-speed'),
      nextLetterEl: document.getElementById('hud-next-letter')
    };
    renderHud(hudElements, state, this.rainMs, this.nextLetter);

    const trayEl = document.getElementById('selection-tray');
    renderTray(trayEl, state);

    const wordsListEl = document.getElementById('found-words-list');
    renderWordsList(wordsListEl, state.wordsFound);
  },

  /**
   * Handles tile click (selects or pops last selected tile).
   * @param {number} row 
   * @param {number} col 
   */
  onTileClick(row, col) {
    if (this.frozen || this.screen !== 'play' || !this.board) return;
    const selected = this.board.selected;
    if (selected.length > 0) {
      const last = selected[selected.length - 1];
      if (last.row === row && last.col === col) {
        selected.pop();
        this.cursor = { row, col };
        this.renderAll();
        return;
      }
    }
    if (this.board.select(row, col)) {
      this.cursor = { row, col };
      this.renderAll();
    }
  },

  onTileMouseEnter(row, col) {
    // Optional
  },

  submitCurrentWord() {
    if (this.frozen || this.screen !== 'play' || !this.board) return;
    const r = this.board.submitWord();
    if (r.ok) {
      this.setFeedback(`+${r.score} ${r.word} — nice!`);
      this.rainMs = Math.max(500, 1400 - 60 * this.board.wordsFound.length);
    } else {
      this.setFeedback(r.reason, true);
    }
    this.renderAll();
  },

  clearCurrentSelection() {
    if (this.board) {
      this.board.clearSelection();
      this.renderAll();
    }
  },

  startRain() {
    this.clearRainTimer();
    const tick = () => {
      if (this.frozen || this.screen !== 'play' || !this.board || this.board.over) return;

      if (!this.board.dropLetter(this.nextLetter)) {
        this.clearRainTimer();
        this.showScreen('over');
        this.setFeedback('Game over — a column filled to the top!', true);
        this.renderAll();
        return;
      }
      if (this.rng) {
        this.nextLetter = randomLetter(this.rng);
      }
      this.renderAll();
      this.updateRainState();
    };

    const schedule = () => {
      if (this.frozen || this.screen !== 'play' || !this.board || this.board.over) return;
      this.timerId = setTimeout(() => {
        tick();
        schedule();
      }, this.rainMs);
    };
    schedule();
  },

  clearRainTimer() {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  },

  updateRainState() {
    if (this.screen === 'play' && !this.frozen && this.board && !this.board.over) {
      if (this.timerId === null) {
        this.startRain();
      }
    } else {
      this.clearRainTimer();
    }
  },

  init() {
    this.rng = makeRng(Date.now() % 2147483647);
    this.board = new Board(this.rng);

    // Drop ~12 letters for a backdrop
    for (let i = 0; i < 12; i++) {
      this.board.dropLetter();
    }
    this.nextLetter = randomLetter(this.rng);

    // Check URLSearchParams for ?shot=
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot && ['cover', 'howto', 'play', 'end'].includes(shot)) {
      stageShot(shot, this);
      this.frozen = true;
      this.clearRainTimer();
      this.renderAll();
      return;
    }

    this.showScreen('title');
    this.renderAll();

    // Event listeners
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const howToBtn = document.getElementById('how-to-btn');
    const overlayHowBtn = document.getElementById('overlay-how-btn');
    const closeHowtoBtn = document.getElementById('close-howto-btn');
    const submitBtn = document.getElementById('submit-btn');
    const clearBtn = document.getElementById('clear-btn');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.board = new Board(this.rng);
        for (let i = 0; i < 12; i++) {
          this.board.dropLetter();
        }
        this.nextLetter = randomLetter(this.rng);
        this.rainMs = 1400;
        this.showScreen('play');
        this.setFeedback('Game started! Spell words to survive.');
        this.renderAll();
        this.startRain();
      });
    }

    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        this.board = new Board(this.rng);
        for (let i = 0; i < 12; i++) {
          this.board.dropLetter();
        }
        this.nextLetter = randomLetter(this.rng);
        this.rainMs = 1400;
        this.showScreen('play');
        this.setFeedback('New game started!');
        this.renderAll();
        this.startRain();
      });
    }

    if (howToBtn) {
      howToBtn.addEventListener('click', () => {
        this.rememberedScreen = this.screen;
        this.showScreen('howto');
      });
    }

    if (overlayHowBtn) {
      overlayHowBtn.addEventListener('click', () => {
        this.rememberedScreen = this.screen;
        this.showScreen('howto');
      });
    }

    if (closeHowtoBtn) {
      closeHowtoBtn.addEventListener('click', () => {
        this.showScreen(this.rememberedScreen || 'title');
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        this.submitCurrentWord();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.clearCurrentSelection();
      });
    }

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (this.frozen) return;

      if (this.screen === 'title') {
        if (e.key === 'Enter') {
          if (startBtn) startBtn.click();
        }
        return;
      }

      if (this.screen === 'play') {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.cursor.row = Math.max(0, this.cursor.row - 1);
          this.renderAll();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.cursor.row = Math.min(ROWS - 1, this.cursor.row + 1);
          this.renderAll();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.cursor.col = Math.max(0, this.cursor.col - 1);
          this.renderAll();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.cursor.col = Math.min(COLS - 1, this.cursor.col + 1);
          this.renderAll();
        } else if (e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          this.onTileClick(this.cursor.row, this.cursor.col);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.submitCurrentWord();
        } else if (e.key === 'Backspace' || e.key === 'Escape') {
          e.preventDefault();
          this.clearCurrentSelection();
        }
      } else if (this.screen === 'howto' && (e.key === 'Escape' || e.key === 'Enter')) {
        e.preventDefault();
        this.showScreen(this.rememberedScreen || 'title');
      } else if (this.screen === 'over' && e.key === 'Enter') {
        e.preventDefault();
        if (restartBtn) restartBtn.click();
      }
    });
  }
};

// Auto-init on DOMContentLoaded
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => game.init());
  } else {
    game.init();
  }
}

// Render module: pure DOM rendering functions for WORDFALL.

import { LETTER_VALUES } from './letters.js';
import { isWord } from './words.js';

/**
 * Renders the 7x8 game board grid.
 * @param {HTMLElement} boardEl 
 * @param {object} state 
 * @param {{row: number, col: number}} [cursor] 
 * @param {function(number, number): void} onTileClick 
 * @param {function(number, number): void} onTileMouseEnter 
 */
export function renderBoard(boardEl, state, cursor = null, onTileClick = null, onTileMouseEnter = null) {
  if (!boardEl) return;
  boardEl.innerHTML = '';

  const { grid, selected } = state;
  const rows = grid.length;
  const cols = grid[0].length;

  boardEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellData = grid[r][c];
      const tileEl = document.createElement('div');
      tileEl.className = 'tile';
      tileEl.dataset.row = r;
      tileEl.dataset.col = c;

      // Check if selected
      const selectedIndex = selected.findIndex(s => s.row === r && s.col === c);
      if (selectedIndex !== -1) {
        tileEl.classList.add('selected');
        // Add index badge for selection order
        const badge = document.createElement('span');
        badge.className = 'tile-index';
        badge.textContent = selectedIndex + 1;
        tileEl.appendChild(badge);
      }

      // Check if cursor
      if (cursor && cursor.row === r && cursor.col === c) {
        tileEl.classList.add('cursor');
      }

      if (cellData) {
        tileEl.classList.add('has-letter');
        const letterSpan = document.createElement('span');
        letterSpan.className = 'tile-letter';
        letterSpan.textContent = cellData.letter;
        
        const valueSpan = document.createElement('span');
        valueSpan.className = 'tile-value';
        valueSpan.textContent = LETTER_VALUES[cellData.letter] || 1;

        tileEl.appendChild(letterSpan);
        tileEl.appendChild(valueSpan);
      } else {
        tileEl.classList.add('empty');
      }

      if (onTileClick) {
        tileEl.addEventListener('click', () => onTileClick(r, c));
      }
      if (onTileMouseEnter) {
        tileEl.addEventListener('mouseenter', () => onTileMouseEnter(r, c));
      }

      boardEl.appendChild(tileEl);
    }
  }
}

/**
 * Renders HUD information (Score, Words found, Best word, Rain speed level, Next letter preview).
 * @param {object} elements - { scoreEl, wordsCountEl, bestWordEl, speedEl, nextLetterEl }
 * @param {object} state 
 * @param {number} rainSpeedMs 
 * @param {string} nextLetter 
 */
export function renderHud(elements, state, rainSpeedMs, nextLetter) {
  if (!elements) return;
  const { scoreEl, wordsCountEl, bestWordEl, speedEl, nextLetterEl } = elements;

  if (scoreEl) scoreEl.textContent = state.score;
  if (wordsCountEl) wordsCountEl.textContent = state.wordsFound.length;
  if (bestWordEl) bestWordEl.textContent = state.bestWord || '—';
  
  if (speedEl) {
    // Convert speed (ms) to level or text (e.g. 1400ms -> Level 1, faster -> higher level)
    const level = Math.max(1, Math.round((1500 - rainSpeedMs) / 100));
    speedEl.textContent = `Lv.${level}`;
  }

  if (nextLetterEl) {
    nextLetterEl.textContent = nextLetter || '?';
    const valSpan = nextLetterEl.querySelector('.next-val');
    // If nextLetterEl has a value sub-element or we update it
    if (nextLetter) {
      nextLetterEl.dataset.value = LETTER_VALUES[nextLetter] || 1;
    }
  }
}

/**
 * Renders the selection tray (current word being spelled, validation status).
 * @param {HTMLElement} trayEl 
 * @param {object} state 
 */
export function renderTray(trayEl, state) {
  if (!trayEl) return;
  const wordSpan = trayEl.querySelector('.current-word-display');
  const submitBtn = trayEl.querySelector('#submit-btn');
  const clearBtn = trayEl.querySelector('#clear-btn');

  const word = state.selected.map(s => s.letter).join('');
  if (wordSpan) {
    wordSpan.textContent = word || 'Click tiles to spell word...';
    wordSpan.className = 'current-word-display';
    
    if (word.length > 0) {
      if (word.length >= 3 && isWord(word)) {
        wordSpan.classList.add('valid-word');
      } else if (word.length >= 3) {
        wordSpan.classList.add('invalid-word');
      } else {
        wordSpan.classList.add('short-word');
      }
    }
  }

  if (submitBtn) {
    submitBtn.disabled = word.length < 3;
  }
}

/**
 * Renders feedback message.
 * @param {HTMLElement} feedbackEl 
 * @param {string} message 
 * @param {boolean} [isError=false] 
 */
export function renderFeedback(feedbackEl, message, isError = false) {
  if (!feedbackEl) return;
  feedbackEl.textContent = message || '';
  feedbackEl.className = 'feedback-line' + (isError ? ' error' : '');
}

/**
 * Renders the list of found words.
 * @param {HTMLElement} listEl 
 * @param {Array<{word: string, score: number}>} wordsFound 
 */
export function renderWordsList(listEl, wordsFound) {
  if (!listEl) return;
  listEl.innerHTML = '';
  // Show recent first or chronological
  const reversed = [...wordsFound].reverse();
  for (const item of reversed) {
    const li = document.createElement('li');
    li.className = 'found-word-item';
    li.innerHTML = `<span class="fw-word">${item.word}</span> <span class="fw-score">+${item.score}</span>`;
    listEl.appendChild(li);
  }
}

/**
 * Updates ARIA live announcer for accessibility.
 * @param {string} text 
 */
export function announce(text) {
  let liveEl = document.getElementById('aria-announcer');
  if (!liveEl) {
    liveEl = document.createElement('div');
    liveEl.id = 'aria-announcer';
    liveEl.setAttribute('aria-live', 'polite');
    liveEl.className = 'sr-only';
    document.body.appendChild(liveEl);
  }
  liveEl.textContent = text;
}

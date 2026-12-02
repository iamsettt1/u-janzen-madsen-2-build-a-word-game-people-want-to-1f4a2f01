// Keyboard and pointer input. One-shot presses (confirm, weave, clear, pause) are queued
// as bit flags and taken once by the loop, so a press between two frames is never lost and
// never counted twice. Pointer drags trace letters; a plain click adds one letter at a
// time (click-click tracing); lifting after a drag weaves the trace.
import { GRID, WEAVE_BUTTON } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_WEAVE = 2;
export const ACTION_CLEAR = 4;
export const ACTION_BACKSPACE = 8;
export const ACTION_PAUSE = 16;

const CONFIRM = new Set(['Space']);
const PAUSE = new Set(['KeyP', 'Escape']);
const ARROWS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export function createInput(target, toLogical, hooks) {
  let actions = 0;
  let cursor = { r: 0, c: 0 };
  let dragging = false;
  let moved = false;

  function cellAt(clientX, clientY) {
    const p = toLogical(clientX, clientY);
    const c = Math.floor((p.x - GRID.x) / (GRID.cell + GRID.gap));
    const r = Math.floor((p.y - GRID.y) / (GRID.cell + GRID.gap));
    if (r < 0 || r >= GRID.rows || c < 0 || c >= GRID.cols) return null;
    const insideX = p.x - (GRID.x + c * (GRID.cell + GRID.gap));
    const insideY = p.y - (GRID.y + r * (GRID.cell + GRID.gap));
    if (insideX < 0 || insideX > GRID.cell || insideY < 0 || insideY > GRID.cell) return null;
    return { r, c };
  }

  function inButton(clientX, clientY) {
    const p = toLogical(clientX, clientY);
    return p.x >= WEAVE_BUTTON.x && p.x <= WEAVE_BUTTON.x + WEAVE_BUTTON.width
      && p.y >= WEAVE_BUTTON.y && p.y <= WEAVE_BUTTON.y + WEAVE_BUTTON.height;
  }

  window.addEventListener('keydown', (event) => {
    if (ARROWS.has(event.code)) {
      if (event.code === 'ArrowUp') cursor.r = Math.max(0, cursor.r - 1);
      if (event.code === 'ArrowDown') cursor.r = Math.min(GRID.rows - 1, cursor.r + 1);
      if (event.code === 'ArrowLeft') cursor.c = Math.max(0, cursor.c - 1);
      if (event.code === 'ArrowRight') cursor.c = Math.min(GRID.cols - 1, cursor.c + 1);
      hooks.onCursorMove(cursor);
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    if (event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_WEAVE;
      event.preventDefault();
      return;
    }
    if (event.code === 'Backspace') {
      if (!event.repeat) actions |= ACTION_BACKSPACE;
      event.preventDefault();
      return;
    }
    if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= event.code === 'Escape' ? ACTION_CLEAR : ACTION_PAUSE;
      event.preventDefault();
    }
  });

  target.addEventListener('pointerdown', (event) => {
    if (inButton(event.clientX, event.clientY)) {
      actions |= ACTION_WEAVE;
      return;
    }
    const cell = cellAt(event.clientX, event.clientY);
    if (cell === null) {
      // A click anywhere else (title screen, empty margin) is a confirm press.
      actions |= ACTION_CONFIRM;
      return;
    }
    cursor = { ...cell };
    dragging = true;
    moved = false;
    hooks.onTraceStart(cell);
  });
  target.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const cell = cellAt(event.clientX, event.clientY);
    if (cell === null) return;
    if (hooks.onTraceCell(cell)) moved = true;
  });
  target.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (moved) hooks.onTraceEnd();
  });
  target.addEventListener('pointercancel', () => {
    dragging = false;
  });

  return {
    /** The keyboard cursor's cell (drawn as an outline on the grid). */
    getCursor() {
      return cursor;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}

// The game's rules and state, with no drawing and no browser in it: the letter grid,
// the trace the player is drawing, weaving a found word into the tapestry, knots where
// woven words cross, the thread meter, and the three rounds. submitTrace() returns what
// happened as bit flags, so the caller can react without the world knowing about screens
// or sound.
import { GRID, POINTS_PER_KNOT, POINTS_PER_LETTER, THREAD_START } from './config.js';
import { THEMES, isKnownWord, placeWords } from './words.js';

export const EVENT_WOVEN = 1;
export const EVENT_REAL = 2;
export const EVENT_INVALID = 4;
export const EVENT_ROUND_END = 8;
export const EVENT_GAME_END = 16;

/** True when two cells touch, including diagonally. */
export function adjacent(a, b) {
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1 && !(a.r === b.r && a.c === b.c);
}

export function createWorld(random) {
  const state = {
    letters: [],
    placements: [],
    trace: [],
    woven: [],
    foundWords: [],
    allFoundWords: [],
    round: 0,
    roundScore: 0,
    totalScore: 0,
    knots: 0,
    roundKnots: 0,
    thread: THREAD_START,
    message: '',
    messageKind: '',
    popup: null,
    shake: 0,
    roundOver: false,
    gameOver: false,
  };

  function theme() {
    return THEMES[state.round];
  }

  function startRound(round) {
    state.round = round;
    const { letters, placements } = placeWords(random, theme().words, GRID.rows, GRID.cols);
    state.letters = letters;
    state.placements = placements.map((p) => ({ ...p, found: false }));
    state.trace = [];
    state.woven = [];
    state.foundWords = [];
    state.roundScore = 0;
    state.roundKnots = 0;
    state.thread = THREAD_START;
    state.message = `Find the 4 hidden ${theme().name} words.`;
    state.messageKind = '';
    state.popup = null;
    state.shake = 0;
    state.roundOver = false;
  }

  function startGame() {
    state.totalScore = 0;
    state.knots = 0;
    state.allFoundWords = [];
    state.gameOver = false;
    startRound(0);
  }

  function traceWord() {
    return state.trace.map((cell) => state.letters[cell.r][cell.c]).join('');
  }

  /** Add a cell to the trace when it touches the last one and is not already in it. */
  function addToTrace(cell) {
    const last = state.trace[state.trace.length - 1];
    if (last && last.r === cell.r && last.c === cell.c) return false;
    if (state.trace.some((t) => t.r === cell.r && t.c === cell.c)) return false;
    if (last && !adjacent(last, cell)) return false;
    if (state.trace.length >= state.thread) return false;
    state.trace.push({ r: cell.r, c: cell.c });
    return true;
  }

  function clearTrace() {
    state.trace = [];
  }

  function backspaceTrace() {
    state.trace.pop();
  }

  function cellCenter(cell) {
    return {
      x: GRID.x + cell.c * (GRID.cell + GRID.gap) + GRID.cell / 2,
      y: GRID.y + cell.r * (GRID.cell + GRID.gap) + GRID.cell / 2,
    };
  }

  /**
   * Submit the current trace. A target word weaves in (10 per letter, +25 per knot
   * shared with an already woven word); a real non-target word earns a nod and no
   * points; anything else shakes and is refused. Every traced letter costs 1 thread.
   */
  function submitTrace() {
    const word = traceWord();
    const cost = state.trace.length;
    const lastCell = state.trace[state.trace.length - 1];
    state.trace = [];
    if (word.length < 3) {
      state.message = 'Trace at least 3 letters, then weave.';
      state.messageKind = '';
      return 0;
    }
    state.thread = Math.max(0, state.thread - cost);
    const placement = state.placements.find((p) => p.word === word && !p.found);
    if (placement) {
      placement.found = true;
      const shared = new Set(state.woven.flatMap((w) => w.cells.map((c) => `${c.r},${c.c}`)));
      const knots = placement.cells.filter((c) => shared.has(`${c.r},${c.c}`)).length;
      const points = POINTS_PER_LETTER * word.length + POINTS_PER_KNOT * knots;
      state.woven.push({ word, cells: placement.cells, knots });
      state.foundWords.push(word);
      state.allFoundWords.push(word);
      state.roundScore += points;
      state.totalScore += points;
      state.roundKnots += knots;
      state.knots += knots;
      const centre = lastCell ? cellCenter(lastCell) : { x: 0, y: 0 };
      state.popup = { text: `+${points}`, x: centre.x, y: centre.y, t: 0 };
      state.message = knots > 0
        ? `WOVEN! ${word} +${points} — ${knots} knot${knots > 1 ? 's' : ''} tied!`
        : `WOVEN! ${word} +${points}`;
      state.messageKind = 'good';
      return finishSubmit(EVENT_WOVEN);
    }
    if (isKnownWord(word, theme().words)) {
      state.message = 'A real word — but not in this pattern.';
      state.messageKind = '';
      return finishSubmit(EVENT_REAL);
    }
    state.message = 'Not a word — try again.';
    state.messageKind = 'bad';
    state.shake = 0.4;
    return finishSubmit(EVENT_INVALID);
  }

  function finishSubmit(event) {
    // The round ends when every word is woven, or when the thread can no longer pay
    // for even the shortest word (3 letters) — otherwise the player would be stuck
    // with thread they cannot spend.
    if (state.placements.every((p) => p.found) || state.thread < 3) {
      state.roundOver = true;
      return event | EVENT_ROUND_END;
    }
    return event;
  }

  /** Move to the next round, or end the game after round 3. Returns true if the game ended. */
  function nextRound() {
    if (state.round >= THEMES.length - 1) {
      state.gameOver = true;
      return true;
    }
    startRound(state.round + 1);
    return false;
  }

  /** The autopilot's one move: trace a still-hidden target word and weave it. */
  function autopilotWeave() {
    const placement = state.placements.find((p) => !p.found);
    if (!placement || state.roundOver) return 0;
    state.trace = placement.cells.map((c) => ({ r: c.r, c: c.c }));
    return submitTrace();
  }

  /** The autopilot's preview: set the trace to the first letters of a hidden word. */
  function autopilotTracePartial(count) {
    const placement = state.placements.find((p) => !p.found);
    if (!placement) return;
    state.trace = placement.cells.slice(0, count).map((c) => ({ r: c.r, c: c.c }));
  }

  function step(dt) {
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.popup) {
      state.popup.t += dt;
      if (state.popup.t > 1.2) state.popup = null;
    }
  }

  startGame();
  return {
    state,
    startGame,
    startRound,
    addToTrace,
    clearTrace,
    backspaceTrace,
    submitTrace,
    nextRound,
    autopilotWeave,
    autopilotTracePartial,
    traceWord,
    cellCenter,
    step,
  };
}

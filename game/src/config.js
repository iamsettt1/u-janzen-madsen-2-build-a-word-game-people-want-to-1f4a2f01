// WORDLOOM — every tuning number and colour in one place. The playfield is a fixed
// 1280x800 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. Warm tapestry palette: cream cloth, indigo ink, terracotta thread,
// sage green for the living weave.

export const FIELD = { width: 1280, height: 800 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The letter grid: 6 columns by 6 rows of square cells. */
export const GRID = {
  rows: 6,
  cols: 6,
  x: 64,
  y: 148,
  cell: 86,
  gap: 6,
};

/** The side panel (score, thread, hints, message) lives right of the grid. */
export const PANEL = { x: 668, y: 148, width: 548, height: 546 };

/** The on-screen WEAVE button, in logical coordinates (hit-tested by input.js). */
export const WEAVE_BUTTON = { x: 668, y: 712, width: 548, height: 56 };

/** Thread (the resource each round runs on). The rounds themselves live in words.js. */
export const THREAD_START = 40;
export const POINTS_PER_LETTER = 10;
export const POINTS_PER_KNOT = 25;

/** One thread colour per woven word, cycled in the order words are found. */
export const THREAD_COLORS = ['#c96f4a', '#2e6f8e', '#7d9b76', '#d9a441'];

export const PALETTE = {
  backdrop: '#f7f0dd',
  cloth: '#fbf6e9',
  ink: '#2e4057',
  muted: '#7a6f5d',
  terracotta: '#c96f4a',
  sage: '#7d9b76',
  gold: '#d9a441',
  indigo: '#2e4057',
  ocean: '#2e6f8e',
  cell: '#fffdf6',
  cellTrace: '#dcead6',
  line: '#d8cbb0',
  panel: '#fffdf6',
  danger: '#b3402e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordloom.best';

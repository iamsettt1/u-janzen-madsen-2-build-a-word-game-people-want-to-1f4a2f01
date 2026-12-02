// Drawing only: the world's state and the current screen in, pixels out. The 1280x800
// playfield is scaled to fit the window and centred, the margin filled with the cloth
// colour. The grid is drawn as a loom: woven words show as smooth coloured thread
// curves through their letters, crossings marked with a knot dot.
import { FIELD, FONT, GRID, PALETTE, PANEL, THREAD_COLORS, THREAD_START, WEAVE_BUTTON } from './config.js';
import { THEMES } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ROUND_END = 'roundEnd';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Convert a client (mouse) point to logical playfield coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * canvas.width;
    const py = ((clientY - rect.top) / rect.height) * canvas.height;
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, weight) {
    const key = `${size}|${weight || ''}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ? `${weight} ` : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function cellXY(cell) {
    return {
      x: GRID.x + cell.c * (GRID.cell + GRID.gap),
      y: GRID.y + cell.r * (GRID.cell + GRID.gap),
    };
  }

  function cellCenter(cell) {
    const p = cellXY(cell);
    return { x: p.x + GRID.cell / 2, y: p.y + GRID.cell / 2 };
  }

  function drawThread(cells, color) {
    if (cells.length === 0) return;
    const pts = cells.map(cellCenter);
    context.strokeStyle = color;
    context.lineWidth = 7;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) {
      context.lineTo(pts[1].x, pts[1].y);
    } else {
      for (let i = 1; i < pts.length - 1; i += 1) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        context.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      context.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    }
    context.stroke();
  }

  function drawGrid(state, cursor, showCursor) {
    const shakeX = state.shake > 0 ? Math.sin(state.shake * 40) * 6 * state.shake : 0;
    context.save();
    context.translate(shakeX, 0);
    for (let r = 0; r < GRID.rows; r += 1) {
      for (let c = 0; c < GRID.cols; c += 1) {
        const p = cellXY({ r, c });
        const inTrace = state.trace.some((t) => t.r === r && t.c === c);
        context.fillStyle = inTrace ? PALETTE.cellTrace : PALETTE.cell;
        roundRect(context, p.x, p.y, GRID.cell, GRID.cell, 12);
        context.fill();
        context.strokeStyle = inTrace ? PALETTE.sage : PALETTE.line;
        context.lineWidth = inTrace ? 3 : 1.5;
        context.stroke();
        text(state.letters[r][c], p.x + GRID.cell / 2, p.y + GRID.cell / 2 + 15, 40, PALETTE.ink, 'center', '700');
      }
    }
    // Woven threads run over the letters, then their knots are dotted.
    state.woven.forEach((woven, i) => {
      drawThread(woven.cells, THREAD_COLORS[i % THREAD_COLORS.length]);
    });
    const wovenCells = new Set(state.woven.flatMap((w) => w.cells.map((c) => `${c.r},${c.c}`)));
    for (const woven of state.woven) {
      for (const cell of woven.cells) {
        if (wovenCells.has(`${cell.r},${cell.c}`) && state.woven.filter((w) => w.cells.some((c) => c.r === cell.r && c.c === cell.c)).length > 1) {
          const centre = cellCenter(cell);
          context.fillStyle = PALETTE.gold;
          context.beginPath();
          context.arc(centre.x, centre.y, 11, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = PALETTE.ink;
          context.beginPath();
          context.arc(centre.x, centre.y, 5, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
    // The trace in progress: a sage line through the traced letters.
    if (state.trace.length > 0) drawThread(state.trace, PALETTE.sage);
    if (showCursor && cursor) {
      const p = cellXY(cursor);
      context.strokeStyle = PALETTE.terracotta;
      context.lineWidth = 3;
      context.setLineDash([8, 6]);
      roundRect(context, p.x - 4, p.y - 4, GRID.cell + 8, GRID.cell + 8, 14);
      context.stroke();
      context.setLineDash([]);
    }
    context.restore();
  }

  function drawHeader(state) {
    text('WORDLOOM', 64, 62, 34, PALETTE.ink, 'left', '800');
    const theme = THEMES[state.round];
    context.fillStyle = theme.color;
    roundRect(context, 480, 26, 320, 52, 26);
    context.fill();
    text(`ROUND ${state.round + 1} of 3 · ${theme.name.toUpperCase()}`, 640, 60, 24, '#fffdf6', 'center', '700');
    text(`SCORE ${state.totalScore}`, 1216, 62, 30, PALETTE.ink, 'right', '700');
    context.strokeStyle = PALETTE.line;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(64, 96);
    context.lineTo(1216, 96);
    context.stroke();
  }

  function drawSidePanel(state) {
    const x = PANEL.x;
    const y = PANEL.y;
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, PANEL.width, PANEL.height, 16);
    context.fill();
    context.strokeStyle = PALETTE.line;
    context.lineWidth = 2;
    context.stroke();

    // Thread meter.
    text('THREAD', x + 28, y + 44, 22, PALETTE.muted, 'left', '700');
    text(`${state.thread} / ${THREAD_START}`, x + PANEL.width - 28, y + 44, 22, state.thread <= 8 ? PALETTE.danger : PALETTE.ink, 'right', '700');
    context.fillStyle = '#e8ddc4';
    roundRect(context, x + 28, y + 58, PANEL.width - 56, 20, 10);
    context.fill();
    const frac = state.thread / THREAD_START;
    context.fillStyle = state.thread <= 8 ? PALETTE.danger : PALETTE.sage;
    if (frac > 0) {
      roundRect(context, x + 28, y + 58, (PANEL.width - 56) * frac, 20, 10);
      context.fill();
    }

    // Word hints: ???? until woven, then the word in its thread colour.
    text('HIDDEN WORDS — FIND 4', x + 28, y + 128, 22, PALETTE.muted, 'left', '700');
    const theme = THEMES[state.round];
    theme.words.forEach((word, i) => {
      const placement = state.placements[i];
      const found = placement && placement.found;
      const rowY = y + 168 + i * 52;
      context.fillStyle = found ? THREAD_COLORS[i % THREAD_COLORS.length] : PALETTE.ink;
      roundRect(context, x + 28, rowY - 30, 34, 34, 8);
      context.fill();
      text(String(i + 1), x + 45, rowY - 6, 20, '#fffdf6', 'center', '700');
      text(found ? word : '?'.repeat(word.length), x + 80, rowY - 4, 30, found ? THREAD_COLORS[i % THREAD_COLORS.length] : PALETTE.ink, 'left', '700');
      if (found) text(`+${10 * word.length + 25 * (state.woven.find((w) => w.word === word)?.knots || 0)}`, x + PANEL.width - 28, rowY - 4, 22, PALETTE.muted, 'right');
    });

    // The twist, always on screen.
    context.strokeStyle = PALETTE.line;
    context.beginPath();
    context.moveTo(x + 28, y + 380);
    context.lineTo(x + PANEL.width - 28, y + 380);
    context.stroke();
    text('TWIST: cross woven words to tie', x + 28, y + 416, 22, PALETTE.terracotta, 'left', '700');
    text('KNOTS — each knot is +25.', x + 28, y + 444, 22, PALETTE.terracotta, 'left', '700');
    text('Drag across letters, or click them', x + 28, y + 482, 20, PALETTE.muted, 'left');
    text('one by one. Enter weaves the word.', x + 28, y + 508, 20, PALETTE.muted, 'left');

    // Message line.
    const color = state.messageKind === 'good' ? PALETTE.sage : state.messageKind === 'bad' ? PALETTE.danger : PALETTE.ink;
    text(state.message, 640, 742, 24, color, 'center', '700');
  }

  function drawWeaveButton(state) {
    const b = WEAVE_BUTTON;
    const enabled = state.trace.length >= 3;
    context.fillStyle = enabled ? PALETTE.terracotta : '#d8cbb0';
    roundRect(context, b.x, b.y, b.width, b.height, 14);
    context.fill();
    const word = state.trace.map((cell) => state.letters[cell.r][cell.c]).join('');
    text(enabled ? `WEAVE  “${word}”` : 'WEAVE — trace 3+ letters', b.x + b.width / 2, b.y + 37, 26, '#fffdf6', 'center', '700');
  }

  function drawPopup(state) {
    if (!state.popup) return;
    const alpha = Math.max(0, 1 - state.popup.t / 1.2);
    context.save();
    context.globalAlpha = alpha;
    text(state.popup.text, state.popup.x, state.popup.y - state.popup.t * 36, 34, PALETTE.terracotta, 'center', '800');
    context.restore();
  }

  function drawPanel(title, lines, prompt) {
    const width = 760;
    const height = 150 + lines.length * 38 + 84;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(46, 64, 87, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, width, height, 20);
    context.fill();
    context.strokeStyle = PALETTE.terracotta;
    context.lineWidth = 3;
    context.stroke();
    text(title, FIELD.width / 2, y + 76, 46, PALETTE.ink, 'center', '800');
    lines.forEach((line, i) => {
      text(line.text, FIELD.width / 2, y + 128 + i * 38, 24, line.color || PALETTE.muted, 'center', line.bold ? '700' : '');
    });
    text(prompt, FIELD.width / 2, y + height - 36, 24, PALETTE.terracotta, 'center', '700');
  }

  function drawTitle(state, best) {
    // A faint loom behind the title: the round's grid, dimmed.
    context.save();
    context.globalAlpha = 0.35;
    drawGrid(state, null, false);
    context.restore();
    context.fillStyle = 'rgba(247, 240, 221, 0.82)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);

    text('WORDLOOM', FIELD.width / 2, 190, 96, PALETTE.ink, 'center', '800');
    text('Weave hidden words into a tapestry', FIELD.width / 2, 240, 30, PALETTE.terracotta, 'center', '700');

    const lines = [
      '1 · Drag across letters to trace a hidden word — every letter costs 1 thread.',
      '2 · Weave it in: 10 points per letter. You start each round with 40 thread.',
      '3 · THE TWIST: cross woven words to tie KNOTS — each knot is +25.',
    ];
    lines.forEach((line, i) => text(line, FIELD.width / 2, 320 + i * 42, 26, PALETTE.ink, 'center'));
    text('3 rounds: Ocean · Kitchen · Space — 4 hidden words in each.', FIELD.width / 2, 470, 24, PALETTE.muted, 'center');
    text('Mouse drag or click-click · Arrow keys + Space · Enter weaves · Esc clears', FIELD.width / 2, 510, 24, PALETTE.muted, 'center');
    if (best > 0) text(`Best tapestry: ${best}`, FIELD.width / 2, 566, 26, PALETTE.sage, 'center', '700');
    text('Press Space or click to start', FIELD.width / 2, 640, 28, PALETTE.terracotta, 'center', '700');
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, cursor) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    // Woven border, like a tapestry edge.
    context.strokeStyle = PALETTE.terracotta;
    context.lineWidth = 6;
    context.strokeRect(14, 14, FIELD.width - 28, FIELD.height - 28);
    context.strokeStyle = PALETTE.line;
    context.lineWidth = 2;
    context.strokeRect(26, 26, FIELD.width - 52, FIELD.height - 52);

    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawHeader(state);
    drawGrid(state, cursor, screen === SCREEN_PLAY);
    drawSidePanel(state);
    drawWeaveButton(state);
    drawPopup(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', [{ text: 'The loom waits for you.' }], 'Press P to keep weaving');
    } else if (screen === SCREEN_ROUND_END) {
      const theme = THEMES[state.round];
      drawPanel(`${theme.name} round complete!`, [
        { text: `Words woven: ${state.foundWords.length} / 4`, bold: true, color: PALETTE.ink },
        { text: `Knots tied this round: ${state.roundKnots}`, color: PALETTE.ink },
        { text: `Points this round: ${state.roundScore}`, bold: true, color: PALETTE.terracotta },
        { text: state.thread < 3 && state.foundWords.length < 4 ? 'The thread ran out — the pattern stays unfinished.' : 'Every hidden word is woven in.', color: PALETTE.muted },
      ], state.round >= 2 ? 'Press Space to see your tapestry' : 'Press Space for the next round');
    } else if (screen === SCREEN_OVER) {
      const lines = [
        { text: `Total score: ${state.totalScore}`, bold: true, color: PALETTE.terracotta },
        { text: `Knots tied: ${state.knots}`, color: PALETTE.ink },
        { text: `Your tapestry: ${state.allFoundWords.length > 0 ? state.allFoundWords.join(' · ') : '—'}`, color: PALETTE.ink },
        { text: `Best tapestry: ${best}`, color: PALETTE.sage },
      ];
      drawPanel('The tapestry is complete!', lines, 'Press Space or click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}

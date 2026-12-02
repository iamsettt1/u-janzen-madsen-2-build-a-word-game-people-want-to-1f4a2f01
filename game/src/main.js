// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between five screens:
// title, play, paused, round end and game over.
//
// ?seed=N fixes the grid. ?shot=start|play|end (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a screenshot.
//
// No human input needed: 20 s idle on the title starts a demo game, and 30 s without
// input during play makes the autopilot weave one hidden word. Every round ends on its
// own (thread runs out or all words found).
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_INVALID, EVENT_ROUND_END, EVENT_WOVEN } from './world.js';
import {
  ACTION_BACKSPACE,
  ACTION_CLEAR,
  ACTION_CONFIRM,
  ACTION_PAUSE,
  ACTION_WEAVE,
  createInput,
} from './input.js';
import {
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_ROUND_END,
  SCREEN_TITLE,
  createRenderer,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;
/** Idle seconds before the autopilot takes over, on the title and during play. */
const TITLE_IDLE = 20;
const PLAY_IDLE = 30;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

/** Tiny synthesised blips (no sound files): a bright one for a weave, a low one for a miss. */
let audioContext = null;
function blip(high) {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.value = high ? 660 : 180;
    gain.gain.setValueAtTime(0.06, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + 0.2);
  } catch {
    // Sound is decoration: a browser without audio still plays the game.
  }
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let idle = 0;
  let lastInputAt = performance.now();

  const input = createInput(canvas, renderer.toLogical, {
    onCursorMove() {
      lastInputAt = performance.now();
    },
    onTraceStart(cell) {
      lastInputAt = performance.now();
      if (screen === SCREEN_PLAY) world.addToTrace(cell);
    },
    onTraceCell(cell) {
      lastInputAt = performance.now();
      if (screen === SCREEN_PLAY) return world.addToTrace(cell);
      return false;
    },
    onTraceEnd() {
      lastInputAt = performance.now();
      if (screen === SCREEN_PLAY && world.state.trace.length >= 3) weave();
    },
  });

  function exposeState() {
    window.__gameState = {
      screen,
      round: world.state.round + 1,
      score: world.state.totalScore,
      thread: world.state.thread,
      found: world.state.foundWords.length,
      total: world.state.totalScore,
    };
  }

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.startGame();
    screen = SCREEN_PLAY;
    idle = 0;
    announce('Playing. Round 1, Ocean. Find 4 hidden words.');
  }

  function endRound() {
    screen = SCREEN_ROUND_END;
    announce(`Round over. ${world.state.foundWords.length} of 4 words woven, ${world.state.roundScore} points.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.totalScore > best) {
      best = world.state.totalScore;
      saveBest(best);
    }
    announce(`The tapestry is complete. Total score ${world.state.totalScore}. Best ${best}.`);
  }

  function weave() {
    const events = world.submitTrace();
    if (events & EVENT_WOVEN) blip(true);
    else if (events & EVENT_INVALID) blip(false);
    if (events & EVENT_ROUND_END) endRound();
  }

  function advance() {
    if (world.nextRound()) endGame();
    else {
      screen = SCREEN_PLAY;
      announce(`Round ${world.state.round + 1}. Find 4 hidden words.`);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions) lastInputAt = performance.now();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_ROUND_END) advance();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (screen === SCREEN_PLAY) {
        // Space toggles the keyboard cursor's letter into the trace.
        world.addToTrace(input.getCursor());
      }
    }
    if (actions & ACTION_WEAVE) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_ROUND_END) advance();
      else if (screen === SCREEN_PLAY) weave();
    }
    if (actions & ACTION_BACKSPACE && screen === SCREEN_PLAY) world.backspaceTrace();
    if (actions & ACTION_CLEAR) {
      if (screen === SCREEN_PLAY) world.clearTrace();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
  }

  function step() {
    world.step(STEP);
    const now = performance.now();
    idle = (now - lastInputAt) / 1000;
    if (screen === SCREEN_TITLE && idle >= TITLE_IDLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_PLAY && idle >= PLAY_IDLE && !world.state.roundOver) {
      const events = world.autopilotWeave();
      if (events & EVENT_WOVEN) blip(true);
      if (events & EVENT_ROUND_END) endRound();
      lastInputAt = performance.now();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    exposeState();
    renderer.draw(world.state, screen, best, input.getCursor());
  }

  // Leaving the tab pauses a running game rather than letting the autopilot weave unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('WORDLOOM. Press Space or click to start.');
  exposeState();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

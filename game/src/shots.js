// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world, so the frame is what a short game really looks like and
// the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_ROUND_END, SCREEN_TITLE } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.startGame();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Mid-round: two words already woven, a third trace in progress.
    world.autopilotWeave();
    world.autopilotWeave();
    world.autopilotTracePartial(3);
    return { screen: SCREEN_PLAY, best: world.state.totalScore };
  }
  // End: a round played to completion — all four words woven, panel shown.
  world.autopilotWeave();
  world.autopilotWeave();
  world.autopilotWeave();
  world.autopilotWeave();
  const over = world.state.roundOver;
  return { screen: over ? SCREEN_ROUND_END : SCREEN_PLAY, best: world.state.totalScore };
}

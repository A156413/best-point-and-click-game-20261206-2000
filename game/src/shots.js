// The screenshot scenes behind ?shot=start|play|end. Each one sets the world
// directly to a real game state (no autopilot, no randomness beyond the seed),
// so the frame is what the game really looks like at that moment and the same
// seed always gives the same frame.
import { LINES } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw and the fixed
 * scene clock `t` the shot renders at (frozen, so motes and flames hold still).
 */
export function stageShot(name, world) {
  if (name === 'play') {
    world.screen = SCREEN_PLAY;
    world.oiled = true;
    world.chestOpen = true;
    world.pipX = 420;
    world.pipTarget = null;
    world.walking = false;
    world.selected = 'bob';
    world.dialogue = LINES.chestOpen;
    world.dialogueUntil = Infinity;
    return { screen: SCREEN_PLAY, t: 4.2 };
  }
  if (name === 'end') {
    world.screen = SCREEN_WIN;
    world.oiled = true;
    world.chestOpen = true;
    world.bobHung = true;
    world.won = true;
    world.pipX = 396;
    world.pipTarget = null;
    world.walking = false;
    world.selected = null;
    world.dialogue = LINES.win;
    world.dialogueUntil = Infinity;
    return { screen: SCREEN_WIN, t: 6.0 };
  }
  // start (and any other name): the title over a fresh attic
  world.screen = SCREEN_TITLE;
  world.dialogue = LINES.intro;
  world.dialogueUntil = Infinity;
  return { screen: SCREEN_TITLE, t: 2.5 };
}

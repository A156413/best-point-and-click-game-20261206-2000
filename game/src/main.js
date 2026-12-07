// The Clockmaker's Attic — entry point. Runs the loop, stages screenshot scenes
// from ?shot=, and keeps the frame rate honest with a fixed-step update.
import { VIEW } from './config.js';
import { bindInput } from './input.js';
import { bindMuteKey, playSound } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, seedWorld, step } from './world.js';
import { makeRandom } from './random.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shotName = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const world = createWorld(seed);
seedWorld(world, makeRandom(seed));

let fixedT = null;
if (shotName) {
  const staged = stageShot(shotName, world);
  fixedT = staged.t;
}

bindInput(canvas, world, (name) => playSound(name));
bindMuteKey();

if (fixedT !== null) {
  // Screenshot mode: one frozen frame, no loop — the shot is deterministic.
  render(ctx, world, fixedT);
} else {
  let last = performance.now();
  let accumulator = 0;
  const STEP = 1 / 60;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      step(world, STEP);
      accumulator -= STEP;
    }
    render(ctx, world, world.time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

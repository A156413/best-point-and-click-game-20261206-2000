// The attic's state: what Pip carries, what is solved, what Pip is saying,
// and where Pip is walking. Pure logic — no drawing here.
import { HOTSPOTS, ITEMS, LINES, OBJECTIVES, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const EVENT_NONE = 0;
export const EVENT_SOUND = 1; // a sound should play (world.sound names it)
export const EVENT_WIN = 2;

export function createWorld(seed) {
  return {
    seed,
    screen: SCREEN_TITLE,
    time: 0,
    // puzzle flags
    oiled: false,
    chestOpen: false,
    bobHung: false,
    won: false,
    // Pip
    pipX: 640,
    pipTarget: null, // x Pip is walking to, or null
    pipFacing: 1, // 1 right, -1 left
    walking: false,
    // interaction
    selected: null, // inventory item id selected, or null
    hover: null, // hotspot id under the mouse, or null
    focusIndex: 0, // keyboard-cycled hotspot
    dialogue: LINES.intro,
    dialogueUntil: Infinity, // title line stays until play starts
    sound: null, // name of the sound to play this step
    // ambient bits (positions fixed by the seed)
    motes: [],
    mothAngle: 0,
  };
}

/** Fill the world's ambient bits from its seed (deterministic per seed). */
export function seedWorld(world, random) {
  world.motes = [];
  for (let i = 0; i < 26; i += 1) {
    world.motes.push({
      x: 60 + random() * (VIEW.width - 120),
      y: 60 + random() * 520,
      r: 1 + random() * 2.2,
      phase: random() * Math.PI * 2,
      speed: 0.12 + random() * 0.25,
    });
  }
  world.mothAngle = random() * Math.PI * 2;
}

/** Inventory, in strip order: key (or the bob, once found) first, oil can second.
 * Once the bob hangs on the clock it leaves Pip's pockets — the oil can stays. */
export function inventory(world) {
  if (world.bobHung) return [ITEMS.oil];
  return [world.chestOpen ? ITEMS.bob : ITEMS.key, ITEMS.oil];
}

/** Objectives with their done state, for the journal line. */
export function objectives(world) {
  return OBJECTIVES.map((o) => ({
    ...o,
    done: o.id === 'oil' ? world.oiled : o.id === 'bob' ? world.chestOpen : world.bobHung,
  }));
}

export function hotspotAt(world, x, y) {
  for (const h of HOTSPOTS) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

/** Which inventory slot (if any) sits at this point in the strip. */
export function itemAt(world, x, y) {
  if (y < 624) return null;
  const items = inventory(world);
  for (let i = 0; i < items.length; i += 1) {
    const sx = 200 + i * 120;
    if (x >= sx && x <= sx + 104 && y >= 636 && y <= 708) return items[i];
  }
  return null;
}

function say(world, line, holdSeconds = 7) {
  world.dialogue = line;
  world.dialogueUntil = world.time + holdSeconds;
}

function walkTo(world, x) {
  world.pipTarget = x;
  world.walking = true;
  world.pipFacing = x >= world.pipX ? 1 : -1;
}

/** Pip arrives at a hotspot: run what that hotspot does with no item in hand. */
function arriveAt(world, hotspot) {
  const id = hotspot.id;
  if (id === 'clock') {
    if (world.won) say(world, LINES.clockDone);
    else if (world.oiled) say(world, LINES.clockOiled);
    else say(world, LINES.clockStopped);
  } else if (id === 'window') {
    say(world, world.chestOpen ? LINES.windowMoon : LINES.windowHint);
  } else if (id === 'chest') {
    if (world.chestOpen) say(world, world.bobHung ? LINES.chestEmpty : LINES.chestOpen);
    else say(world, LINES.chestLocked);
  }
}

/** Pip arrives at a hotspot with an inventory item selected: try to use it.
 * `item` is the selected item's id string (world.selected). */
function arriveWithItem(world, hotspot, item) {
  const id = hotspot.id;
  const itemId = typeof item === 'string' ? item : item.id;
  world.selected = null;
  if (id === 'clock' && itemId === 'oil' && !world.oiled) {
    world.oiled = true;
    world.sound = 'oil';
    say(world, LINES.clockOiled);
    return;
  }
  if (id === 'chest' && itemId === 'key' && !world.chestOpen) {
    world.chestOpen = true;
    world.sound = 'unlock';
    say(world, LINES.chestOpen);
    return;
  }
  if (id === 'clock' && itemId === 'bob' && world.oiled && !world.bobHung) {
    world.bobHung = true;
    world.won = true;
    world.screen = SCREEN_WIN;
    world.sound = 'chime';
    say(world, LINES.win, 30);
    return;
  }
  // Wrong combinations, each with its own story answer (never "combine everything").
  const wrong = {
    'clock:key': LINES.wrongKeyClock,
    'clock:bob': world.oiled ? LINES.hangBob : LINES.clockStopped,
    'window:oil': LINES.wrongOilWindow,
    'window:key': LINES.wrongKeyWindow,
    'window:bob': LINES.wrongBobWindow,
    'chest:oil': LINES.wrongOilChest,
    'chest:bob': LINES.wrongBobChest,
  };
  say(world, wrong[`${id}:${itemId}`] ?? LINES.pipIdle);
}

/**
 * Click handling. Clicking Pip talks to him; clicking a hotspot walks Pip there
 * and then acts; clicking an inventory item selects it; clicking the title or
 * the win screen starts (or restarts) the game.
 */
export function click(world, x, y) {
  if (world.screen === SCREEN_TITLE) {
    world.screen = SCREEN_PLAY;
    world.dialogueUntil = world.time + 7;
    world.sound = 'click';
    return EVENT_SOUND;
  }
  if (world.screen === SCREEN_WIN) {
    resetWorld(world);
    return EVENT_SOUND;
  }
  // Pip himself: he talks, and what he says remembers what Pip has done.
  if (Math.abs(x - world.pipX) < 46 && y > 430 && y < 624) {
    say(world, world.won ? LINES.pipWon : world.oiled ? LINES.pipOiled : LINES.pipIdle);
    world.sound = 'talk';
    return EVENT_SOUND;
  }
  const item = itemAt(world, x, y);
  if (item) {
    world.selected = world.selected === item.id ? null : item.id;
    world.sound = 'click';
    return EVENT_SOUND;
  }
  const hotspot = hotspotAt(world, x, y);
  if (hotspot) {
    world.pending = { hotspot, item: world.selected };
    walkTo(world, hotspot.walkTo);
    world.sound = 'step';
    return EVENT_SOUND;
  }
  world.selected = null;
  return EVENT_NONE;
}

/** Advance the world by `dt` seconds. Returns an event mask. */
export function step(world, dt) {
  world.time += dt;
  world.mothAngle += dt * 0.7;
  let events = EVENT_NONE;
  if (world.sound) {
    events |= EVENT_SOUND;
    world.sound = null;
  }
  if (world.walking && world.pipTarget !== null) {
    const speed = 260;
    const dx = world.pipTarget - world.pipX;
    const move = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    world.pipX += move;
    if (Math.abs(world.pipTarget - world.pipX) < 2) {
      world.pipX = world.pipTarget;
      world.walking = false;
      world.pipTarget = null;
      if (world.pending) {
        const { hotspot, item } = world.pending;
        world.pending = null;
        if (item) arriveWithItem(world, hotspot, item);
        else arriveAt(world, hotspot);
        if (world.sound) events |= EVENT_SOUND;
        if (world.won) events |= EVENT_WIN;
      }
    }
  }
  if (world.dialogueUntil !== Infinity && world.time > world.dialogueUntil && world.screen === SCREEN_PLAY) {
    world.dialogue = '';
  }
  return events;
}

/** Back to a fresh attic, keeping the seed (same motes, same moth). */
export function resetWorld(world) {
  const { seed, motes, mothAngle } = world;
  const fresh = createWorld(seed);
  fresh.motes = motes;
  fresh.mothAngle = mothAngle;
  fresh.screen = SCREEN_PLAY;
  fresh.dialogue = LINES.intro;
  fresh.dialogueUntil = fresh.time + 7;
  Object.keys(world).forEach((k) => delete world[k]);
  Object.assign(world, fresh);
}

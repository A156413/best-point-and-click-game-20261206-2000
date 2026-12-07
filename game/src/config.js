// The Clockmaker's Attic — constants: canvas, layout, palette, hotspots, dialogue.
// A point-and-click game: Pip, the clockmaker's apprentice, must wake the old
// grandfather clock before midnight. Three hotspots, two inventory objects,
// one small chain of story puzzles (oil the gears, find the bob, hang the bob).
export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 624; // top of the inventory strip; the scene floor ends here
export const STRIP_Y = 624; // inventory strip: 624..720
export const DIALOGUE = { x: 240, y: 528, width: 800, height: 84 };

export const PALETTE = {
  wallTop: '#3a2b4d',
  wallBottom: '#241a33',
  floorA: '#6b4a2f',
  floorB: '#5d3f27',
  rug: '#8e2f3c',
  rugTrim: '#d9a441',
  woodDark: '#4a2f1c',
  wood: '#7a5230',
  brass: '#d9a441',
  brassDark: '#9a6f24',
  clockFace: '#f3e6c8',
  moon: '#f6ead0',
  moonbeam: 'rgba(246, 234, 208, 0.10)',
  ink: '#241a33',
  paper: '#f3e6c8',
  pipCoat: '#2e6f6a',
  pipSkin: '#f0c297',
  pipHair: '#3b2a1e',
  glow: '#ffd97a',
};

// Hotspots the player can click. `walkTo` is where Pip stops to use them.
export const HOTSPOTS = [
  {
    id: 'clock',
    name: 'Grandfather clock',
    hint: 'stopped at two minutes to midnight',
    rect: { x: 150, y: 104, w: 186, h: 496 },
    walkTo: 396,
  },
  {
    id: 'window',
    name: 'Round window',
    hint: 'moonlight, and one stubborn moth',
    rect: { x: 548, y: 92, w: 184, h: 184 },
    walkTo: 640,
  },
  {
    id: 'chest',
    name: 'Brass chest',
    hint: 'locked — the keyhole is a tiny crescent',
    rect: { x: 892, y: 496, w: 216, h: 132 },
    walkTo: 856,
  },
];

// Inventory items. `bob` only appears after the chest is opened (it replaces `key`).
export const ITEMS = {
  key: { id: 'key', name: 'Brass key', blurb: 'Warm from Pip\u2019s pocket. Cut like a crescent moon.' },
  oil: { id: 'oil', name: 'Oil can', blurb: 'Grandma\u2019s oil can. Smells of lavender and machine oil.' },
  bob: { id: 'bob', name: 'Brass bob', blurb: 'The clock\u2019s missing pendulum bob, wrapped in a handkerchief.' },
};

export const OBJECTIVES = [
  { id: 'oil', label: 'Oil the clock\u2019s gears' },
  { id: 'bob', label: 'Find the pendulum bob' },
  { id: 'hang', label: 'Hang the bob and wake the clock' },
];

// Pip's lines. `say` picks the first line whose `when` fits the world.
export const LINES = {
  intro: 'Pip: “Two minutes to midnight, and the old clock has stopped again. Grandma always said: a clock that sleeps past twelve forgets the whole year.”',
  clockStopped: 'Pip: “The hands haven\u2019t moved since supper. The gears are dry as old toast — this clock drinks oil, not wishes.”',
  clockOiled: 'Pip: “There — the gears sigh and turn again… but the pendulum hangs limp. Its brass bob is missing. Where would Grandma keep a bob?”',
  clockDone: 'Pip: “Listen! Tick… tock… tick… tock. It remembers. It remembers everything.”',
  windowMoon: 'Pip: “The moon keeps the time the clock forgets. Grandma said the moonbeam falls on the chest at midnight — as if it were pointing.”',
  windowHint: 'Pip: “Moonlight on the brass chest… and the keyhole is a crescent, like the moon. My key is cut like a crescent too. Funny, that.”',
  chestLocked: 'Pip: “Locked tight. The keyhole is shaped like a tiny crescent moon. My brass key is cut just like that…”',
  chestOpen: 'Pip: “Inside, wrapped in Grandma\u2019s handkerchief: the clock\u2019s brass bob! She hid it here so the clock would wait for me.”',
  chestEmpty: 'Pip: “Empty now, except for the smell of lavender. The bob is where it belongs — on the clock.”',
  pipIdle: 'Pip: “Me? I\u2019m Pip, apprentice clockmaker, third of my name. The clock comes first — always first.”',
  pipOiled: 'Pip: “One step done. The gears turn, the pendulum waits. Find the bob, Pip. Think like Grandma.”',
  pipWon: 'Pip: “We did it. Midnight, and the whole attic is awake. Grandma would have laughed and said: told you so.”',
  wrongOilWindow: 'Pip: “Oil on the window? The moth would slip right off. No — the oil belongs in the clock.”',
  wrongOilChest: 'Pip: “Oil the chest? It\u2019s already shiny. Save the oil for the gears.”',
  wrongKeyClock: 'Pip: “The clock has no keyhole — it has a door, and the door is already open. It needs oil, not keys.”',
  wrongKeyWindow: 'Pip: “Unlock the moon? Even Grandma couldn\u2019t manage that one.”',
  wrongBobWindow: 'Pip: “The bob belongs on the clock\u2019s pendulum, not on the window sill.”',
  wrongBobChest: 'Pip: “Put the bob back in the chest? That\u2019s where it was hiding. It belongs on the clock now.”',
  useKeyFirst: 'Pip: “The key turns… click! It\u2019s open!”',
  hangBob: 'Pip: “Up it goes — hook, rod, bob… and… there! The pendulum swings!”',
  win: 'The clock strikes twelve — and the whole attic wakes up.',
};

export const WIN_SUB = 'Pip did it: the gears turn, the moon keeps time, and the year is saved. Click anywhere to play again.';

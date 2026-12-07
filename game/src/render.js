// Painting the attic: every backdrop, character and panel is drawn with canvas
// shapes — no image files, no network. The scene is one 1280x720 canvas.
import { DIALOGUE, FLOOR_Y, HOTSPOTS, PALETTE, VIEW } from './config.js';
import { inventory, objectives, SCREEN_TITLE, SCREEN_WIN } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxWidth, lineHeight) {
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
  return cy;
}

/** The painted attic: wall, floor, rug, desk, window, clock, chest. */
function drawRoom(ctx, world, t) {
  const { width, height } = VIEW;
  // wall
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, FLOOR_Y);
  // wallpaper diamonds
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.10)';
  ctx.lineWidth = 1;
  for (let y = 30; y < 420; y += 56) {
    for (let x = (y % 112 === 30 ? 28 : 84); x < width; x += 112) {
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 12, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
  // wainscot
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 430, width, 8);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 438, width, 186);
  // floor boards
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.floorA : PALETTE.floorB;
    ctx.fillRect(0, 438 + i * 31, width, 31);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 438 + i * 31, width, 2);
  }
  // rug
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 600, 330, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 600, 300, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 600, 120, 16, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawWindow(ctx, world, t);
  drawClock(ctx, world, t);
  drawDesk(ctx, world, t);
  drawChest(ctx, world, t);
  drawMotes(ctx, world, t);
}

function drawWindow(ctx, world, t) {
  const cx = 640;
  const cy = 184;
  // moonbeam spilling onto the floor
  ctx.fillStyle = PALETTE.moonbeam;
  ctx.beginPath();
  ctx.moveTo(cx - 70, cy + 60);
  ctx.lineTo(cx + 70, cy + 60);
  ctx.lineTo(cx + 190, FLOOR_Y - 40);
  ctx.lineTo(cx - 190, FLOOR_Y - 40);
  ctx.closePath();
  ctx.fill();
  // frame
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1430';
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fill();
  // night sky + stars
  ctx.fillStyle = '#14102e';
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  const stars = [[600, 130], [668, 118], [690, 160], [590, 175], [648, 226], [700, 210]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.7;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon
  const moon = ctx.createRadialGradient(cx + 22, cy - 18, 4, cx + 22, cy - 18, 42);
  moon.addColorStop(0, '#fff8e2');
  moon.addColorStop(1, PALETTE.moon);
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(cx + 22, cy - 18, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 170, 130, 0.55)';
  ctx.beginPath();
  ctx.arc(cx + 12, cy - 26, 6, 0, Math.PI * 2);
  ctx.arc(cx + 32, cy - 6, 4, 0, Math.PI * 2);
  ctx.fill();
  // crossbars
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 86, cy);
  ctx.lineTo(cx + 86, cy);
  ctx.moveTo(cx, cy - 86);
  ctx.lineTo(cx, cy + 86);
  ctx.stroke();
  // the stubborn moth, circling the moon
  const mx = cx + 22 + Math.cos(world.mothAngle) * 52;
  const my = cy - 18 + Math.sin(world.mothAngle) * 40;
  ctx.fillStyle = '#d8c9a8';
  ctx.beginPath();
  ctx.ellipse(mx, my, 7, 4, Math.sin(world.mothAngle), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8c9a8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mx, my - 3);
  ctx.lineTo(mx - 4, my - 9);
  ctx.moveTo(mx, my - 3);
  ctx.lineTo(mx + 4, my - 9);
  ctx.stroke();
}

function drawClock(ctx, world, t) {
  const x = 150;
  const y = 104;
  // cabinet
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x - 8, y - 12, 202, 512, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x, y, 186, 496, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, x + 10, y + 10, 166, 476, 6);
  ctx.stroke();
  // face
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(x + 93, y + 92, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 93, y + 92, 66, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const dot = i % 3 === 0 ? 5 : 3;
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(x + 93 + Math.cos(a) * 54, y + 92 + Math.sin(a) * 54, dot, 0, Math.PI * 2);
    ctx.fill();
  }
  // hands: stopped at 11:58 until the clock wakes, then ticking to twelve
  const face = { x: x + 93, y: y + 92 };
  const minuteAngle = world.won ? -Math.PI / 2 + (t % 60) * 0.02 : -Math.PI / 2 - 0.21;
  const hourAngle = world.won ? -Math.PI / 2 + 0.05 : -Math.PI / 2 - 0.52;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(face.x, face.y);
  ctx.lineTo(face.x + Math.cos(hourAngle) * 34, face.y + Math.sin(hourAngle) * 34);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(face.x, face.y);
  ctx.lineTo(face.x + Math.cos(minuteAngle) * 52, face.y + Math.sin(minuteAngle) * 52);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(face.x, face.y, 6, 0, Math.PI * 2);
  ctx.fill();
  // glass door over the pendulum
  ctx.fillStyle = 'rgba(20, 14, 40, 0.55)';
  rr(ctx, x + 28, y + 190, 130, 280, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, x + 28, y + 190, 130, 280, 6);
  ctx.stroke();
  // pendulum: still until oiled, swinging after, with the bob once hung
  const pivot = { x: x + 93, y: y + 210 };
  const swing = world.oiled ? Math.sin(t * 2.4) * 0.28 : 0;
  const rodLen = 190;
  const bobX = pivot.x + Math.sin(swing) * rodLen;
  const bobY = pivot.y + Math.cos(swing) * rodLen;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pivot.x, pivot.y);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();
  if (world.bobHung || world.won) {
    const bob = ctx.createRadialGradient(bobX - 6, bobY - 8, 2, bobX, bobY, 24);
    bob.addColorStop(0, '#ffe9a8');
    bob.addColorStop(1, PALETTE.brassDark);
    ctx.fillStyle = bob;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // empty hook, waiting for its bob
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 8, 0, Math.PI * 1.5);
    ctx.stroke();
  }
  // base
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y + 486, 202, 14);
  // midnight glow when the clock wakes
  if (world.won) {
    ctx.fillStyle = 'rgba(255, 217, 122, 0.18)';
    ctx.beginPath();
    ctx.arc(face.x, face.y, 110, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesk(ctx, world, t) {
  // a small work desk with gears and papers — scenery, not a hotspot
  const x = 380;
  const y = 500;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, y, 180, 12);
  ctx.fillRect(x + 10, y + 12, 12, 108);
  ctx.fillRect(x + 158, y + 12, 12, 108);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 6, y - 8, 192, 12);
  // scattered papers
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(x + 40, y - 22);
  ctx.rotate(-0.08);
  ctx.fillRect(0, 0, 70, 44);
  ctx.restore();
  ctx.save();
  ctx.translate(x + 100, y - 20);
  ctx.rotate(0.12);
  ctx.fillRect(0, 0, 60, 40);
  ctx.restore();
  ctx.strokeStyle = 'rgba(36, 26, 51, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 48, y - 12 + i * 8);
    ctx.lineTo(x + 96, y - 12 + i * 8);
    ctx.stroke();
  }
  // loose gears
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  for (const [gx, gy, gr] of [[x + 130, y - 30, 12], [x + 152, y - 24, 8]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  // candle with a living flame
  const flick = Math.sin(t * 9) * 1.5 + Math.sin(t * 23) * 0.8;
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(x + 22, y - 44, 10, 36);
  ctx.fillStyle = 'rgba(255, 190, 90, 0.25)';
  ctx.beginPath();
  ctx.arc(x + 27, y - 54, 16 + flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.ellipse(x + 27, y - 54, 5, 9 + flick, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawChest(ctx, world, t) {
  const x = 892;
  const y = 496;
  const open = world.chestOpen;
  // body
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x, y + 34, 216, 98, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x + 6, y + 40, 204, 86, 6);
  ctx.fill();
  // brass bands
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 28, y + 34, 14, 98);
  ctx.fillRect(x + 174, y + 34, 14, 98);
  // lid: closed it caps the chest; open it is the thin strip seen edge-on above
  // the opening (a front view foreshortens a lid swung back on its hinge)
  if (open) {
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, x + 6, y + 2, 204, 22, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 34, y + 2, 14, 22);
    ctx.fillRect(x + 168, y + 2, 14, 22);
  } else {
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, x, y, 216, 40, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 28, y, 14, 40);
    ctx.fillRect(x + 174, y, 14, 40);
  }
  if (open) {
    // warm glow from inside + the handkerchief where the bob was
    ctx.fillStyle = 'rgba(255, 217, 122, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 108, y + 34, 80, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!world.bobHung) {
      ctx.fillStyle = '#e8d8f0';
      ctx.beginPath();
      ctx.moveTo(x + 88, y + 30);
      ctx.lineTo(x + 128, y + 30);
      ctx.lineTo(x + 118, y + 44);
      ctx.lineTo(x + 98, y + 44);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // crescent keyhole
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(x + 108, y + 66, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.wood;
    ctx.beginPath();
    ctx.arc(x + 111, y + 64, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 108, y + 66, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMotes(ctx, world, t) {
  ctx.fillStyle = 'rgba(246, 234, 208, 0.5)';
  for (const m of world.motes) {
    const y = m.y + Math.sin(t * m.speed + m.phase) * 8;
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * m.speed * 2 + m.phase);
    ctx.beginPath();
    ctx.arc(m.x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Pip, the apprentice: round cap, teal coat, apron — readable by silhouette. */
function drawPip(ctx, world, t) {
  const x = world.pipX;
  const bob = world.walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 2) * 1.5;
  const groundY = 600;
  const y = groundY - bob;
  const f = world.pipFacing;
  ctx.save();
  ctx.translate(x, y);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(0, groundY - y + 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const step = world.walking ? Math.sin(t * 10) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.lineTo(-8 - step, 0);
  ctx.moveTo(8, -58);
  ctx.lineTo(8 + step, 0);
  ctx.stroke();
  // coat
  ctx.fillStyle = PALETTE.pipCoat;
  rr(ctx, -24, -118, 48, 66, 12);
  ctx.fill();
  // apron
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, -16, -104, 32, 52, 6);
  ctx.fill();
  // arms
  ctx.strokeStyle = PALETTE.pipCoat;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-20, -108);
  ctx.lineTo(-30, -70 + (world.walking ? Math.sin(t * 10) * 6 : 0));
  ctx.moveTo(20, -108);
  ctx.lineTo(30, -70 - (world.walking ? Math.sin(t * 10) * 6 : 0));
  ctx.stroke();
  // head
  ctx.fillStyle = PALETTE.pipSkin;
  ctx.beginPath();
  ctx.arc(0, -138, 20, 0, Math.PI * 2);
  ctx.fill();
  // cap
  ctx.fillStyle = PALETTE.pipCoat;
  ctx.beginPath();
  ctx.arc(0, -142, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-21, -146, 42, 6);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-21 + (f === 1 ? 24 : 0), -148, 18, 5);
  // face: one eye, a smile — simple and readable at small size
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(6 * f, -138, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(4 * f, -130, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** Hotspot glow, label and the keyboard focus ring (play screen only). */
function drawHotspotHints(ctx, world) {
  if (world.screen === SCREEN_TITLE || world.screen === SCREEN_WIN) return;
  const active = world.hover ?? HOTSPOTS[world.focusIndex]?.id;
  if (!active) return;
  const h = HOTSPOTS.find((s) => s.id === active);
  if (!h) return;
  const r = h.rect;
  ctx.save();
  ctx.strokeStyle = PALETTE.glow;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.globalAlpha = 0.85;
  rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  // label above the hotspot, kept clear of the objectives panel top-left
  const label = `${h.name} — ${h.hint}`;
  ctx.font = '15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const lx = Math.max(8, Math.min(VIEW.width - w - 8, r.x + r.w / 2 - w / 2));
  let ly = Math.max(8, r.y - 34);
  if (lx < 280 && ly < 132) ly = 132;
  ctx.fillStyle = 'rgba(20, 14, 40, 0.88)';
  rr(ctx, lx, ly, w, 26, 8);
  ctx.fill();
  text(ctx, label, lx + 12, ly + 18, '15px Georgia, serif', PALETTE.paper);
  ctx.restore();
}

/** The dialogue box, above the inventory strip. */
function drawDialogue(ctx, world) {
  if (!world.dialogue) return;
  const d = DIALOGUE;
  ctx.fillStyle = 'rgba(20, 14, 40, 0.92)';
  rr(ctx, d.x, d.y, d.width, d.height, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, d.x, d.y, d.width, d.height, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, world.dialogue, d.x + 20, d.y + 26, d.width - 40, 22);
}

/** The inventory strip: two objects, the selected one lifted and glowing. */
function drawInventory(ctx, world) {
  ctx.fillStyle = '#1b1430';
  ctx.fillRect(0, 624, VIEW.width, 96);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 624, VIEW.width, 4);
  text(ctx, 'Pip\u2019s pockets', 16, 678, 'bold 13px Georgia, serif', PALETTE.brass);
  const items = inventory(world);
  items.forEach((item, i) => {
    const sx = 200 + i * 120;
    const sy = 636;
    const selected = world.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.30)' : 'rgba(243, 230, 200, 0.08)';
    rr(ctx, sx, sy, 104, 72, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.glow : 'rgba(243, 230, 200, 0.35)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, sy, 104, 72, 10);
    ctx.stroke();
    drawItemIcon(ctx, item.id, sx + 52, sy + 26);
    text(ctx, item.name, sx + 52, sy + 62, '13px Georgia, serif', PALETTE.paper, 'center');
  });
  // key hints on the right
  text(ctx, 'Click a hotspot to walk there · 1/2 pick a pocket item · Tab hops between hotspots · Enter uses it · M mutes', 1280 - 60, 652, '12px Georgia, serif', 'rgba(243,230,200,0.55)', 'right');
  text(ctx, 'Esc puts the item away · R starts over', 1280 - 60, 672, '12px Georgia, serif', 'rgba(243,230,200,0.55)', 'right');
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 8);
    ctx.moveTo(24, 0);
    ctx.lineTo(24, 8);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, -16, -6, 26, 20, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(24, -12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(-20, -12, 8, 8);
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(26, -14, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'bob') {
    const g = ctx.createRadialGradient(-4, -6, 2, 0, 0, 16);
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(1, PALETTE.brassDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** The journal: what Pip still has to do, top-left. */
function drawObjectives(ctx, world) {
  const list = objectives(world);
  ctx.fillStyle = 'rgba(20, 14, 40, 0.78)';
  rr(ctx, 16, 16, 250, 30 + list.length * 24, 10);
  ctx.fill();
  text(ctx, 'Before midnight — wake the clock', 30, 40, 'bold 14px Georgia, serif', PALETTE.brass);
  list.forEach((o, i) => {
    const y = 62 + i * 24;
    ctx.strokeStyle = o.done ? PALETTE.brass : 'rgba(243,230,200,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(30, y - 4, 7, 0, Math.PI * 2);
    ctx.stroke();
    if (o.done) {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(30, y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, o.label, 46, y, '14px Georgia, serif', o.done ? 'rgba(243,230,200,0.55)' : PALETTE.paper);
  });
}

/** Title screen over the attic. */
function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 14, 40, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
  text(ctx, 'The Clockmaker\u2019s Attic', 640, 210, 'bold 56px Georgia, serif', PALETTE.paper, 'center');
  text(ctx, 'a point-and-click tale in one room', 640, 248, 'italic 20px Georgia, serif', PALETTE.brass, 'center');
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, 520, 292, 240, 48, 10);
  ctx.fill();
  text(ctx, 'Click to begin', 640, 324, 'bold 20px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, 'Pip must wake the old clock before midnight — oil its gears,', 640, 392, '16px Georgia, serif', PALETTE.paper, 'center');
  text(ctx, 'find the missing pendulum bob, and hang it where it belongs.', 640, 416, '16px Georgia, serif', PALETTE.paper, 'center');
}

/** Win screen: midnight, the clock striking, the attic awake. */
function drawWin(ctx, world, t) {
  ctx.fillStyle = 'rgba(20, 14, 40, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
  // rising light motes
  for (let i = 0; i < 40; i += 1) {
    const mx = ((i * 173) % 1280);
    const my = 620 - ((t * 30 + i * 47) % 620);
    ctx.fillStyle = `rgba(255, 217, 122, ${0.25 + 0.35 * Math.abs(Math.sin(t + i))})`;
    ctx.beginPath();
    ctx.arc(mx, my, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'The clock strikes twelve!', 640, 190, 'bold 52px Georgia, serif', '#ffe9a8', 'center');
  text(ctx, 'Tick… tock… tick… tock. The whole attic wakes up.', 640, 232, 'italic 20px Georgia, serif', PALETTE.paper, 'center');
  text(ctx, 'Pip did it — the gears turn, the moon keeps time, and the year is saved.', 640, 268, '18px Georgia, serif', PALETTE.paper, 'center');
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, 520, 310, 240, 48, 10);
  ctx.fill();
  text(ctx, 'Click to play again', 640, 342, 'bold 18px Georgia, serif', PALETTE.ink, 'center');
}

/** Draw one frame. `t` is the scene clock (fixed in screenshot mode). */
export function render(ctx, world, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawRoom(ctx, world, t);
  if (world.screen !== SCREEN_TITLE) drawPip(ctx, world, t);
  drawHotspotHints(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  drawObjectives(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (world.screen === SCREEN_WIN) drawWin(ctx, world, t);
}

// Mouse + keyboard: hover labels, click to walk and act, Tab to hop hotspots,
// 1/2 to pick a pocket item, Enter to use the focused hotspot, Esc to put the
// item away, R to start over, M to mute.
import { HOTSPOTS } from './config.js';
import { click, hotspotAt, inventory, itemAt } from './world.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** Wire the canvas and keys to the world. `onSound(name)` plays a sound. */
export function bindInput(canvas, world, onSound) {
  const status = document.getElementById('status');

  function announce() {
    if (!status) return;
    const items = inventory(world).map((i) => i.name).join(', ');
    status.textContent = world.dialogue
      ? `${world.dialogue} Pockets: ${items}.`
      : `Pockets: ${items}.`;
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    const hotspot = hotspotAt(world, x, y);
    world.hover = hotspot ? hotspot.id : null;
    const item = itemAt(world, x, y);
    canvas.style.cursor = hotspot || item ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => {
    world.hover = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    const before = world.screen;
    click(world, x, y);
    if (world.sound) onSound(world.sound);
    if (world.screen !== before) announce();
    else if (world.dialogue) announce();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      world.focusIndex = (world.focusIndex + (event.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
      world.hover = HOTSPOTS[world.focusIndex].id;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const hotspot = HOTSPOTS[world.focusIndex];
      if (world.screen === 'title' || world.screen === 'win') {
        click(world, 640, 360);
      } else if (hotspot) {
        const before = world.dialogue;
        click(world, hotspot.rect.x + hotspot.rect.w / 2, hotspot.rect.y + hotspot.rect.h / 2);
        if (world.dialogue !== before) announce();
      }
      return;
    }
    if (event.key === 'Escape') {
      world.selected = null;
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const items = inventory(world);
      const item = items[Number(event.key) - 1];
      if (item) {
        world.selected = world.selected === item.id ? null : item.id;
        onSound('click');
      }
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (world.screen !== 'title') click(world, 640, 360);
    }
  });
}

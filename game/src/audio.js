// Synthesised sound, no audio files: WebAudio blips for clicks, oil, unlocks,
// talk and the midnight chime. M toggles mute; everything is created lazily
// on the first user gesture so browsers never block it.
let context = null;
let muted = false;

function ac() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  const ctx = ac();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ctx.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + at + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.05);
}

export function playSound(name) {
  if (muted) return;
  try {
    if (name === 'click') tone(660, 0, 0.07, 'triangle', 0.05);
    else if (name === 'step') tone(220, 0, 0.06, 'sine', 0.04);
    else if (name === 'talk') {
      tone(520, 0, 0.09, 'sine', 0.05);
      tone(640, 0.09, 0.09, 'sine', 0.05);
    } else if (name === 'oil') {
      tone(300, 0, 0.18, 'sine', 0.06);
      tone(420, 0.12, 0.18, 'sine', 0.05);
    } else if (name === 'unlock') {
      tone(880, 0, 0.08, 'square', 0.04);
      tone(1174, 0.09, 0.12, 'square', 0.04);
    } else if (name === 'chime') {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.16, 0.5, 'sine', 0.07));
      tone(1568, 0.85, 0.9, 'sine', 0.05);
    }
  } catch {
    // Audio is decoration; a blocked context never stops the game.
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function bindMuteKey() {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') toggleMute();
  });
}

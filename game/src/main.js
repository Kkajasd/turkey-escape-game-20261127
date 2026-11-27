// Gobble Dash — entry point. State machine (title -> play -> caught/escaped),
// fixed-step loop, screenshot mode (?shot=...) for deterministic captures.
import { CFG } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { drawTitle, drawWorld, drawEnd } from './render.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const sound = new Sound();
const input = new Input();

function playEvents(world) {
  for (const ev of world.events) {
    if (ev === 'jump') sound.jump();
    else if (ev === 'pickup') sound.pickup(false);
    else if (ev === 'golden') sound.pickup(true);
    else if (ev === 'hit') sound.hit();
    else if (ev === 'win') sound.win();
    else if (ev === 'lose') sound.lose();
    else if (ev === 'thud') sound.tone(120, 0.08, 'sine', 0.06, 60);
  }
  world.events.length = 0;
}

// --- Screenshot mode: one deterministic frame, no loop, no audio. ---
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || '1');
  const { world, phase } = shotState(shot, seed);
  if (phase === 'title') drawTitle(ctx, world);
  else if (phase === 'end') drawEnd(ctx, world);
  else drawWorld(ctx, world);
  document.title = `shot:${shot}`;
} else {
  // --- Normal play. ---
  let world = createWorld((Date.now() % 2147483647) || 1);
  let phase = 'title';
  let last = performance.now();

  input.onPress = (action) => {
    if (action === 'mute') {
      sound.toggleMute();
      return;
    }
    if (action === 'pause' && phase === 'play') {
      phase = 'paused';
      return;
    }
    if (action === 'pause' && phase === 'paused') {
      phase = 'play';
      return;
    }
    if ((phase === 'title' || phase === 'end') && (action === 'jump' || action === 'confirm')) {
      world = createWorld((Date.now() % 2147483647) || 1);
      phase = 'play';
      sound.gobble();
    }
  };

  function frame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;
    if (phase === 'title') {
      world.time += dt;
      drawTitle(ctx, world);
    } else if (phase === 'play') {
      stepWorld(world, input, dt);
      playEvents(world);
      drawWorld(ctx, world);
      if (world.over) phase = 'end';
    } else if (phase === 'paused') {
      drawWorld(ctx, world);
      ctx.fillStyle = 'rgba(20, 8, 32, 0.6)';
      ctx.fillRect(0, 0, CFG.W, CFG.H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff4d6';
      ctx.font = 'bold 48px system-ui, sans-serif';
      ctx.fillText('PAUSED', CFG.W / 2, CFG.H / 2);
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText('Press P to resume', CFG.W / 2, CFG.H / 2 + 40);
    } else {
      drawEnd(ctx, world);
    }
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

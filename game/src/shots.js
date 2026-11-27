// Deterministic screenshot scenes: ?shot=start|play|chase|end&seed=N renders one
// fixed moment of the game with no animation loop, so the screenshots are real
// renders of the game's own code and byte-stable across runs.
import { createWorld, stepWorld } from './world.js';
import { CFG } from './config.js';

// A no-op input: nothing held, nothing pressed.
const IDLE = { is: () => false, wasPressed: () => false };

export function shotState(name, seed) {
  const world = createWorld(seed);
  if (name === 'start') {
    // Title screen: turkey idle on the farm, a little scenery pre-spawned.
    world.scenery.push(
      { kind: 'pumpkin', x: 700, s: 1.1, v: 0 },
      { kind: 'tree', x: 120, s: 1.0, v: 0 },
      { kind: 'fence', x: 520, s: 1.0, v: 0 },
    );
    world.time = 0.4; // blink phase where "Press SPACE to run" shows
    return { world, phase: 'title' };
  }
  if (name === 'play') {
    // Mid-run: jump over a hay bale with corn above it, farmer in pursuit.
    for (let i = 0; i < 60 * 5; i++) stepWorld(world, IDLE, 1 / 60);
    world.over = null;
    world.hearts = 3;
    world.farmerGap = 200;
    world.turkey.y = CFG.GROUND_Y - CFG.STAND_H - 90;
    world.turkey.vy = -300;
    world.turkey.onGround = false;
    return { world, phase: 'play' };
  }
  if (name === 'chase') {
    // Danger moment: farmer close behind, a knife telegraphed, oven ahead.
    for (let i = 0; i < 60 * 9; i++) stepWorld(world, IDLE, 1 / 60);
    world.over = null;
    world.farmerGap = 55;
    world.hearts = 1;
    world.knives.push({ x: world.turkey.x + 150, y: -40, vy: 600, warn: 0.4, landed: false });
    world.obstacles.push({ type: 'oven', x: world.turkey.x + 320, w: 86, h: 72, passed: false });
    return { world, phase: 'play' };
  }
  // end: the farmer catches the turkey.
  for (let i = 0; i < 60 * 6; i++) stepWorld(world, IDLE, 1 / 60);
  world.hearts = 0;
  world.farmerGap = 0;
  world.over = 'caught';
  return { world, phase: 'end' };
}

export const SHOTS = [
  { name: '1-start.jpg', query: '?shot=start&seed=1' },
  { name: '2-play.jpg', query: '?shot=play&seed=1' },
  { name: '3-chase.jpg', query: '?shot=chase&seed=1' },
  { name: '4-end.jpg', query: '?shot=end&seed=1' },
];

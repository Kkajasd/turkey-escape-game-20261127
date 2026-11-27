// Gobble Dash — world simulation: the turkey, the farmer, obstacles, pickups and
// the chase. Pure logic, no drawing and no DOM: render.js draws what this builds.
import { CFG } from './config.js';
import { mulberry32, range, pick, chance } from './random.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    seed,
    time: 0,
    distance: 0,
    score: 0,
    speed: CFG.BASE_SPEED,
    hearts: CFG.HEARTS,
    farmerGap: CFG.FARMER_START_GAP,
    turkey: {
      x: CFG.TURKEY_X,
      y: CFG.GROUND_Y - CFG.STAND_H,
      vy: 0,
      onGround: true,
      ducking: false,
      runPhase: 0,
      stumble: 0,
    },
    obstacles: [],
    pickups: [],
    knives: [],
    scenery: [],
    nextSpawn: 420,
    nextScenery: 0,
    events: [],
    over: null, // 'caught' | 'escaped'
    flashes: 0,
  };
}

function spawnScenery(world) {
  const { rng } = world;
  const kind = pick(rng, ['pumpkin', 'tree', 'fence', 'rock', 'cornstalk']);
  world.scenery.push({ kind, x: CFG.W + range(rng, 0, 120), s: range(rng, 0.8, 1.25), v: range(rng, -2, 2) });
}

function spawnObstacle(world) {
  const { rng, distance } = world;
  const d = distance;
  const roll = rng();
  let type = 'hay';
  if (d > 120 && roll < 0.22) type = 'fence';
  else if (d > 220 && roll < 0.42) type = 'oven';
  else if (d > 320 && roll < 0.55) type = 'knife';
  const x = CFG.W + 80;
  if (type === 'knife') {
    world.knives.push({
      x: x + range(rng, 0, 260),
      y: -40,
      vy: range(rng, 520, 720),
      warn: 0.55,
      landed: false,
    });
    // A knife always travels with a hay bale or fence so the jump matters too.
    if (chance(rng, 0.6)) {
      world.obstacles.push({ type: 'hay', x, w: 74, h: 62, passed: false });
    }
    return;
  }
  const dims = { hay: [74, 62], fence: [54, 50], oven: [86, 72] }[type];
  world.obstacles.push({ type, x, w: dims[0], h: dims[1], passed: false });
  // Corn trail over / behind an obstacle rewards the jump.
  const n = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    const cx = x + 30 + i * 34;
    const golden = chance(rng, 0.12);
    world.pickups.push({
      x: cx,
      y: CFG.GROUND_Y - (type === 'oven' ? 150 : 120) - i * 8,
      kind: golden ? 'golden' : 'corn',
      bob: rng() * Math.PI * 2,
      taken: false,
    });
  }
}

function spawnCornLine(world) {
  const { rng } = world;
  const x = CFG.W + range(rng, 40, 200);
  const n = 3 + Math.floor(rng() * 3);
  const y = CFG.GROUND_Y - range(rng, 60, 110);
  for (let i = 0; i < n; i++) {
    world.pickups.push({ x: x + i * 36, y, kind: 'corn', bob: rng() * Math.PI * 2, taken: false });
  }
  if (chance(rng, 0.22)) {
    world.pickups.push({ x: x + n * 36 + 40, y: CFG.GROUND_Y - 130, kind: 'pumpkin', bob: 0, taken: false });
  }
}

function turkeyBox(world) {
  const t = world.turkey;
  const h = t.ducking ? CFG.DUCK_H : CFG.STAND_H;
  return { x: t.x - 26, y: t.y + (CFG.STAND_H - h), w: 52, h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function stepWorld(world, input, dt) {
  if (world.over) return;
  world.time += dt;
  const t = world.turkey;

  // Speed ramps with distance, and the farmer closes in when you stumble.
  world.speed = Math.min(CFG.MAX_SPEED, CFG.BASE_SPEED + (world.distance / 100) * CFG.SPEED_PER_100M);
  const scroll = world.speed * dt;
  world.distance += scroll / 24;

  // --- turkey movement ---
  t.ducking = input.is('duck') && t.onGround;
  if (input.is('left')) t.x = Math.max(CFG.TURKEY_MIN_X, t.x - CFG.MOVE_SPEED * dt);
  if (input.is('right')) t.x = Math.min(CFG.TURKEY_MAX_X, t.x + CFG.MOVE_SPEED * dt);
  if (input.wasPressed('jump') && t.onGround) {
    t.vy = -CFG.JUMP_V;
    t.onGround = false;
    world.events.push('jump');
  }
  if (!t.onGround) {
    t.vy += CFG.GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= CFG.GROUND_Y - CFG.STAND_H) {
      t.y = CFG.GROUND_Y - CFG.STAND_H;
      t.vy = 0;
      t.onGround = true;
    }
  }
  t.runPhase += dt * (t.onGround ? world.speed / 28 : 2);
  if (t.stumble > 0) t.stumble -= dt;

  // --- spawns ---
  world.nextSpawn -= scroll;
  if (world.nextSpawn <= 0) {
    if (chance(world.rng, 0.72)) spawnObstacle(world);
    else spawnCornLine(world);
    world.nextSpawn = range(world.rng, CFG.SPAWN_MIN_GAP, CFG.SPAWN_MAX_GAP);
  }
  world.nextScenery -= scroll;
  if (world.nextScenery <= 0) {
    spawnScenery(world);
    world.nextScenery = range(world.rng, 140, 320);
  }

  // --- move everything left ---
  for (const o of world.obstacles) o.x -= scroll;
  for (const p of world.pickups) p.x -= scroll;
  for (const s of world.scenery) s.x -= scroll * 0.55;
  for (const k of world.knives) {
    k.x -= scroll * 0.35;
    if (k.warn > 0) k.warn -= dt;
    else if (!k.landed) {
      k.y += k.vy * dt;
      if (k.y >= CFG.GROUND_Y - 8) {
        k.y = CFG.GROUND_Y - 8;
        k.landed = true;
        world.events.push('thud');
      }
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  world.pickups = world.pickups.filter((p) => p.x > -40 && !p.taken);
  world.scenery = world.scenery.filter((s) => s.x > -120);
  world.knives = world.knives.filter((k) => k.x > -60 && !(k.landed && world.time - (k.landTime ?? world.time) > 1.2));
  for (const k of world.knives) if (k.landed && k.landTime === undefined) k.landTime = world.time;

  // --- pickups ---
  const tb = turkeyBox(world);
  for (const p of world.pickups) {
    if (p.taken) continue;
    const pb = { x: p.x - 13, y: p.y - 13 + Math.sin(world.time * 3 + p.bob) * 3, w: 26, h: 26 };
    if (overlaps(tb, pb)) {
      p.taken = true;
      const pts = p.kind === 'golden' ? CFG.GOLDEN_SCORE : p.kind === 'pumpkin' ? CFG.PUMPKIN_SCORE : CFG.CORN_SCORE;
      world.score += pts;
      world.farmerGap = Math.min(320, world.farmerGap + CFG.FARMER_CORN_PUSH);
      world.events.push(p.kind === 'golden' ? 'golden' : 'pickup');
    }
  }

  // --- obstacle collisions ---
  for (const o of world.obstacles) {
    if (o.passed) continue;
    const ob = { x: o.x + 4, y: CFG.GROUND_Y - o.h, w: o.w - 8, h: o.h };
    if (overlaps(tb, ob)) {
      o.passed = true;
      world.hearts -= 1;
      world.farmerGap -= CFG.FARMER_STEP_BACK;
      t.stumble = 0.6;
      world.flashes = 0.25;
      world.events.push('hit');
      if (world.hearts <= 0 || world.farmerGap <= 0) {
        world.over = 'caught';
        world.events.push('lose');
      }
    } else if (o.x + o.w < t.x - 26) {
      o.passed = true;
      world.score += 5;
    }
  }

  // --- knife collisions ---
  for (const k of world.knives) {
    if (k.landed || k.warn > 0) continue;
    const kb = { x: k.x - 8, y: k.y - 10, w: 16, h: 56 };
    if (overlaps(tb, kb)) {
      k.landed = true;
      k.y = CFG.GROUND_Y - 8;
      world.hearts -= 1;
      world.farmerGap -= CFG.FARMER_STEP_BACK;
      t.stumble = 0.6;
      world.flashes = 0.25;
      world.events.push('hit');
      if (world.hearts <= 0 || world.farmerGap <= 0) {
        world.over = 'caught';
        world.events.push('lose');
      }
    }
  }

  if (world.flashes > 0) world.flashes -= dt;

  // --- win ---
  if (world.distance >= CFG.WIN_DISTANCE) {
    world.over = 'escaped';
    world.events.push('win');
  }
}

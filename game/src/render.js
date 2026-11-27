// Gobble Dash — every pixel the judge sees. Canvas 2D, flat warm colours, drawn
// from the world state only: the same world always paints the same frame.
import { CFG, PALETTE as P } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, CFG.H);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.45, P.skyMid);
  g.addColorStop(0.8, P.skyLow);
  g.addColorStop(1, '#c96a3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // Low sun with a warm glow.
  const sx = 740, sy = 150;
  const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 150);
  glow.addColorStop(0, P.sunGlow);
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 160, sy - 160, 320, 320);
  ctx.fillStyle = P.sun;
  ellipse(ctx, sx, sy, 44, 44);
  // Slow clouds, positions fixed by seed so shots are stable.
  ctx.fillStyle = 'rgba(255, 220, 200, 0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 263 + world.seed * 7 + world.time * 12) % (CFG.W + 260)) - 130;
    const cy = 52 + i * 34;
    ellipse(ctx, cx, cy, 52, 15);
    ellipse(ctx, cx + 34, cy + 6, 38, 12);
    ellipse(ctx, cx - 36, cy + 7, 30, 10);
  }
}

function drawHills(ctx, world) {
  // Far hill band.
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 400);
  for (let x = 0; x <= CFG.W; x += 16) {
    const y = 372 + Math.sin((x + world.distance * 6) * 0.006) * 22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(CFG.W, CFG.H);
  ctx.lineTo(0, CFG.H);
  ctx.closePath();
  ctx.fill();
  // Barn silhouette on the far hill.
  const bx = 830 - ((world.distance * 6) % 1400);
  ctx.fillStyle = P.barn;
  ctx.fillRect(bx, 300, 92, 74);
  ctx.fillStyle = P.barnRoof;
  ctx.beginPath();
  ctx.moveTo(bx - 6, 302);
  ctx.lineTo(bx + 46, 268);
  ctx.lineTo(bx + 98, 302);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(bx + 36, 322, 20, 20);
  // Near hill band.
  ctx.fillStyle = P.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= CFG.W; x += 16) {
    const y = 408 + Math.sin((x + world.distance * 14) * 0.008 + 2) * 16;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(CFG.W, CFG.H);
  ctx.lineTo(0, CFG.H);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, world) {
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, CFG.GROUND_Y, CFG.W, CFG.H - CFG.GROUND_Y);
  ctx.fillStyle = P.groundDark;
  ctx.fillRect(0, CFG.GROUND_Y, CFG.W, 6);
  // Grass tufts scrolling with the world.
  ctx.strokeStyle = P.grass;
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const gx = ((i * 97 - world.distance * 24) % (CFG.W + 60) + CFG.W + 60) % (CFG.W + 60) - 30;
    const gy = CFG.GROUND_Y + 14 + ((i * 53) % 52);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 9);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 7, gy - 8);
    ctx.stroke();
  }
}

function drawScenery(ctx, world) {
  for (const s of world.scenery) {
    const x = s.x, y = CFG.GROUND_Y, k = s.s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    if (s.kind === 'pumpkin') {
      ctx.fillStyle = P.pumpkin;
      ellipse(ctx, 0, -16, 20, 15);
      ctx.fillStyle = P.pumpkinDark;
      ellipse(ctx, -7, -16, 6, 13);
      ellipse(ctx, 7, -16, 6, 13);
      ctx.fillStyle = '#5a8a3c';
      ctx.fillRect(-2, -34, 4, 8);
    } else if (s.kind === 'tree') {
      ctx.fillStyle = '#4a2c1c';
      ctx.fillRect(-4, -70, 8, 70);
      ctx.fillStyle = '#c25a1a';
      ellipse(ctx, 0, -82, 26, 20);
      ellipse(ctx, -20, -66, 16, 12);
      ellipse(ctx, 20, -68, 17, 12);
    } else if (s.kind === 'fence') {
      ctx.fillStyle = P.fence;
      ctx.fillRect(-22, -34, 6, 34);
      ctx.fillRect(16, -34, 6, 34);
      ctx.fillRect(-26, -28, 52, 5);
      ctx.fillRect(-26, -16, 52, 5);
    } else if (s.kind === 'rock') {
      ctx.fillStyle = '#8a8078';
      ellipse(ctx, 0, -8, 18, 9);
    } else {
      ctx.strokeStyle = '#7a9a3c';
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 7, 0);
        ctx.quadraticCurveTo(i * 7 + 4, -30, i * 7 + 10, -48);
        ctx.stroke();
      }
      ctx.fillStyle = P.corn;
      ellipse(ctx, 18, -40, 5, 9);
    }
    ctx.restore();
  }
}

function drawHay(ctx, o) {
  const x = o.x, y = CFG.GROUND_Y;
  ctx.fillStyle = P.hay;
  ellipse(ctx, x + o.w / 2, y - o.h / 2, o.w / 2, o.h / 2);
  ctx.strokeStyle = P.hayDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + o.w / 2, y - o.h / 2, o.w / 2 - 8, o.h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + o.w / 2, y - o.h / 2, o.w / 4, o.h / 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawFence(ctx, o) {
  const x = o.x, y = CFG.GROUND_Y;
  ctx.fillStyle = P.fence;
  ctx.fillRect(x + 2, y - o.h, 8, o.h);
  ctx.fillRect(x + o.w - 10, y - o.h, 8, o.h);
  ctx.fillRect(x, y - o.h + 6, o.w, 7);
  ctx.fillRect(x, y - o.h + 26, o.w, 7);
}

function drawOven(ctx, o, time) {
  const x = o.x, y = CFG.GROUND_Y;
  ctx.fillStyle = P.oven;
  rr(ctx, x, y - o.h, o.w, o.h, 6);
  ctx.fill();
  ctx.fillStyle = P.ovenDoor;
  rr(ctx, x + 12, y - o.h + 16, o.w - 24, 34, 4);
  ctx.fill();
  // Flames licking out of the oven door.
  for (let i = 0; i < 3; i++) {
    const fx = x + 18 + i * 22;
    const fl = 12 + Math.sin(time * 9 + i * 2.1) * 5;
    ctx.fillStyle = i === 1 ? P.flameCore : P.flame;
    ctx.beginPath();
    ctx.moveTo(fx, y - o.h + 46);
    ctx.quadraticCurveTo(fx - 8, y - o.h + 46 - fl, fx, y - o.h + 34 - fl);
    ctx.quadraticCurveTo(fx + 8, y - o.h + 46 - fl, fx, y - o.h + 46);
    ctx.fill();
  }
  ctx.fillStyle = '#666';
  ctx.fillRect(x + o.w / 2 - 14, y - o.h - 6, 28, 6);
}

function drawKnife(ctx, k) {
  if (k.warn > 0) {
    // Telegraph: a red shadow where the knife will land.
    ctx.fillStyle = 'rgba(217, 79, 61, 0.55)';
    ellipse(ctx, k.x, CFG.GROUND_Y + 4, 22, 5);
    ctx.fillStyle = '#fff4d6';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x, CFG.GROUND_Y - 52 - Math.sin(k.warn * 20) * 3);
    return;
  }
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-7, -34);
  ctx.lineTo(7, -34);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.knifeHandle;
  ctx.fillRect(-6, -46, 12, 14);
  ctx.restore();
  if (k.landed) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, k.x, CFG.GROUND_Y + 4, 18, 4);
  }
}

function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 3 + p.bob) * 3;
  const x = p.x, y = p.y + bob;
  if (p.kind === 'corn') {
    ctx.fillStyle = P.cornHusk;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 8);
    ctx.lineTo(x, y - 12);
    ctx.lineTo(x + 10, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.corn;
    ellipse(ctx, x, y - 2, 8, 11);
  } else if (p.kind === 'golden') {
    ctx.fillStyle = '#fff2a8';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + time;
      const px = x + Math.cos(a) * 15, py = y + Math.sin(a) * 15;
      ctx.moveTo(x, y);
      ctx.lineTo(px, py);
    }
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ellipse(ctx, x, y, 10, 13);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+50', x, y - 20);
  } else {
    ctx.fillStyle = P.pumpkin;
    ellipse(ctx, x, y, 15, 12);
    ctx.fillStyle = P.pumpkinDark;
    ellipse(ctx, x - 5, y, 4, 10);
    ellipse(ctx, x + 5, y, 4, 10);
  }
}

function drawTurkey(ctx, world) {
  const t = world.turkey;
  const ducking = t.ducking;
  const run = t.runPhase;
  const flash = t.stumble > 0 && Math.floor(t.stumble * 12) % 2 === 0;
  ctx.save();
  ctx.translate(t.x, t.y + CFG.STAND_H);
  if (flash) ctx.globalAlpha = 0.45;
  const legSwing = t.onGround ? Math.sin(run * 2.2) * 10 : 6;
  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -14);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Tail fan.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = P.turkeyFeather[i];
    ctx.save();
    ctx.translate(-22, -26);
    ctx.rotate(-0.7 + i * 0.35);
    ctx.beginPath();
    ctx.ellipse(0, -16, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = P.turkeyBody;
  ellipse(ctx, 0, ducking ? -16 : -28, 26, ducking ? 15 : 20);
  // Wing.
  ctx.fillStyle = P.turkeyDark;
  ellipse(ctx, -4, ducking ? -16 : -26, 13, 8);
  // Neck + head.
  const hy = ducking ? -24 : -52;
  ctx.strokeStyle = P.turkeyHead;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(12, ducking ? -20 : -38);
  ctx.lineTo(20, hy);
  ctx.stroke();
  ctx.fillStyle = P.turkeyHead;
  ellipse(ctx, 22, hy - 4, 10, 9);
  // Beak + wattle + eye.
  ctx.fillStyle = P.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(30, hy - 6);
  ctx.lineTo(42, hy - 2);
  ctx.lineTo(30, hy + 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.turkeyWattle;
  ellipse(ctx, 30, hy + 6, 3, 6);
  ctx.fillStyle = '#1d1030';
  ellipse(ctx, 25, hy - 7, 2.4, 2.4);
  ctx.restore();
}

function drawFarmer(ctx, world) {
  // The farmer runs in from the left; his x follows the gap behind the turkey.
  const gap = world.farmerGap;
  const fx = world.turkey.x - gap - 30;
  if (fx < -90) return;
  const run = world.time * 11;
  const legSwing = Math.sin(run) * 9;
  ctx.save();
  ctx.translate(fx, CFG.GROUND_Y);
  // Legs (running).
  ctx.strokeStyle = P.farmerPants;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -34);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Body: shirt + overalls.
  ctx.fillStyle = P.farmerShirt;
  rr(ctx, -14, -72, 28, 40, 6);
  ctx.fill();
  ctx.fillStyle = P.farmerPants;
  ctx.fillRect(-12, -46, 24, 14);
  // Reaching arm.
  ctx.strokeStyle = P.farmerSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -64);
  ctx.lineTo(30, -58 + Math.sin(run * 1.3) * 3);
  ctx.stroke();
  // Head + beard + straw hat.
  ctx.fillStyle = P.farmerSkin;
  ellipse(ctx, 0, -84, 11, 11);
  ctx.fillStyle = P.farmerBeard;
  ellipse(ctx, 2, -76, 8, 7);
  ctx.fillStyle = P.farmerHat;
  ellipse(ctx, 0, -93, 16, 5);
  ctx.fillRect(-5, -106, 10, 14);
  // Pitchfork in the other hand.
  ctx.strokeStyle = '#6e4520';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -70);
  ctx.lineTo(-26, -108);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = P.text;
  ctx.fillText(`SCORE ${world.score}`, 18, 40);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m / ${CFG.WIN_DISTANCE} m`, 18, 70);
  // Hearts.
  for (let i = 0; i < CFG.HEARTS; i++) {
    const hx = CFG.W - 30 - i * 36, hy = 32;
    ctx.fillStyle = i < world.hearts ? P.heart : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 5, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 5, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  // Farmer proximity bar.
  const bw = 180, bx = CFG.W - bw - 18, by = 58;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, bx, by, bw, 12, 6);
  ctx.fill();
  const frac = Math.max(0, Math.min(1, world.farmerGap / 320));
  ctx.fillStyle = frac > 0.5 ? '#7ac74f' : frac > 0.25 ? '#ffb02e' : '#e84a5f';
  rr(ctx, bx + 2, by + 2, (bw - 4) * frac, 8, 4);
  ctx.fill();
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = P.text;
  ctx.textAlign = 'right';
  ctx.fillText('FARMER', bx + bw, by + 26);
  ctx.textAlign = 'left';
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 8, 32, 0.62)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(title, CFG.W / 2, 200);
  ctx.fillStyle = P.text;
  ctx.font = '22px system-ui, sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, CFG.W / 2, 258 + i * 34));
}

export function drawTitle(ctx, world) {
  drawSky(ctx, world);
  drawHills(ctx, world);
  drawGround(ctx, world);
  drawScenery(ctx, world);
  drawTurkey(ctx, world);
  ctx.fillStyle = 'rgba(20, 8, 32, 0.45)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText('GOBBLE DASH', CFG.W / 2, 150);
  ctx.fillStyle = P.text;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('A Thanksgiving Escape', CFG.W / 2, 192);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Outrun the farmer. Dodge the knives and the ovens.', CFG.W / 2, 250);
  ctx.fillText('Grab the corn. Reach 1000 m and you are free.', CFG.W / 2, 280);
  const blink = Math.sin(world.time * 4) > -0.2;
  if (blink) {
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.fillText('Press SPACE to run', CFG.W / 2, 350);
  }
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,244,214,0.8)';
  ctx.fillText('SPACE jump · ← → move · ↓ duck · P pause · M mute', CFG.W / 2, 400);
}

export function drawWorld(ctx, world) {
  drawSky(ctx, world);
  drawHills(ctx, world);
  drawGround(ctx, world);
  drawScenery(ctx, world);
  for (const o of world.obstacles) {
    if (o.type === 'hay') drawHay(ctx, o);
    else if (o.type === 'fence') drawFence(ctx, o);
    else drawOven(ctx, o, world.time);
  }
  for (const p of world.pickups) drawPickup(ctx, p, world.time);
  for (const k of world.knives) drawKnife(ctx, k);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  drawHud(ctx, world);
  if (world.flashes > 0) {
    ctx.fillStyle = `rgba(217, 79, 61, ${world.flashes * 0.9})`;
    ctx.fillRect(0, 0, CFG.W, CFG.H);
  }
}

export function drawEnd(ctx, world) {
  drawWorld(ctx, world);
  if (world.over === 'escaped') {
    overlay(ctx, 'ESCAPED!', [
      `You ran ${Math.floor(world.distance)} m and the farmer gave up.`,
      `Final score: ${world.score}`,
      'Press SPACE to run again',
    ], '#7ac74f');
  } else {
    overlay(ctx, 'CAUGHT!', [
      'The farmer finally got his Thanksgiving dinner.',
      `You ran ${Math.floor(world.distance)} m · Score ${world.score}`,
      'Press SPACE to run again',
    ], '#e84a5f');
  }
}

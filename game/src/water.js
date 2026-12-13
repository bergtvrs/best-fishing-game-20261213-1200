// The sea itself: a dusk gradient sky that walks from morning to sunset as
// the day clock runs, layered translucent water with moving wave crests,
// sun glitter, distant islands, and the shadow-fish that cruise under the
// surface and drift toward your bobber before a bite.

import { VIEW } from './config.js';
import { makeRng, range } from './random.js';

// Sky stops keyed by hour: [hour, top, mid, low, sunColor, sunY fraction]
const SKY = [
  [6,  '#7ec8e3', '#bfe8f5', '#fff2cf', '#fff7ae', 0.30],
  [10, '#4aa3df', '#8fd0f2', '#e8f7ff', '#fffbe0', 0.12],
  [15, '#5b8fd6', '#a8c8ee', '#ffe9c4', '#ffe9a8', 0.28],
  [17.5, '#7a5ea8', '#e88ca0', '#ffb36b', '#ffd94d', 0.52],
  [19, '#3d2c63', '#b84a6e', '#ff8c42', '#ff9e2c', 0.72],
];

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

export function skyAt(hour) {
  let i = 0;
  while (i < SKY.length - 2 && hour > SKY[i + 1][0]) i++;
  const [h0, ...a] = SKY[i];
  const [h1, ...b] = SKY[i + 1];
  const t = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0)));
  return {
    top: lerpColor(a[0], b[0], t), mid: lerpColor(a[1], b[1], t),
    low: lerpColor(a[2], b[2], t), sun: lerpColor(a[3], b[3], t),
    sunY: a[4] + (b[4] - a[4]) * t,
  };
}

export function drawSky(ctx, hour, weather, t) {
  const sky = skyAt(hour);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon);
  g.addColorStop(0, sky.top); g.addColorStop(0.62, sky.mid); g.addColorStop(1, sky.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.horizon);

  // Sun disc + halo, sinking toward the horizon as the day ends.
  const sunX = 880, sunY = 70 + sky.sunY * (VIEW.horizon - 130);
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,220,130,0.85)');
  halo.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();

  // Drifting clouds; heavier and greyer when the weather turns.
  const rng = makeRng(77);
  ctx.fillStyle = weather === 'hujan' ? 'rgba(70,80,105,0.75)' : 'rgba(255,255,255,0.72)';
  for (let i = 0; i < 9; i++) {
    const cx = ((rng() * 1400 + t * (4 + i)) % 1450) - 80;
    const cy = 40 + rng() * 190;
    const s = 0.7 + rng() * 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44 * s, cy + 6 * s, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48 * s, cy + 8 * s, 46 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds heading home across the dusk.
  ctx.strokeStyle = 'rgba(40,30,60,0.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 190 + t * 26) % 1420) - 70;
    const by = 92 + (i % 3) * 34 + Math.sin(t * 2 + i) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  // Island silhouettes on the horizon, two depths.
  drawIsland(ctx, 90, VIEW.horizon, 330, 66, 'rgba(74,64,120,0.55)');
  drawIsland(ctx, 1010, VIEW.horizon, 420, 92, 'rgba(52,44,96,0.7)');
  drawIsland(ctx, 560, VIEW.horizon, 240, 40, 'rgba(96,80,140,0.4)');
}

function drawIsland(ctx, x, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.quadraticCurveTo(x - w * 0.22, baseY - h, x, baseY - h * 0.82);
  ctx.quadraticCurveTo(x + w * 0.3, baseY - h * 1.05, x + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  // Palm silhouettes on the ridge.
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  for (const px of [-0.18, 0.05, 0.24]) {
    const tx = x + w * px, ty = baseY - h * (0.86 - Math.abs(px));
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + 4, ty - 18, tx + 9, ty - 30); ctx.stroke();
    for (let f = 0; f < 5; f++) {
      const a = -0.4 - f * 0.5;
      ctx.beginPath(); ctx.moveTo(tx + 9, ty - 30);
      ctx.quadraticCurveTo(tx + 9 + Math.cos(a) * 16, ty - 30 + Math.sin(a) * 12 - 6,
        tx + 9 + Math.cos(a) * 26, ty - 30 + Math.sin(a) * 18 + 4);
      ctx.stroke();
    }
  }
}

export function drawWater(ctx, hour, weather, t) {
  const top = VIEW.horizon;
  const g = ctx.createLinearGradient(0, top, 0, VIEW.h);
  const dusk = Math.min(1, Math.max(0, (hour - 15) / 4));
  g.addColorStop(0, lerpColor('#3fa7c4', '#7a4a7e', dusk));
  g.addColorStop(0.35, lerpColor('#1f7ea6', '#4a3a72', dusk));
  g.addColorStop(1, lerpColor('#0d4d6e', '#241a4a', dusk));
  ctx.fillStyle = g;
  ctx.fillRect(0, top, VIEW.w, VIEW.h - top);

  // Sun glitter path under the sun.
  const rng = makeRng(1234);
  for (let i = 0; i < 130; i++) {
    const gy = top + 8 + rng() * (VIEW.h - top - 30);
    const spread = 30 + (gy - top) * 0.55;
    const gx = 880 + (rng() - 0.5) * 2 * spread + Math.sin(t * 2.2 + i * 1.3) * 7;
    const w = 12 + rng() * 42 * (0.4 + (gy - top) / 340);
    ctx.fillStyle = `rgba(255,${190 + Math.floor(rng() * 40)},110,${0.10 + rng() * 0.30})`;
    ctx.fillRect(gx - w / 2, gy, w, 2.6);
  }

  // Three moving wave-crest layers.
  for (let layer = 0; layer < 3; layer++) {
    const yBase = top + 26 + layer * 92;
    ctx.strokeStyle = `rgba(255,255,255,${0.20 - layer * 0.045})`;
    ctx.lineWidth = 2.4 - layer * 0.4;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 14) {
      const y = yBase + Math.sin(x * 0.016 + t * (1.1 + layer * 0.35) + layer * 2.1) * (5 + layer * 2.5)
        + Math.sin(x * 0.045 - t * 1.7) * 2.2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  if (weather === 'hujan') drawRain(ctx, t);
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(200,225,255,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const rng = makeRng(555);
  for (let i = 0; i < 170; i++) {
    const x = (rng() * VIEW.w + t * 260) % VIEW.w;
    const y = (rng() * VIEW.h + t * 620) % VIEW.h;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15);
  }
  ctx.stroke();
  // Rain rings on the surface.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 26; i++) {
    const rx = (rng() * VIEW.w + Math.floor(t * 2 + i) * 97) % VIEW.w;
    const ry = VIEW.horizon + 16 + rng() * 300;
    const r = 3 + ((t * 14 + i * 3) % 9);
    ctx.beginPath(); ctx.ellipse(rx, ry, r * 1.7, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// Ambient shadow-fish cruising under the surface; the bold one is the fish
// that has found your bobber and is closing in for the bite.
export function makeShadowFish(seed) {
  const rng = makeRng(seed * 31 + 7);
  return Array.from({ length: 11 }, (_, i) => ({
    x: range(rng, 360, 1240), y: range(rng, VIEW.horizon + 46, VIEW.h - 60),
    dir: rng() > 0.5 ? 1 : -1, speed: range(rng, 14, 42),
    len: range(rng, 34, 86), phase: rng() * Math.PI * 2, bold: i === 0,
  }));
}

export function updateShadowFish(fish, dt, t, lure) {
  for (const f of fish) {
    if (f.bold && lure) {
      const dx = lure.x - f.x, dy = (lure.y + 26) - f.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = Math.min(150, 40 + d * 0.55);
      f.x += (dx / d) * sp * dt; f.y += (dy / d) * sp * dt;
      f.dir = dx >= 0 ? 1 : -1;
    } else {
      f.x += f.dir * f.speed * dt;
      f.y += Math.sin(t * 1.4 + f.phase) * 7 * dt;
      if (f.x < 330) f.dir = 1;
      if (f.x > 1260) f.dir = -1;
      f.y = Math.max(VIEW.horizon + 34, Math.min(VIEW.h - 44, f.y));
    }
  }
}

export function drawShadowFish(ctx, fish, t) {
  for (const f of fish) {
    const wig = Math.sin(t * 6 + f.phase) * 0.16;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.dir, 1);
    ctx.rotate(wig * 0.4);
    ctx.fillStyle = f.bold ? 'rgba(16,34,64,0.78)' : 'rgba(14,40,74,0.5)';
    const L = f.len;
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.quadraticCurveTo(-L * 0.1, -L * 0.24, L * 0.34, -L * 0.1);
    ctx.quadraticCurveTo(L / 2, 0, L * 0.34, L * 0.1);
    ctx.quadraticCurveTo(-L * 0.1, L * 0.24, -L / 2, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.lineTo(-L * 0.72, -L * 0.2 + Math.sin(t * 6 + f.phase) * 4);
    ctx.lineTo(-L * 0.72, L * 0.2 + Math.cos(t * 6 + f.phase) * 4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

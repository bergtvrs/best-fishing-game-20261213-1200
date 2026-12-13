// Drawing a fish worth photographing: a tapered body with a pale belly,
// scale arcs, fins, a forked tail that beats, gill plate and a bright eye —
// painted in each species' own colours, bigger for heavier fish, and
// flipping and flashing when it breaks the surface on the end of the line.

export function fishLength(species, weightKg) {
  const t = (weightKg - species.minKg) / Math.max(0.01, species.maxKg - species.minKg);
  return species.len * (0.72 + 0.55 * Math.min(1, Math.max(0, t)));
}

export function drawFish(ctx, species, weightKg, x, y, angle, t, opts = {}) {
  const L = fishLength(species, weightKg) * (opts.scale || 1);
  const H = L * 0.34;
  const beat = Math.sin(t * (opts.panic ? 13 : 6) + (opts.phase || 0));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(1, -1);

  // Forked tail, beating side to side.
  ctx.fillStyle = species.color;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.62, -H * 0.62 + beat * 7, -L * 0.7, -H * 0.78 + beat * 9);
  ctx.quadraticCurveTo(-L * 0.58, 0, -L * 0.7, H * 0.78 + beat * 9);
  ctx.quadraticCurveTo(-L * 0.62, H * 0.62 + beat * 7, -L * 0.42, 0);
  ctx.fill();

  // Body: back colour over a pale belly, split by a soft lateral line.
  const body = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  body.addColorStop(0, species.color);
  body.addColorStop(0.55, species.color);
  body.addColorStop(0.78, species.belly);
  body.addColorStop(1, species.belly);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.bezierCurveTo(-L * 0.2, -H * 0.62, L * 0.22, -H * 0.58, L * 0.5, -H * 0.08);
  ctx.quadraticCurveTo(L * 0.56, 0, L * 0.5, H * 0.1);
  ctx.bezierCurveTo(L * 0.22, H * 0.58, -L * 0.2, H * 0.6, -L * 0.46, 0);
  ctx.fill();

  // Scale arcs catching the light.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const sx = -L * 0.3 + col * L * 0.11 + (row % 2) * L * 0.05;
      const sy = -H * 0.3 + row * H * 0.3;
      ctx.beginPath();
      ctx.arc(sx, sy, L * 0.055, -0.4, Math.PI * 0.75);
      ctx.stroke();
    }
  }
  // Kerapu-style spots for the patterned species.
  if (species.id === 'kerapu' || species.id === 'raja') {
    ctx.fillStyle = 'rgba(40,22,8,0.5)';
    for (let i = 0; i < 14; i++) {
      const sx = -L * 0.36 + ((i * 37) % 70) / 100 * L;
      const sy = -H * 0.32 + ((i * 53) % 60) / 100 * H;
      ctx.beginPath(); ctx.arc(sx, sy, 3.2 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
  }
  // The sailfish's great dorsal sail.
  if (species.id === 'layaran') {
    ctx.fillStyle = 'rgba(39,70,144,0.9)';
    ctx.beginPath();
    ctx.moveTo(-L * 0.3, -H * 0.42);
    ctx.quadraticCurveTo(0, -H * 1.7, L * 0.3, -H * 0.4);
    ctx.quadraticCurveTo(0, -H * 0.62, -L * 0.3, -H * 0.42);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(L * 0.5, 0); ctx.lineTo(L * 0.82, -H * 0.06); ctx.stroke();
  }

  // Dorsal + pectoral fins.
  ctx.fillStyle = species.color;
  ctx.beginPath();
  ctx.moveTo(-L * 0.12, -H * 0.5);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.95, L * 0.2, -H * 0.48);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.4, -L * 0.12, -H * 0.5);
  ctx.fill();
  ctx.save();
  ctx.translate(L * 0.14, H * 0.24);
  ctx.rotate(0.7 + beat * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, L * 0.09, L * 0.05, L * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gill plate, eye, mouth — the hook sits in the mouth corner.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, H * 0.42, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.16, Math.max(4, L * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202e';
  ctx.beginPath(); ctx.arc(L * 0.395, -H * 0.16, Math.max(2.2, L * 0.026), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(L * 0.47, H * 0.08, L * 0.05, 0.4, 2.4);
  ctx.stroke();
  ctx.restore();
  return L;
}

// Splash droplets where the fish breaks the surface.
export function drawSplash(ctx, x, y, t, power = 1) {
  ctx.fillStyle = 'rgba(235,248,255,0.9)';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI - Math.PI;
    const cycle = (t * 1.6 + i * 0.37) % 1;
    const r = (14 + cycle * 74) * power;
    const dx = Math.cos(a) * r;
    const dy = Math.sin(a) * r * 0.62 - cycle * cycle * 46 * power;
    const s = (3.4 - cycle * 2.2) * power;
    if (s > 0.4) { ctx.beginPath(); ctx.arc(x + dx, y + dy, s, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.6;
  for (let ring = 0; ring < 3; ring++) {
    const rr = ((t * 52 + ring * 34) % 104) * power;
    ctx.beginPath();
    ctx.ellipse(x, y + 4, rr * 1.5, rr * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

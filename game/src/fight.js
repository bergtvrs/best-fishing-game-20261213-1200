// The fight: a hooked fish surges in bursts, leaps clear of the water, and
// drags the line sideways. Reel while it rests and the catch comes closer;
// reel through a surge and the tension meter climbs into the red — hold it
// there and the line snaps. Let go during a surge and the fish takes line
// back. Every number here is shown on the tension meter the player watches.

import { FIGHT, VIEW } from './config.js';
import { range } from './random.js';

export function startFight(species, weightKg, rodTier, rng) {
  return {
    species, weightKg,
    progress: 8,                    // % of the way to the pier
    tension: 34,
    safeLimit: FIGHT.tensionSafe[rodTier],
    reelRate: FIGHT.reelRate[rodTier],
    surging: false,
    surgeTimer: range(rng, 1.4, 2.6),
    surgeLeft: 0,
    overTime: 0,
    fishX: 0, fishY: 0, fishAngle: 0, leaping: 0,
    runDir: 1,
    elapsed: 0,
  };
}

// Advance one step. reeling = player holds Space / mouse. Returns
// 'fighting' | 'caught' | 'snapped' | 'escaped'.
export function stepFight(f, dt, reeling, rng, t) {
  f.elapsed += dt;
  const pull = f.species.pull;

  // Surge cycle: rest, then a burst whose length scales with the fish.
  if (f.surging) {
    f.surgeLeft -= dt;
    if (f.surgeLeft <= 0) { f.surging = false; f.surgeTimer = range(rng, 1.8, 3.4) - pull * 0.09; }
  } else {
    f.surgeTimer -= dt;
    if (f.surgeTimer <= 0) {
      f.surging = true;
      f.surgeLeft = range(rng, 0.9, 1.7) + pull * 0.07;
      f.runDir = rng() > 0.42 ? 1 : -1;
      if (rng() > 0.45) f.leaping = 1;   // many surges break the surface
    }
  }
  if (f.leaping > 0) f.leaping = Math.max(0, f.leaping - dt * 1.15);

  if (reeling) {
    const gain = f.reelRate * (f.surging ? 0.32 : 1) * (1.25 - pull * 0.045);
    f.progress += gain * dt;
    f.tension += (f.surging ? 30 + pull * 4.6 : 7 + pull * 1.1) * dt;
  } else {
    f.tension -= 34 * dt;
    if (f.surging) f.progress -= (4.5 + pull * 0.85) * dt;
    else f.progress -= 1.1 * dt;
  }
  f.tension = Math.max(4, f.tension);
  f.progress = Math.min(100, f.progress);

  // Over the safe limit the line frays; stay there and it snaps.
  if (f.tension > f.safeLimit) {
    f.overTime += dt;
    if (f.overTime > FIGHT.breakGrace) return 'snapped';
  } else {
    f.overTime = Math.max(0, f.overTime - dt * 2);
  }
  if (f.progress >= 100) return 'caught';
  if (f.progress <= 0 && f.elapsed > 6) return 'escaped';

  // Where the fish is on screen: progress pulls it toward the pier, surges
  // drag it out and sideways, leaps arc it clear of the surface.
  const homeX = 430 + (1 - f.progress / 100) * 470;
  const surgePush = f.surging ? Math.sin(Math.min(1, f.surgeLeft) * Math.PI) * 66 * f.runDir : 0;
  f.fishX = homeX + surgePush + Math.sin(t * 2.1) * 16;
  const leapArc = Math.sin((1 - f.leaping) * Math.PI);
  f.fishY = VIEW.horizon + 54 - leapArc * 168 + Math.sin(t * 3.3) * 7;
  f.fishAngle = -0.5 + leapArc * 1.15 + Math.sin(t * 5.2) * 0.14;
  return 'fighting';
}

// The tension meter: a big vertical gauge beside the fight with a green
// safe band, a yellow warning band and the red snap zone, labelled in
// numbers so the danger is readable at screenshot size.
export function drawTensionMeter(ctx, f, x, y, h) {
  const w = 54;
  const maxScale = f.safeLimit * 1.28;
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,38,0.82)';
  roundRect(ctx, x - 14, y - 52, w + 28, h + 118, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  roundRect(ctx, x - 14, y - 52, w + 28, h + 118, 16); ctx.stroke();

  ctx.fillStyle = '#fff';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEGANGAN', x + w / 2, y - 26);

  const zoneY = (v) => y + h - (v / maxScale) * h;
  // Bands: green to 65% of limit, yellow to the limit, red above.
  ctx.fillStyle = '#2ecc71';
  ctx.fillRect(x, zoneY(f.safeLimit * 0.65), w, y + h - zoneY(f.safeLimit * 0.65));
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(x, zoneY(f.safeLimit), w, zoneY(f.safeLimit * 0.65) - zoneY(f.safeLimit));
  ctx.fillStyle = '#e63946';
  ctx.fillRect(x, y, w, zoneY(f.safeLimit) - y);

  // Fill up to current tension, darkened above the needle.
  const ty = zoneY(Math.min(f.tension, maxScale));
  ctx.fillStyle = 'rgba(8,12,28,0.55)';
  ctx.fillRect(x, y, w, ty - y);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - 7, ty - 3, w + 14, 6);
  ctx.beginPath();
  ctx.moveTo(x - 7, ty); ctx.lineTo(x - 19, ty - 9); ctx.lineTo(x - 19, ty + 9);
  ctx.closePath(); ctx.fill();

  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillStyle = f.tension > f.safeLimit ? '#ff5d6c' : '#fff';
  ctx.fillText(String(Math.round(f.tension)), x + w / 2, y + h + 40);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('maks ' + f.safeLimit, x + w / 2, y + h + 62);
  ctx.restore();
}

// Reel progress bar under the fish: how close the catch is to the pier.
export function drawReelProgress(ctx, f, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,38,0.82)';
  roundRect(ctx, x - 12, y - 34, w + 24, 74, 14); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(f.surging ? '⚠ IKAN MELAWAN — LEPAS REEL!' : 'TAHAN SPACE / KLIK UNTUK REEL', x, y - 10);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, x, y, w, 20, 10); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#2ecc71'); g.addColorStop(1, '#ffd94d');
  ctx.fillStyle = g;
  if (f.progress > 1) { roundRect(ctx, x, y, (w * f.progress) / 100, 20, 10); ctx.fill(); }
  ctx.fillStyle = '#fff';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(Math.round(f.progress) + '%', x + w, y - 10);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Painting the whole scene: dusk sky and layered water from water.js, the
// wooden pier with its lanterns, the angler leaning into the rod, the curved
// line down to bobber or hooked fish, a sailing jukung, and the HUD — catch
// count and day value in headline numbers, clock, weather, bait, target bar
// and the controls, always on screen so any frame explains the game.

import { BAITS, DAY, RARITY_COLOR, SHOP, VIEW, WEATHER, kgText, rupiah } from './config.js';
import { drawFish, drawSplash } from './fish.js';
import { drawReelProgress, drawTensionMeter, roundRect } from './fight.js';
import { dayTotals } from './log.js';
import { drawShadowFish, drawSky, drawWater } from './water.js';

export const ROD_TIP = { x: 372, y: 300 };
export const ANGLER = { x: 268, y: VIEW.horizon };

export function render(ctx, state, t) {
  drawSky(ctx, state.hour, state.weather.id, t);
  drawWater(ctx, state.hour, state.weather.id, t);
  drawShadowFish(ctx, state.shadowFish, t);
  drawBoat(ctx, t, state.gear.boat);
  drawPier(ctx, t);
  drawAngler(ctx, state, t);
  drawLineAndCatch(ctx, state, t);
  drawHud(ctx, state, t);
  if (state.phase === 'charging' || state.showPower) drawPowerMeter(ctx, state);
  if (state.phase === 'bite') drawBiteMark(ctx, state, t);
  if (state.phase === 'fight' && state.fight) {
    drawTensionMeter(ctx, state.fight, 906, 232, 272);
    drawReelProgress(ctx, state.fight, 392, 712, 500);
  }
  if (state.phase === 'caught' && state.lastCatch) drawCatchCard(ctx, state, t);
  if (state.message && state.messageUntil > t) drawMessage(ctx, state.message);
  if (state.phase === 'dayend') drawDayEnd(ctx, state);
  if (state.paused) drawPaused(ctx);
}

function drawPier(ctx, t) {
  const y = VIEW.horizon;
  // Planks from the left edge to the fishing spot, posts into the water.
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(0, y, 330, 16);
  ctx.fillStyle = '#6e4c2f';
  for (let x = 4; x < 326; x += 34) ctx.fillRect(x, y + 2, 30, 12);
  ctx.fillStyle = '#43301e';
  for (const px of [36, 128, 222, 306]) {
    ctx.fillRect(px, y + 12, 14, 128);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(px - 8, y + 118 + Math.sin(t * 1.8 + px) * 3, 30, 4);
    ctx.fillStyle = '#43301e';
  }
  // Lantern posts with warm glow — the pier lights come on toward dusk.
  for (const lx of [52, 168]) {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(lx, y - 118, 8, 118);
    ctx.fillRect(lx - 4, y - 126, 34, 7);
    const glow = ctx.createRadialGradient(lx + 24, y - 104, 4, lx + 24, y - 104, 74);
    glow.addColorStop(0, 'rgba(255,196,86,0.85)');
    glow.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 52, y - 180, 152, 152);
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, lx + 15, y - 118, 18, 26, 5); ctx.fill();
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.4;
    roundRect(ctx, lx + 15, y - 118, 18, 26, 5); ctx.stroke();
  }
  // Cooler box + bucket of bait beside the angler.
  ctx.fillStyle = '#e63946';
  roundRect(ctx, 176, y - 38, 62, 38, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(176, y - 38, 62, 10);
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.moveTo(118, y - 34); ctx.lineTo(156, y - 34); ctx.lineTo(150, y); ctx.lineTo(124, y);
  ctx.closePath(); ctx.fill();
}

function drawBoat(ctx, t, tier) {
  const bob = Math.sin(t * 1.3) * 5;
  const x = 1064, y = VIEW.horizon + 66 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 1.1) * 0.02);
  // Hull with painted stripe.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.moveTo(-96, 0); ctx.lineTo(96, 0); ctx.lineTo(66, 40); ctx.lineTo(-62, 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-96, 0, 192, 9);
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(-70, -12, 140, 12);
  // Mast + triangular layar sail.
  ctx.fillStyle = '#43301e';
  ctx.fillRect(-3, -168, 6, 160);
  ctx.fillStyle = tier >= 2 ? '#ffd94d' : '#fff4e0';
  ctx.beginPath();
  ctx.moveTo(4, -164); ctx.lineTo(4, -18); ctx.lineTo(88, -18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(228,87,46,0.85)';
  ctx.beginPath();
  ctx.moveTo(-6, -150); ctx.lineTo(-6, -18); ctx.lineTo(-64, -18);
  ctx.closePath(); ctx.fill();
  // Fisher silhouette with a net.
  ctx.fillStyle = '#26324a';
  ctx.beginPath(); ctx.arc(-38, -46, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-47, -38, 18, 30);
  ctx.strokeStyle = '#26324a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-32, -30); ctx.lineTo(-6, -16); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(x, y + 46, 104 + Math.sin(t * 2) * 7, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawAngler(ctx, state, t) {
  const { x, y } = ANGLER;
  const fighting = state.phase === 'fight';
  const lean = fighting ? 0.16 + Math.sin(t * 3.1) * 0.03 : state.phase === 'charging' ? -0.12 : 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  // Legs + boots.
  ctx.fillStyle = '#26324a';
  ctx.fillRect(-16, -62, 13, 62);
  ctx.fillRect(4, -62, 13, 62);
  ctx.fillStyle = '#14202e';
  ctx.fillRect(-20, -8, 22, 8);
  ctx.fillRect(2, -8, 22, 8);
  // Shirt + life vest.
  ctx.fillStyle = '#e4572e';
  roundRect(ctx, -21, -118, 44, 62, 10); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(-21, -104, 44, 10);
  ctx.fillRect(-21, -82, 44, 10);
  // Head + cap.
  ctx.fillStyle = '#c68642';
  ctx.beginPath(); ctx.arc(2, -136, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d6f5f';
  ctx.beginPath(); ctx.arc(2, -142, 18, Math.PI, 0); ctx.fill();
  ctx.fillRect(8, -146, 30, 6);
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#c68642'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -104); ctx.lineTo(56, -84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -92); ctx.lineTo(44, -72); ctx.stroke();
  ctx.restore();

  // The rod: bent by tension in a fight, cocked back while charging.
  const grip = { x: x + 52, y: y - 82 };
  const bend = fighting && state.fight
    ? Math.min(1, state.fight.tension / state.fight.safeLimit) * 64
    : state.phase === 'charging' ? -34 : 10;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend * 0.55 };
  ctx.strokeStyle = state.gear.rod >= 2 ? '#d8b25c' : state.gear.rod === 1 ? '#3a3f4a' : '#8a5a2b';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 16);
  ctx.quadraticCurveTo(grip.x + 66, grip.y - 96 - bend * 0.2, tip.x, tip.y);
  ctx.stroke();
  // Reel drum.
  ctx.fillStyle = '#c0c8d4';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 6, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6472';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 6, 5, 0, Math.PI * 2); ctx.fill();
  state.rodTipNow = tip;
}

function drawLineAndCatch(ctx, state, t) {
  const tip = state.rodTipNow || ROD_TIP;
  const phase = state.phase;
  let end = null;
  if (phase === 'casting' && state.cast) end = { x: state.cast.x, y: state.cast.y };
  else if ((phase === 'waiting' || phase === 'bite') && state.bobber) end = state.bobber;
  else if (phase === 'fight' && state.fight) {
    const f = state.fight;
    end = { x: f.fishX + Math.cos(f.fishAngle) * 60, y: f.fishY + Math.sin(f.fishAngle) * 60 - 4 };
  } else if (phase === 'caught' && state.lastCatch) {
    end = { x: 560, y: 300 + Math.sin(t * 2.4) * 8 };
  }
  if (!end) return;

  // The line: a sagging curve that straightens as tension rises.
  const tension = phase === 'fight' && state.fight
    ? Math.min(1.2, state.fight.tension / state.fight.safeLimit) : 0.25;
  const sag = Math.max(4, 92 * (1 - tension));
  ctx.strokeStyle = tension > 1 ? '#ff5d6c' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  ctx.stroke();

  if (phase === 'waiting' || phase === 'bite' || phase === 'casting') {
    const dip = phase === 'bite' ? 9 + Math.sin(t * 22) * 4 : Math.sin(t * 2.6) * 3;
    // Red-white bobber.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(end.x, end.y + dip, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(end.x, end.y + dip, 11, Math.PI, 0); ctx.fill();
    ctx.fillRect(end.x - 2, end.y + dip - 24, 4, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.2;
    for (let r = 0; r < 2; r++) {
      const rr = 16 + ((t * 26 + r * 15) % 30);
      ctx.beginPath(); ctx.ellipse(end.x, end.y + 8, rr * 1.5, rr * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }

  if (phase === 'fight' && state.fight) {
    const f = state.fight;
    drawSplash(ctx, f.fishX, VIEW.horizon + 58, t, f.leaping > 0.05 ? 1.25 : 0.7);
    drawFish(ctx, f.species, f.weightKg, f.fishX, f.fishY, f.fishAngle, t,
      { panic: true, scale: 1.35 });
  }
  if (phase === 'caught' && state.lastCatch) {
    drawFish(ctx, state.lastCatch.species, state.lastCatch.weightKg, 560,
      318 + Math.sin(t * 2.4) * 8, -0.35 + Math.sin(t * 3) * 0.08, t, { scale: 1.5 });
    drawSplash(ctx, 560, VIEW.horizon + 40, t, 0.8);
  }
}

function drawHud(ctx, state, t) {
  const totals = dayTotals(state.catches);
  const dayValue = totals.value + state.soldValue;
  // Title block, top-left.
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(8,16,36,0.55)';
  roundRect(ctx, 22, 20, 430, 96, 16); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText('SENJA TIDE', 42, 68);
  ctx.fillStyle = '#fff';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('Cast. Fight. Sell the Day.', 44, 98);

  // Clock + weather pill.
  const hh = Math.floor(state.hour), mm = Math.floor((state.hour - hh) * 60);
  ctx.fillStyle = 'rgba(8,16,36,0.55)';
  roundRect(ctx, 470, 20, 330, 58, 14); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, 492, 60);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(state.weather.name, 592, 59);

  // Right panel: the counted catch and the day's worth, headline size.
  const px = 984, pw = 274;
  ctx.fillStyle = 'rgba(8,16,36,0.78)';
  roundRect(ctx, px, 20, pw, 392, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
  roundRect(ctx, px, 20, pw, 392, 18); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('IKAN TERTANGKAP', px + 22, 54);
  ctx.fillStyle = '#fff';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText(String(totals.count), px + 20, 136);
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.textAlign = 'right';
  ctx.fillText(kgText(totals.weight), px + pw - 22, 110);
  ctx.fillText('di keranjang', px + pw - 22, 134);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText('NILAI HARI INI', px + 22, 178);
  ctx.fillStyle = '#ffd94d';
  ctx.font = `900 ${rupiah(dayValue).length > 10 ? 33 : 44}px system-ui, sans-serif`;
  ctx.fillText(rupiah(dayValue), px + 20, 222);
  ctx.fillStyle = '#fff';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('Uang: ' + rupiah(state.money), px + 22, 254);
  // Target bar.
  const pct = Math.min(1, dayValue / DAY.targetValue);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(`TARGET ${rupiah(DAY.targetValue)} · ${Math.round(pct * 100)}%`, px + 22, 288);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, px + 22, 298, pw - 44, 16, 8); ctx.fill();
  ctx.fillStyle = '#2ecc71';
  if (pct > 0.01) { roundRect(ctx, px + 22, 298, (pw - 44) * pct, 16, 8); ctx.fill(); }
  // Bait + gear summary.
  ctx.fillStyle = '#fff';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('Umpan: ' + BAITS[state.baitIndex].name + ' (1/2/3)', px + 22, 346);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '600 15.5px system-ui, sans-serif';
  ctx.fillText(SHOP[0].tiers[state.gear.rod].name, px + 22, 372);
  ctx.fillText(SHOP[2].tiers[state.gear.boat].name, px + 22, 396);

  // Bottom control strip — always visible.
  ctx.fillStyle = 'rgba(8,16,36,0.72)';
  roundRect(ctx, 22, 748, 1236, 40, 12); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE tahan = power cast · lepas = lempar · SPACE saat “!” = hook · tahan/lepas = reel vs tegangan · 1/2/3 umpan · L log · B toko · P jeda',
    640, 774);
  ctx.restore();
}

function drawPowerMeter(ctx, state) {
  const x = 392, y = 640, w = 480;
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,36,0.85)';
  roundRect(ctx, x - 14, y - 46, w + 28, 96, 16); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('POWER CAST — lepas di zona emas!', x, y - 14);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#2ecc71'); g.addColorStop(0.62, '#ffd94d'); g.addColorStop(1, '#e63946');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, x, y, w, 28, 14); ctx.fill();
  ctx.fillStyle = g;
  if (state.power > 1) { roundRect(ctx, x, y, (w * state.power) / 100, 28, 14); ctx.fill(); }
  // Golden zone marker.
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.strokeRect(x + w * 0.68, y - 4, w * 0.2, 36);
  ctx.fillStyle = '#fff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(Math.round(state.power) + '%', x + w, y - 14);
  ctx.restore();
}

function drawBiteMark(ctx, state, t) {
  if (!state.bobber) return;
  const bounce = Math.abs(Math.sin(t * 9)) * 14;
  ctx.save();
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(state.bobber.x, state.bobber.y - 74 - bounce, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(state.bobber.x, state.bobber.y - 74 - bounce, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', state.bobber.x, state.bobber.y - 58 - bounce);
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('HOOK! TEKAN SPACE', state.bobber.x, state.bobber.y - 122 - bounce);
  ctx.restore();
}

function drawCatchCard(ctx, state, t) {
  const c = state.lastCatch;
  const x = 700, y = 150, w = 430, h = 300;
  const pop = 1 + Math.sin(Math.min(1, state.phaseTime * 3) * Math.PI) * 0.04;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(pop, pop);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(8,16,36,0.94)';
  roundRect(ctx, 0, 0, w, h, 20); ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[c.species.rarity]; ctx.lineWidth = 4;
  roundRect(ctx, 0, 0, w, h, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = RARITY_COLOR[c.species.rarity];
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText('★ ' + c.species.rarity + ' ★', w / 2, 42);
  drawFish(ctx, c.species, c.weightKg, w / 2, 118, 0, t, { scale: 1.25 });
  ctx.fillStyle = '#fff';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(c.species.name, w / 2, 196);
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(kgText(c.weightKg) + '  ·  ' + rupiah(c.species.price) + '/kg', w / 2, 234);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText('= ' + rupiah(c.value), w / 2, 278);
  ctx.restore();
}

function drawMessage(ctx, text) {
  ctx.save();
  ctx.font = '900 30px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 56;
  ctx.fillStyle = 'rgba(8,16,36,0.88)';
  roundRect(ctx, 640 - w / 2, 118, w, 56, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.7)'; ctx.lineWidth = 2.4;
  roundRect(ctx, 640 - w / 2, 118, w, 56, 16); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, 156);
  ctx.restore();
}

function drawDayEnd(ctx, state) {
  const totals = dayTotals(state.catches);
  const dayValue = totals.value + state.soldValue;
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,24,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(8,16,36,0.96)';
  roundRect(ctx, 290, 150, 700, 470, 24); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
  roundRect(ctx, 290, 150, 700, 470, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillText('SENJA HABIS', 640, 228);
  ctx.fillStyle = '#fff';
  ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillText(dayValue >= DAY.targetValue ? 'Target harian tercapai — dermaga bangga padamu!' : 'Target belum tercapai. Besok laut memberi lagi.', 640, 268);
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText(totals.count + ' ikan · ' + kgText(totals.weight), 640, 356);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText(rupiah(dayValue), 640, 436);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText(`Target ${rupiah(DAY.targetValue)} · ${Math.round(Math.min(1, dayValue / DAY.targetValue) * 100)}% · uang ${rupiah(state.money)}`, 640, 486);
  ctx.fillText('Tekan ENTER untuk hari baru', 640, 556);
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,24,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#fff';
  ctx.font = '900 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JEDA', 640, 400);
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Tekan P untuk lanjut mancing', 640, 444);
  ctx.restore();
}

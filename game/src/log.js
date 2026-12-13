// The day log: every catch counted and priced, the running total weight and
// sale value of the day in headline numbers, the daily target with its
// progress bar, and the species checklist — twelve silhouettes that fill in
// as you land each one. This panel is what proves the day was worth selling.

import { DAY, RARITY_COLOR, SPECIES, kgText, rupiah } from './config.js';
import { drawFish } from './fish.js';
import { roundRect } from './fight.js';

export function dayTotals(catches) {
  let weight = 0, value = 0;
  for (const c of catches) { weight += c.weightKg; value += c.value; }
  return { count: catches.length, weight, value };
}

export function drawLogPanel(ctx, state, t) {
  const { catches, soldValue } = state;
  const totals = dayTotals(catches);
  const dayValue = totals.value + soldValue;
  const x = 150, y = 56, w = 980, h = 688;
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,36,0.985)';
  roundRect(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.65)'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 22); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('LOG HARI INI', x + 36, y + 58);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('Setiap tangkapan terhitung, tertimbang, dan terharga — jual semuanya di toko (B).', x + 36, y + 88);

  // Headline numbers: count, weight, day value.
  const stats = [
    [String(totals.count), 'IKAN TERTANGKAP'],
    [kgText(totals.weight), 'TOTAL BERAT'],
    [rupiah(dayValue), 'NILAI HARI INI'],
  ];
  stats.forEach(([big, label], i) => {
    const sx = x + 36 + i * 318;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ctx, sx, y + 108, 298, 104, 16); ctx.fill();
    ctx.fillStyle = i === 2 ? '#ffd94d' : '#fff';
    ctx.font = `900 ${big.length > 10 ? 35 : 52}px system-ui, sans-serif`;
    ctx.fillText(big, sx + 20, y + 168);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(label, sx + 20, y + 196);
  });

  // Daily target progress.
  const pct = Math.min(1, dayValue / DAY.targetValue);
  ctx.fillStyle = '#fff';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(`TARGET HARIAN ${rupiah(DAY.targetValue)}`, x + 36, y + 248);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText(Math.round(pct * 100) + '%', x + w - 36, y + 248);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, x + 36, y + 260, w - 72, 24, 12); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#2ecc71'); g.addColorStop(1, '#ffd94d');
  ctx.fillStyle = g;
  if (pct > 0.01) { roundRect(ctx, x + 36, y + 260, (w - 72) * pct, 24, 12); ctx.fill(); }

  // Catch rows, newest first, two columns.
  ctx.fillStyle = '#fff';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText('DAFTAR TANGKAPAN', x + 36, y + 324);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`SPESIES ${new Set(catches.map((c) => c.species.id)).size}/12`, x + w - 36, y + 324);
  ctx.textAlign = 'left';
  const rows = [...catches].reverse().slice(0, 14);
  rows.forEach((c, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const rx = x + 36 + col * 462, ry = y + 340 + row * 40;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.09)';
    roundRect(ctx, rx, ry, 446, 34, 9); ctx.fill();
    ctx.fillStyle = RARITY_COLOR[c.species.rarity];
    ctx.beginPath(); ctx.arc(rx + 18, ry + 17, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(c.species.name, rx + 34, ry + 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(kgText(c.weightKg), rx + 318, ry + 23);
    ctx.fillStyle = '#ffd94d';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(rupiah(c.value), rx + 432, ry + 23);
    ctx.textAlign = 'left';
  });
  if (!rows.length) {
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText('Belum ada tangkapan — lempar joranmu! (tahan Space, lepas untuk cast)', x + 36, y + 368);
  }

  // Species checklist strip along the bottom: 12 silhouettes, caught ones lit.
  const caughtIds = new Set(catches.map((c) => c.species.id));
  // Species checklist strip sits directly under the last catch row.
  SPECIES.forEach((s, i) => {
    const sx = x + 66 + i * 76, sy = y + h - 44;
    ctx.save();
    if (!caughtIds.has(s.id)) ctx.globalAlpha = 0.28;
    drawFish(ctx, s, (s.minKg + s.maxKg) / 2, sx, sy, 0, t, { scale: 0.42 });
    ctx.restore();
    ctx.fillStyle = caughtIds.has(s.id) ? RARITY_COLOR[s.rarity] : 'rgba(255,255,255,0.4)';
    ctx.font = '700 11.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name.split(' ')[0], sx, sy + 30);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

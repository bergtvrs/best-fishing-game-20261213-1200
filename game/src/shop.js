// The tackle shop: sell the day's catch for rupiah, then spend it on three
// upgrade ladders — rod, bait, boat — three tiers each, every price and
// effect written on its card. Selling everything at once pays a 5% bonus,
// so the log and the shop together tell the story of what the day was worth.

import { ECONOMY, SHOP, kgText, rupiah } from './config.js';
import { roundRect } from './fight.js';
import { dayTotals } from './log.js';

export function sellAllValue(catches) {
  const { value } = dayTotals(catches);
  return Math.round(value * (1 + ECONOMY.sellAllBonus));
}

export function drawShopPanel(ctx, state, t) {
  const totals = dayTotals(state.catches);
  const x = 110, y = 48, w = 1060, h = 704;
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,36,0.985)';
  roundRect(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.65)'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 22); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('TOKO PANCING SENJA', x + 36, y + 58);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('Jual hasil hari ini, upgrade alat, kejar ikan yang lebih besar sebelum senja habis.', x + 36, y + 88);

  // Money + sell-all strip: the day's worth in headline numbers.
  const cards = [
    [rupiah(state.money), 'UANGMU', '#fff'],
    [`${totals.count} ikan · ${kgText(totals.weight)}`, 'DI KERANJANG', '#fff'],
    [rupiah(sellAllValue(state.catches)), 'JUAL SEMUA (+5%) — tekan J', '#ffd94d'],
  ];
  cards.forEach(([big, label, color], i) => {
    const sx = x + 36 + i * 340;
    ctx.fillStyle = i === 2 ? 'rgba(255,217,77,0.16)' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, sx, y + 106, 320, 100, 16); ctx.fill();
    if (i === 2) { ctx.strokeStyle = 'rgba(255,217,77,0.7)'; ctx.lineWidth = 2; roundRect(ctx, sx, y + 106, 320, 100, 16); ctx.stroke(); }
    ctx.fillStyle = color;
    ctx.font = `900 ${big.length > 13 ? 34 : 42}px system-ui, sans-serif`;
    ctx.fillText(big, sx + 20, y + 162);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText(label, sx + 20, y + 190);
  });

  // Three ladders side by side; owned tiers lit, next tier priced, the
  // rest locked. Keys 4/5/6 buy the next rod/bait/boat tier.
  SHOP.forEach((ladder, li) => {
    const lx = x + 36 + li * 340;
    const owned = state.gear[ladder.id];
    ctx.fillStyle = '#fff';
    ctx.font = '900 27px system-ui, sans-serif';
    ctx.fillText(ladder.name.toUpperCase(), lx, y + 252);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText(`tekan ${4 + li} untuk upgrade`, lx + 150, y + 252);
    ladder.tiers.forEach((tier, ti) => {
      const ty = y + 268 + ti * 128;
      const isOwned = ti <= owned;
      const isNext = ti === owned + 1;
      ctx.fillStyle = isOwned ? 'rgba(46,204,113,0.20)' : isNext ? 'rgba(255,217,77,0.14)' : 'rgba(255,255,255,0.05)';
      roundRect(ctx, lx, ty, 320, 114, 16); ctx.fill();
      ctx.strokeStyle = isOwned ? 'rgba(46,204,113,0.8)' : isNext ? 'rgba(255,217,77,0.85)' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2.4;
      roundRect(ctx, lx, ty, 320, 114, 16); ctx.stroke();
      // Tier pips.
      for (let p = 0; p < 3; p++) {
        ctx.fillStyle = p <= ti ? '#ffd94d' : 'rgba(255,255,255,0.25)';
        ctx.beginPath(); ctx.arc(lx + 26 + p * 24, ty + 28, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = '800 24px system-ui, sans-serif';
      ctx.fillText(tier.name, lx + 20, ty + 66);
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.fillText(tier.effect, lx + 20, ty + 92);
      ctx.textAlign = 'right';
      if (isOwned) {
        ctx.fillStyle = '#2ecc71';
        ctx.font = '900 19px system-ui, sans-serif';
        ctx.fillText(ti === owned ? 'DIPAKAI ✓' : 'DIMILIKI ✓', lx + 300, ty + 34);
      } else {
        ctx.fillStyle = state.money >= tier.price ? '#ffd94d' : '#ff8a94';
        ctx.font = '900 22px system-ui, sans-serif';
        ctx.fillText(rupiah(tier.price), lx + 300, ty + 34);
      }
      ctx.textAlign = 'left';
    });
  });

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(`Total terjual hari ini: ${rupiah(state.soldValue)}   ·   J jual semua   ·   4/5/6 upgrade   ·   B / Esc kembali mancing`, x + 36, y + h - 24);
  ctx.restore();
}

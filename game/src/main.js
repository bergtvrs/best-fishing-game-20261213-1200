// SENJA TIDE — Cast. Fight. Sell the Day.
// Boot and the one loop. The day runs 06:00 to 19:00 over a Nusantara dusk
// pier: hold to charge the cast, release to throw, watch the bobber, hook on
// the "!", then fight the fish on a tension meter — reel while it rests, let
// go while it surges, or the line snaps. Every catch is counted, weighed and
// priced in the day log (L); sell the basket and upgrade rod, bait and boat
// in the tackle shop (B) before the light runs out.
// ?seed=N replays the same day. ?shot=fight|cast|log|shop stages a scene.

import { BAITS, DAY, ECONOMY, SHOP, SPECIES, VIEW, WEATHER, kgText, rupiah } from './config.js';
import { startFight, stepFight } from './fight.js';
import { createInput } from './input.js';
import { drawLogPanel } from './log.js';
import { makeRng, range, rollSpecies, rollWeight } from './random.js';
import { ROD_TIP, render } from './render.js';
import { drawShopPanel, sellAllValue } from './shop.js';
import { stageShot } from './shots.js';
import { makeShadowFish, updateShadowFish } from './water.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shotScene = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const input = createInput(canvas);

function newDay(rng) {
  return {
    rng, time: 0, hour: DAY.startHour + 9.5, frozen: false, paused: false,
    phase: 'idle', phaseTime: 0, overlay: null,
    power: 0, powerDir: 1, cast: null, castZone: 0, bobber: null,
    biteTimer: 0, biteWindow: 0, fight: null, lastCatch: null,
    catches: [], soldValue: 0, money: ECONOMY.startMoney,
    gear: { rod: 0, bait: 0, boat: 0 }, baitIndex: 0,
    weather: WEATHER[0], weatherTimer: 80,
    shadowFish: makeShadowFish(seed),
    message: 'Tahan SPACE untuk power cast, lepas untuk lempar!', messageUntil: 6,
    rodTipNow: ROD_TIP, showPower: false,
  };
}

let state = newDay(makeRng(seed));
if (shotScene) stageShot(state, shotScene, state.rng);

function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.time + seconds;
  if (status) status.textContent = text;
}

function setPhase(phase) { state.phase = phase; state.phaseTime = 0; }

function throwCast() {
  const boatBoost = [1, 1.3, 1.55][state.gear.boat];
  const dist = (0.25 + (state.power / 100) * 0.75) * boatBoost;
  state.castZone = Math.min(1, dist);
  const targetX = 430 + state.castZone * 520;
  state.cast = { x: ROD_TIP.x, y: ROD_TIP.y, fromX: ROD_TIP.x, fromY: ROD_TIP.y, toX: targetX, toY: VIEW.horizon + 44 + state.castZone * 60, t: 0 };
  setPhase('casting');
  say(state.power >= 68 && state.power <= 88 ? 'Lemparan emas! Zona ikan besar.' : 'Pelampung meluncur…', 1.6);
}

function scheduleBite() {
  const bait = BAITS[state.baitIndex];
  const gearBait = [1, 0.6, 0.45][state.gear.bait];
  state.biteTimer = range(state.rng, 2.2, 5.2) * bait.biteMul * gearBait * state.weather.biteMul;
}

function hookFish() {
  const rareMul = BAITS[state.baitIndex].rareMul * [1, 1.3, 2][state.gear.bait];
  const species = rollSpecies(state.rng, SPECIES, state.castZone, rareMul);
  const weightKg = rollWeight(state.rng, species);
  state.fight = startFight(species, weightKg, state.gear.rod, state.rng);
  setPhase('fight');
  say(`${species.name} ${kgText(weightKg)} menyambar!`, 2.2);
}

function landCatch() {
  const f = state.fight;
  const value = Math.round(f.species.price * f.weightKg);
  state.lastCatch = { species: f.species, weightKg: f.weightKg, value };
  state.catches.push(state.lastCatch);
  state.fight = null;
  setPhase('caught');
  say(`Dapat! ${f.species.name} ${kgText(f.weightKg)} = ${rupiah(value)}`, 3);
}

function handlePress(press) {
  if (press === 'pause') { state.paused = !state.paused; return; }
  if (press === 'log') { state.overlay = state.overlay === 'log' ? null : 'log'; return; }
  if (press === 'shop') { state.overlay = state.overlay === 'shop' ? null : 'shop'; return; }
  if (press === 'close') { state.overlay = null; return; }
  if (press.startsWith('bait-')) {
    state.baitIndex = Number(press.slice(5)) - 1;
    say('Umpan: ' + BAITS[state.baitIndex].name, 1.4);
    return;
  }
  if (press === 'sell' && state.overlay === 'shop') {
    if (!state.catches.length) { say('Keranjang kosong — tangkap dulu!', 1.8); return; }
    const gain = sellAllValue(state.catches);
    state.money += gain;
    state.soldValue += gain;
    say(`Terjual semua: +${rupiah(gain)}`, 2.6);
    state.catches = [];
    return;
  }
  if (press.startsWith('buy-') && state.overlay === 'shop') {
    const ladder = SHOP[Number(press.slice(4)) - 4];
    const next = state.gear[ladder.id] + 1;
    if (next >= ladder.tiers.length) { say(ladder.name + ' sudah tier tertinggi!', 1.8); return; }
    const tier = ladder.tiers[next];
    if (state.money < tier.price) { say('Uang kurang untuk ' + tier.name, 1.8); return; }
    state.money -= tier.price;
    state.gear[ladder.id] = next;
    say(`Upgrade: ${tier.name} — ${tier.effect}`, 2.8);
    return;
  }
  if (state.overlay || state.paused) return;
  if (press === 'confirm' && state.phase === 'dayend') {
    const keep = { money: state.money, gear: state.gear };
    state = newDay(makeRng(seed + Math.floor(state.time)));
    state.money = keep.money; state.gear = keep.gear;
    say('Hari baru, laut baru. Selamat mancing!', 3);
    return;
  }
  if (press === 'action-down') {
    if (state.phase === 'idle') { state.power = 0; state.powerDir = 1; setPhase('charging'); }
    else if (state.phase === 'bite') hookFish();
    else if (state.phase === 'caught' && state.phaseTime > 0.7) setPhase('idle');
  }
  if (press === 'action-up' && state.phase === 'charging') throwCast();
}

function step(dt) {
  state.time += dt;
  state.phaseTime += dt;
  if (!state.overlay && state.phase !== 'dayend') {
    state.hour += dt / DAY.secondsPerHour;
    if (state.hour >= DAY.endHour) { state.hour = DAY.endHour; setPhase('dayend'); }
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      state.weatherTimer = range(state.rng, 70, 130);
      const next = WEATHER[Math.floor(state.rng() * WEATHER.length)];
      if (next.id !== state.weather.id) { state.weather = next; say('Cuaca berubah: ' + next.name, 2.2); }
    }
  }
  const lure = (state.phase === 'waiting' || state.phase === 'bite') ? state.bobber : null;
  updateShadowFish(state.shadowFish, dt, state.time, lure);

  switch (state.phase) {
    case 'charging':
      state.power += state.powerDir * 88 * dt;
      if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
      break;
    case 'casting': {
      const c = state.cast;
      c.t += dt * 1.7;
      const t = Math.min(1, c.t);
      c.x = c.fromX + (c.toX - c.fromX) * t;
      c.y = c.fromY + (c.toY - c.fromY) * t - Math.sin(t * Math.PI) * 150;
      if (t >= 1) {
        state.bobber = { x: c.toX, y: c.toY };
        scheduleBite();
        setPhase('waiting');
      }
      break;
    }
    case 'waiting':
      state.biteTimer -= dt;
      if (state.biteTimer <= 0) { state.biteWindow = 0.95; setPhase('bite'); say('Ada gigitan!', 1); }
      break;
    case 'bite':
      state.biteWindow -= dt;
      if (state.biteWindow <= 0) {
        say('Ikan lepas… terlalu lambat hook.', 2);
        setPhase('idle');
      }
      break;
    case 'fight': {
      const result = stepFight(state.fight, dt, input.held, state.rng, state.time);
      if (result === 'caught') landCatch();
      else if (result === 'snapped') { say('Tali putus! Tegangan terlalu tinggi.', 2.6); state.fight = null; setPhase('idle'); }
      else if (result === 'escaped') { say('Ikan kabur membawa umpan…', 2.4); state.fight = null; setPhase('idle'); }
      break;
    }
    case 'caught':
      if (state.phaseTime > 3.4) setPhase('idle');
      break;
    default:
      break;
  }
}

function draw() {
  render(ctx, state, state.time);
  if (state.overlay === 'log') drawLogPanel(ctx, state, state.time);
  if (state.overlay === 'shop') drawShopPanel(ctx, state, state.time);
}

let last = performance.now();
let accumulator = 0;
let frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  for (const press of input.drain()) handlePress(press);
  if (!state.frozen && !state.paused) {
    accumulator += dt;
    while (accumulator >= 1 / 60) { step(1 / 60); accumulator -= 1 / 60; }
  }
  draw();
  frames++;
  if (frames === 3) window.__shotReady = true;
}
requestAnimationFrame(frame);

// Headless playtest hook: plays one full cast → bite → hook → fight → catch
// through the real step function, reeling only when tension is safe.
window.__autopilot = () => {
  const before = state.catches.length;
  handlePress('action-down');
  for (let i = 0; i < 90 && state.phase === 'charging'; i++) step(1 / 60);
  handlePress('action-up');
  for (let i = 0; i < 60 * 30 && state.phase !== 'bite'; i++) step(1 / 60);
  if (state.phase !== 'bite') return { ok: false, phase: state.phase, reason: 'no bite' };
  handlePress('action-down');
  input.held = false;
  for (let i = 0; i < 60 * 90 && state.phase === 'fight'; i++) {
    const f = state.fight;
    input.held = !f.surging && f.tension < f.safeLimit * 0.78;
    step(1 / 60);
  }
  input.held = false;
  const caught = state.catches.length > before;
  const c = state.lastCatch;
  return {
    ok: caught, phase: state.phase,
    species: c ? c.species.name : null,
    weightKg: c ? Number(c.weightKg.toFixed(2)) : null,
    value: c ? c.value : null,
    catchCount: state.catches.length,
  };
};
window.__state = () => ({
  phase: state.phase, catches: state.catches.length, hour: state.hour,
  money: state.money, overlay: state.overlay,
});

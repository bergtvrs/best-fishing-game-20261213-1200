// Screenshot scenes behind ?shot=fight|cast|log|shop&seed=1. Each stages a
// real mid-day state — a basket already counted, the log already priced —
// then freezes the clock, so the frame is deterministic and shows the game
// at its richest: a fish on the line, the cast, the log, the shop.

import { SPECIES, VIEW } from './config.js';
import { startFight } from './fight.js';

const byId = (id) => SPECIES.find((s) => s.id === id);
const catchOf = (id, weightKg) => {
  const species = byId(id);
  return { species, weightKg, value: Math.round(species.price * weightKg) };
};

// A full day's basket: fourteen counted fish worth most of the daily
// target, nine of twelve species lit — the epics are still out there.
export function prefillDay(state) {
  state.catches = [
    catchOf('selar', 0.58), catchOf('kembung', 0.92), catchOf('baronang', 1.18),
    catchOf('tongkol', 2.05), catchOf('kakap', 2.61), catchOf('bawal', 1.94),
    catchOf('kerapu', 1.72), catchOf('tenggiri', 2.18), catchOf('tongkol', 1.47),
    catchOf('kuwe', 2.24), catchOf('kakap', 1.83), catchOf('selar', 0.71),
    catchOf('kembung', 1.02), catchOf('baronang', 0.86),
  ];
  state.soldValue = 186000;
  state.money = 1240000;
  state.gear = { rod: 1, bait: 1, boat: 1 };
  state.baitIndex = 1;
}

export function stageShot(state, scene, rng) {
  state.frozen = true;
  state.time = 12.34;
  state.hour = 17.65;               // golden dusk for every frame
  prefillDay(state);

  if (scene === 'fight') {
    // Cover: a big red snapper leaping on a bent line, tension in the yellow.
    state.phase = 'fight';
    const f = startFight(byId('kakap'), 3.42, state.gear.rod, rng);
    f.progress = 46; f.tension = 96; f.surging = true; f.leaping = 0.52;
    f.fishX = 724; f.fishY = VIEW.horizon - 74; f.fishAngle = -0.32;
    state.fight = f;
    state.message = 'Kakap Merah 3,42 kg melawan!';
    state.messageUntil = 999;
  } else if (scene === 'cast') {
    // The cast landed far, the power that sent it, a shadow closing in.
    state.phase = 'waiting';
    state.power = 78;
    state.showPower = true;
    state.bobber = { x: 848, y: VIEW.horizon + 52 };
    state.castZone = 0.78;
    const bold = state.shadowFish[0];
    bold.x = 792; bold.y = VIEW.horizon + 96; bold.dir = 1; bold.len = 96;
    state.shadowFish[1].x = 660; state.shadowFish[1].y = VIEW.horizon + 150;
    state.shadowFish[2].x = 952; state.shadowFish[2].y = VIEW.horizon + 128;
    state.message = 'Bayangan besar mendekati pelampung…';
    state.messageUntil = 999;
  } else if (scene === 'log') {
    state.phase = 'idle';
    state.overlay = 'log';
  } else if (scene === 'shop') {
    state.phase = 'idle';
    state.overlay = 'shop';
    // A fresh basket to sell, mid-upgrade ladders.
    state.catches = state.catches.slice(6);
    state.gear = { rod: 1, bait: 0, boat: 1 };
  }
}

// Keyboard and mouse, one small surface: a held flag for the cast/hook/reel
// button (Space or mouse press — the whole game is one button deep), plus a
// queue of one-shot key presses the loop drains each frame so no tap is lost.

export function createInput(canvas) {
  const input = { held: false, presses: [], pointerX: 0, pointerY: 0 };

  const press = (key) => { if (input.presses.length < 24) input.presses.push(key); };

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') { input.held = true; press('action-down'); e.preventDefault(); }
    else if (e.key === '1' || e.key === '2' || e.key === '3') press('bait-' + e.key);
    else if (e.key === '4' || e.key === '5' || e.key === '6') press('buy-' + e.key);
    else if (e.key === 'l' || e.key === 'L') press('log');
    else if (e.key === 'b' || e.key === 'B') press('shop');
    else if (e.key === 'j' || e.key === 'J') press('sell');
    else if (e.key === 'p' || e.key === 'P') press('pause');
    else if (e.key === 'Escape') press('close');
    else if (e.key === 'Enter') press('confirm');
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { input.held = false; press('action-up'); }
  });

  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    input.pointerX = ((e.clientX - r.left) / r.width) * 1280;
    input.pointerY = ((e.clientY - r.top) / r.height) * 800;
  };
  canvas.addEventListener('pointerdown', (e) => {
    toGame(e);
    input.held = true;
    press('action-down');
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', toGame);
  canvas.addEventListener('pointerup', () => { input.held = false; press('action-up'); });
  canvas.addEventListener('pointercancel', () => { input.held = false; press('action-up'); });

  input.drain = () => { const p = input.presses; input.presses = []; return p; };
  return input;
}

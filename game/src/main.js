'use strict';
/* Brineledger boot: canvas, keyboard + mouse, game loop, staged screenshots. */
(() => {
  const canvas = document.getElementById('game');
  BL.ctx = canvas.getContext('2d');
  BL.mouse = { x: -99, y: -99 };
  BL.input = { holding: false };
  const S = BL.S;

  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) {
    document.body.classList.add('shot');
    BL.stageShot(shot);
  } else {
    BL.load();
    if (params.get('seed')) BL.seed(parseInt(params.get('seed'), 10) || 1);
    else BL.seed((Date.now() % 2147483647) || 1);
  }

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * BL.W / r.width, y: (e.clientY - r.top) * BL.H / r.height };
  }
  function pressAction() {
    BL.audio.unlock();
    if (S.screen !== 'play' || S.paused) return;
    if (S.phase === 'idle') BL.beginCharge();
    else if (S.phase === 'waiting' || S.phase === 'bite') BL.strike();
    else if (S.phase === 'caught') BL.dismissCatch();
  }
  function releaseAction() {
    if (S.screen === 'play' && S.phase === 'charging') BL.releaseCast();
  }

  canvas.addEventListener('pointermove', e => { BL.mouse = toGame(e); });
  canvas.addEventListener('pointerdown', e => {
    BL.mouse = toGame(e);
    /* buttons first, topmost last-drawn wins */
    for (let i = BL.buttons.length - 1; i >= 0; i--) {
      const b = BL.buttons[i];
      if (BL.mouse.x >= b.x && BL.mouse.x <= b.x + b.w && BL.mouse.y >= b.y && BL.mouse.y <= b.y + b.h) {
        BL.audio.unlock(); b.fn(); return;
      }
    }
    BL.input.holding = true;
    pressAction();
  });
  window.addEventListener('pointerup', () => {
    if (BL.input.holding) releaseAction();
    BL.input.holding = false;
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    BL.audio.unlock();
    if (k === 'm') { BL.say(BL.audio.toggleMute() ? 'Sound off.' : 'Sound on.', 1.6); return; }
    if (k === 'p' || k === 'escape') {
      if (S.screen === 'play') S.paused = !S.paused;
      else if (S.screen !== 'title' && S.screen !== 'summary') S.screen = 'play';
      return;
    }
    if (S.screen === 'title') {
      if (k === 'enter' || k === ' ') BL.startMode('career');
      return;
    }
    if (S.screen !== 'play') {
      if (k === 'l' || k === 's' || k === 'o' || k === 'h') S.screen = { l: 'log', s: 'shop', o: 'orders', h: 'help' }[k];
      if (k === 'enter' && S.screen === 'summary') { if (S.summary && S.summary.kind === 'day') BL.nextDay(); else S.screen = 'title'; }
      return;
    }
    if (k === ' ') { BL.input.holding = true; pressAction(); }
    else if (k === 'arrowleft' || k === 'a') S.aim = Math.max(-1, S.aim - 1);
    else if (k === 'arrowright' || k === 'd') S.aim = Math.min(1, S.aim + 1);
    else if (k === 'arrowup' || k === 'w') { S.depth = Math.min(3, S.depth + 1); BL.say(`Depth: ${['', 'Shallow', 'Mid-water', 'Deep'][S.depth]}`, 1.4); }
    else if (k === 'arrowdown') { S.depth = Math.max(1, S.depth - 1); BL.say(`Depth: ${['', 'Shallow', 'Mid-water', 'Deep'][S.depth]}`, 1.4); }
    else if (k === 'b') {
      for (let i = 1; i <= BL.BAITS.length; i++) {
        const n = (S.bait + i) % BL.BAITS.length;
        if (S.baits[n] > 0) { S.bait = n; BL.say(`Bait: ${BL.BAITS[n].name} ×${S.baits[n]}`, 1.8); break; }
      }
    }
    else if (k >= '1' && k <= '5') {
      const i = +k - 1, w = BL.WATERS[i];
      if (S.level < w.unlock) { BL.say(`${w.name} opens at level ${w.unlock}.`); BL.audio.deny(); }
      else if (S.phase === 'idle') { S.water = i; BL.say(`${w.name} — ${w.desc}`, 3.6); }
    }
    else if (k === 'l') S.screen = 'log';
    else if (k === 's') S.screen = 'shop';
    else if (k === 'o') S.screen = 'orders';
    else if (k === 'h') S.screen = 'help';
    else if (k === 'enter' && S.phase === 'caught') BL.dismissCatch();
  });
  window.addEventListener('keyup', e => {
    if (e.key === ' ') { releaseAction(); BL.input.holding = false; }
  });

  let last = performance.now(), elapsed = shot ? 4.2 : 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!shot) elapsed += dt;
    else elapsed += dt * .12; /* staged scenes drift gently, stay composed */
    BL.update(shot ? 0 : dt, BL.input);
    BL.draw(elapsed);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__brineledger = BL; /* playtest hook */
})();

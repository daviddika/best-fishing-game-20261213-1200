'use strict';
/* Synthesized WebAudio: plops, reel clicks, splashes, fanfares, water ambience. */
BL.audio = (() => {
  let ctx = null, master = null, muted = false, amb = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = .5; master.connect(ctx.destination);
      startAmbience(); return true;
    } catch (e) { return false; }
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure() || muted) return;
    const t = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol || .2, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol, freq, delay) {
    if (!ensure() || muted) return;
    const t = ctx.currentTime + (delay || 0), n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900; f.Q.value = .8;
    const g = ctx.createGain(); g.gain.value = vol || .2;
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  function startAmbience() {
    const n = ctx.sampleRate * 3, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = .05;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = .13; lg.gain.value = .025;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
    amb = g;
  }
  return {
    unlock: ensure,
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : .5; return muted; },
    get muted() { return muted; },
    cast() { noise(.35, .12, 1600); tone(520, .3, 'sine', .05, 180); },
    plop() { tone(340, .16, 'sine', .22, 90); noise(.12, .1, 700); },
    nibble() { tone(880, .07, 'triangle', .1); },
    bite() { tone(1180, .12, 'triangle', .2); tone(1560, .16, 'triangle', .18, null, .08); noise(.25, .18, 1100); },
    reel() { tone(1900 + Math.random() * 500, .03, 'square', .025); },
    surge() { noise(.4, .16, 600); tone(160, .35, 'sawtooth', .05, 90); },
    splash() { noise(.5, .22, 900); tone(300, .3, 'sine', .1, 80); },
    snap() { tone(1400, .2, 'sawtooth', .16, 200); noise(.2, .2, 2400); },
    coin() { tone(1320, .1, 'triangle', .16); tone(1760, .18, 'triangle', .16, null, .07); },
    fanfare(rarity) {
      const base = [523, 587, 659, 784, 1046];
      const notes = rarity >= 3 ? base.concat([1318, 1568]) : base.slice(0, 3 + rarity);
      notes.forEach((f, i) => tone(f, .34, 'triangle', .18, null, i * .11));
    },
    ui() { tone(740, .06, 'triangle', .08); },
    deny() { tone(220, .16, 'square', .07, 160); },
    thunder() { noise(1.4, .3, 140); },
    dayEnd() { [392, 494, 587, 784].forEach((f, i) => tone(f, .5, 'sine', .14, null, i * .16)); },
  };
})();

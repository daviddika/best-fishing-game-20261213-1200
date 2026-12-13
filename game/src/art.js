'use strict';
/* All art painted in code: skies, waters, piers, angler, and 28 vector fish. */
BL.art = (() => {
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function panel(c, x, y, w, h, fill) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
    rr(c, x, y, w, h, 14); c.fillStyle = fill || 'rgba(16,34,44,.88)'; c.fill();
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(232,196,124,.75)'; c.lineWidth = 2; c.stroke();
    rr(c, x + 5, y + 5, w - 10, h - 10, 10);
    c.strokeStyle = 'rgba(232,196,124,.22)'; c.lineWidth = 1; c.stroke();
    c.restore();
  }
  function text(c, s, x, y, size, color, align, weight, font) {
    c.fillStyle = color || '#f4e8cf';
    c.font = `${weight || ''} ${size}px ${font || "Georgia, 'Times New Roman', serif"}`.trim();
    c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    c.fillText(s, x, y);
  }
  function seededRand(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  /* A fish, facing right, centred at (x,y), body length len. */
  function fish(c, x, y, len, s, flip, t, alpha) {
    const h = len * (s.pattern === 'eel' ? .16 : s.pattern === 'ray' ? .3 : .34);
    c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1);
    if (alpha !== undefined) c.globalAlpha = alpha;
    const wag = Math.sin((t || 0) * 6 + x * .01) * len * .05;
    /* tail */
    c.fillStyle = s.fin;
    c.beginPath();
    if (s.pattern === 'tentacle') {
      for (let i = 0; i < 5; i++) {
        const ty = -h * .5 + i * h * .25;
        c.moveTo(-len * .32, ty);
        c.quadraticCurveTo(-len * .55, ty + wag + Math.sin((t || 0) * 5 + i) * 8, -len * .62, ty + h * .3);
        c.quadraticCurveTo(-len * .48, ty + h * .18, -len * .32, ty + h * .16);
      }
    } else if (s.pattern === 'eel') {
      c.moveTo(-len * .3, 0);
      c.quadraticCurveTo(-len * .48, wag - h * .4, -len * .6, wag);
      c.quadraticCurveTo(-len * .48, wag + h * .4, -len * .3, 0);
    } else {
      c.moveTo(-len * .3, 0);
      c.lineTo(-len * .56, -h * .95 + wag);
      c.quadraticCurveTo(-len * .44, wag, -len * .56, h * .95 + wag);
      c.closePath();
    }
    c.fill();
    /* body */
    const g = c.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0, s.body); g.addColorStop(.62, s.body); g.addColorStop(1, s.belly);
    c.fillStyle = g; c.beginPath();
    if (s.pattern === 'ray') {
      c.moveTo(len * .5, 0);
      c.quadraticCurveTo(len * .05, -h * 1.5, -len * .5, -h * .2);
      c.quadraticCurveTo(-len * .1, h * .55, len * .5, 0);
    } else {
      c.moveTo(len * .5, 0);
      c.quadraticCurveTo(len * .18, -h, -len * .34, -h * .34);
      c.quadraticCurveTo(-len * .42, 0, -len * .34, h * .34);
      c.quadraticCurveTo(len * .18, h, len * .5, 0);
    }
    c.fill();
    /* dorsal + pectoral fins */
    c.fillStyle = s.fin;
    c.beginPath(); c.moveTo(-len * .05, -h * .78);
    c.quadraticCurveTo(len * .08, -h * 1.45, len * .24, -h * .6);
    c.quadraticCurveTo(len * .05, -h * .45, -len * .05, -h * .78); c.fill();
    c.save(); c.translate(len * .12, h * .34); c.rotate(.7 + Math.sin((t || 0) * 7) * .18);
    c.beginPath(); c.ellipse(0, h * .3, len * .07, h * .42, 0, 0, 7); c.fill(); c.restore();
    /* patterns, clipped to body */
    c.save(); c.clip();
    if (s.pattern === 'bars') {
      c.fillStyle = 'rgba(20,30,30,.4)';
      for (let i = 0; i < 5; i++) { c.save(); c.translate(len * (.3 - i * .15), 0); c.rotate(.25); c.fillRect(-len * .028, -h, len * .056, h * 2); c.restore(); }
    } else if (s.pattern === 'spots' || s.pattern === 'speckle' || s.pattern === 'bubbles') {
      const rnd = seededRand(s.name.length * 977 + 13);
      c.fillStyle = s.pattern === 'bubbles' ? 'rgba(255,255,255,.55)' : 'rgba(24,36,28,.45)';
      const n = s.pattern === 'speckle' ? 46 : 22;
      for (let i = 0; i < n; i++) {
        const px = (rnd() - .42) * len * .82, py = (rnd() - .5) * h * 1.5;
        c.beginPath(); c.arc(px, py, len * (s.pattern === 'bubbles' ? .022 : .014) * (0.6 + rnd()), 0, 7); c.fill();
      }
    } else if (s.pattern === 'scales' || s.pattern === 'plates') {
      c.strokeStyle = 'rgba(255,246,210,.4)'; c.lineWidth = Math.max(1, len * .008);
      for (let row = -2; row <= 2; row++) for (let i = 0; i < 7; i++) {
        c.beginPath(); c.arc(len * (.34 - i * .11) + (row % 2) * len * .05, row * h * .36, len * .062, .15 * Math.PI, .85 * Math.PI); c.stroke();
      }
      if (s.pattern === 'plates') { c.fillStyle = 'rgba(240,248,248,.5)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(len * (.3 - i * .12), -h * .8); c.lineTo(len * (.36 - i * .12), -h * 1.12); c.lineTo(len * (.42 - i * .12), -h * .8); c.fill(); } }
    } else if (s.pattern === 'koi') {
      c.fillStyle = s.fin;
      const rnd = seededRand(4242);
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse((rnd() - .35) * len * .7, (rnd() - .5) * h, len * .11, h * .34, rnd(), 0, 7); c.fill(); }
    } else if (s.pattern === 'stars' || s.pattern === 'aurora') {
      const rnd = seededRand(s.name.length * 331 + 7);
      for (let i = 0; i < 30; i++) {
        c.fillStyle = s.pattern === 'aurora' ? ['rgba(127,255,196,.7)', 'rgba(199,146,234,.7)', 'rgba(120,220,255,.7)'][i % 3] : 'rgba(255,244,190,.85)';
        const px = (rnd() - .42) * len * .85, py = (rnd() - .5) * h * 1.5, r = len * .012;
        c.beginPath(); c.moveTo(px, py - r * 2); c.lineTo(px + r * .6, py - r * .6); c.lineTo(px + r * 2, py); c.lineTo(px + r * .6, py + r * .6); c.lineTo(px, py + r * 2); c.lineTo(px - r * .6, py + r * .6); c.lineTo(px - r * 2, py); c.lineTo(px - r * .6, py - r * .6); c.closePath(); c.fill();
      }
    }
    /* gill */
    c.strokeStyle = 'rgba(15,25,30,.4)'; c.lineWidth = Math.max(1.2, len * .012);
    c.beginPath(); c.arc(len * .26, 0, h * .72, -1.1, 1.1); c.stroke();
    c.restore();
    if (s.pattern === 'whisker') {
      c.strokeStyle = s.belly; c.lineWidth = Math.max(1.4, len * .014); c.lineCap = 'round';
      for (const dy of [-.28, .05, .38]) {
        c.beginPath(); c.moveTo(len * .46, h * dy);
        c.quadraticCurveTo(len * .68, h * (dy + .25), len * .8, h * (dy + .7)); c.stroke();
      }
    }
    /* eye + mouth */
    c.fillStyle = '#fff'; c.beginPath(); c.arc(len * .36, -h * .3, len * .045, 0, 7); c.fill();
    c.fillStyle = '#14202a'; c.beginPath(); c.arc(len * .375, -h * .3, len * .026, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(len * .385, -h * .36, len * .01, 0, 7); c.fill();
    c.strokeStyle = 'rgba(15,25,30,.55)'; c.lineWidth = Math.max(1.2, len * .011);
    c.beginPath(); c.arc(len * .47, h * .12, len * .045, .4, 2.2); c.stroke();
    c.restore();
  }

  /* Full scenery for a water. hour 6..22, weather index, t seconds. */
  function scenery(c, W, H, water, hour, weather, t) {
    const dusk = Math.max(0, 1 - Math.abs(hour - 19.4) / 2.2);
    const night = Math.max(0, Math.min(1, (hour - 19.6) / 1.6)) + (water.name.includes('Moonlit') ? .55 : 0);
    const sky = c.createLinearGradient(0, 0, 0, H * .58);
    sky.addColorStop(0, water.sky[0]); sky.addColorStop(1, water.sky[1]);
    c.fillStyle = sky; c.fillRect(0, 0, W, H * .6);
    if (dusk > .05) { const dg = c.createLinearGradient(0, H * .2, 0, H * .6); dg.addColorStop(0, 'rgba(255,140,70,0)'); dg.addColorStop(1, `rgba(255,120,60,${.5 * dusk})`); c.fillStyle = dg; c.fillRect(0, H * .2, W, H * .4); }
    if (night > .15) { c.fillStyle = `rgba(10,16,44,${.45 * Math.min(1, night)})`; c.fillRect(0, 0, W, H * .6); }
    /* stars + moon */
    if (night > .2) {
      const rnd = seededRand(99);
      c.fillStyle = `rgba(255,250,220,${.8 * Math.min(1, night)})`;
      for (let i = 0; i < 90; i++) { const x = rnd() * W, y = rnd() * H * .42; c.fillRect(x, y, rnd() > .85 ? 2.4 : 1.3, rnd() > .85 ? 2.4 : 1.3); }
      c.fillStyle = '#f6efce'; c.beginPath(); c.arc(W * .83, H * .14, 30, 0, 7); c.fill();
      c.fillStyle = 'rgba(160,170,200,.5)';
      c.beginPath(); c.arc(W * .83 - 10, H * .14 - 6, 6, 0, 7); c.fill();
      c.beginPath(); c.arc(W * .83 + 9, H * .14 + 11, 4.4, 0, 7); c.fill();
    } else {
      const sunX = W * (0.14 + (hour - 6) / 16 * .68), sunY = H * (.42 - Math.sin(Math.max(0, (hour - 6) / 13) * Math.PI) * .3);
      const sg = c.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
      sg.addColorStop(0, 'rgba(255,246,200,.95)'); sg.addColorStop(.25, 'rgba(255,220,140,.55)'); sg.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = sg; c.fillRect(sunX - 140, sunY - 140, 280, 280);
      c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(sunX, sunY, 27, 0, 7); c.fill();
    }
    /* clouds */
    const cloudN = weather === 4 ? 9 : weather === 2 ? 7 : 5;
    for (let i = 0; i < cloudN; i++) {
      const cx = ((i * 293 + t * (6 + i * 1.7)) % (W + 340)) - 170;
      const cy = 46 + (i * 53) % 130, s = .75 + (i % 3) * .34;
      c.fillStyle = weather >= 2 ? 'rgba(90,105,120,.72)' : 'rgba(255,255,255,.82)';
      if (night > .3) c.fillStyle = 'rgba(40,50,80,.75)';
      for (const [dx, dy, r] of [[0, 0, 42], [38, 6, 32], [-40, 8, 30], [8, -16, 30]]) {
        c.beginPath(); c.ellipse(cx + dx * s, cy + dy * s, r * s, r * .52 * s, 0, 0, 7); c.fill();
      }
    }
    /* far + near hills with tree line */
    hillLayer(c, W, H, H * .47, 46, water.hill, 1234, .55);
    hillLayer(c, W, H, H * .545, 34, water.hill2, 777, .8);
    if (night > .15) { c.fillStyle = `rgba(8,12,34,${.35 * Math.min(1, night)})`; c.fillRect(0, H * .36, W, H * .24); }
    /* water body */
    const wy = H * .575;
    const wg = c.createLinearGradient(0, wy, 0, H);
    wg.addColorStop(0, water.water[0]); wg.addColorStop(.35, water.water[1]); wg.addColorStop(1, '#081e2c');
    c.fillStyle = wg; c.fillRect(0, wy, W, H - wy);
    /* sun/moon glitter path */
    const gx = night > .3 ? W * .83 : W * (0.14 + (hour - 6) / 16 * .68);
    for (let i = 0; i < 46; i++) {
      const yy = wy + 8 + i * (H - wy - 14) / 46;
      const spread = 26 + i * 3.4;
      const off = Math.sin(t * 1.7 + i * 2.3) * spread * .55;
      c.fillStyle = night > .3 ? 'rgba(246,239,206,.34)' : 'rgba(255,240,190,.4)';
      c.fillRect(gx + off - spread * .3, yy, spread * .6, 2.2);
    }
    /* wavelets */
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.6; c.lineCap = 'round';
    const rnd = seededRand(5150);
    for (let i = 0; i < 64; i++) {
      const x = rnd() * W, y = wy + 12 + rnd() * (H - wy - 26), len = 14 + rnd() * 42;
      const ph = Math.sin(t * 1.4 + i * 1.7) * 5;
      c.beginPath(); c.moveTo(x + ph, y); c.quadraticCurveTo(x + ph + len / 2, y - 3.4, x + ph + len, y); c.stroke();
    }
    /* shoreline reeds, right bank */
    reeds(c, W - 26, wy + 66, t, 1); reeds(c, 18, wy + 96, t, -1);
    /* weather */
    if (weather === 2 || weather === 4) {
      c.strokeStyle = 'rgba(210,230,245,.55)'; c.lineWidth = 1.6;
      const rrnd = seededRand(31);
      for (let i = 0; i < (weather === 4 ? 150 : 95); i++) {
        const x = (rrnd() * (W + 160) + t * 260) % (W + 160) - 80;
        const y = (rrnd() * H + t * 640) % H;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 17); c.stroke();
      }
    }
    if (weather === 3) {
      for (let i = 0; i < 6; i++) {
        const fy = wy - 60 + i * 44, fx = Math.sin(t * .16 + i * 2) * 90;
        const fg = c.createLinearGradient(0, fy, 0, fy + 52);
        fg.addColorStop(0, 'rgba(235,242,244,0)'); fg.addColorStop(.5, 'rgba(235,242,244,.34)'); fg.addColorStop(1, 'rgba(235,242,244,0)');
        c.fillStyle = fg; c.fillRect(fx - 80, fy, W + 160, 52);
      }
    }
    return wy;
  }
  function hillLayer(c, W, H, baseY, amp, color, seed, treeScale) {
    const rnd = seededRand(seed);
    c.fillStyle = color; c.beginPath(); c.moveTo(0, H * .6);
    const pts = [];
    for (let x = 0; x <= W; x += 64) { const y = baseY - Math.abs(Math.sin(x * .004 + seed)) * amp - rnd() * 12; pts.push([x, y]); c.lineTo(x, y); }
    c.lineTo(W, H * .6); c.closePath(); c.fill();
    /* pines */
    c.fillStyle = 'rgba(18,42,30,.85)';
    for (let i = 0; i < 42; i++) {
      const x = rnd() * W, y = baseY - Math.abs(Math.sin(x * .004 + seed)) * amp + 8 + rnd() * 22;
      const s = (15 + rnd() * 22) * treeScale;
      c.beginPath(); c.moveTo(x, y - s); c.lineTo(x - s * .34, y); c.lineTo(x + s * .34, y); c.closePath(); c.fill();
      c.fillRect(x - 1.6, y, 3.2, s * .22);
    }
  }
  function reeds(c, x, baseY, t, dir) {
    c.strokeStyle = '#3f6b3a'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const rx = x + dir * i * 9, sway = Math.sin(t * 1.3 + i * 1.4) * 6;
      const hgt = 74 + (i * 37) % 52;
      c.beginPath(); c.moveTo(rx, baseY);
      c.quadraticCurveTo(rx + sway * .4, baseY - hgt * .6, rx + sway, baseY - hgt); c.stroke();
      if (i % 3 === 0) { c.fillStyle = '#7a5230'; c.beginPath(); c.ellipse(rx + sway, baseY - hgt - 8, 4.4, 13, sway * .02, 0, 7); c.fill(); }
    }
  }

  /* Pier + angler. Returns rod tip position for a given rod angle/bend. */
  function pierAndAngler(c, W, H, water, t, rodAngle, bend, reeling) {
    const deckY = H * .655, deckX = 56, deckW = 348;
    /* posts */
    c.fillStyle = '#4a3826';
    for (const px of [deckX + 18, deckX + 128, deckX + 238, deckX + deckW - 24]) {
      c.fillRect(px, deckY, 15, H * .24);
      c.fillStyle = 'rgba(255,255,255,.16)';
      c.beginPath(); c.ellipse(px + 7, deckY + H * .235, 24 + Math.sin(t * 2 + px) * 4, 4.4, 0, 0, 7); c.fill();
      c.fillStyle = '#4a3826';
    }
    /* deck planks */
    for (let i = 0; i < 9; i++) {
      c.fillStyle = i % 2 ? water.dock : shade(water.dock, -14);
      c.fillRect(deckX + i * (deckW / 9), deckY - 13, deckW / 9 - 2.5, 15);
    }
    c.fillStyle = shade(water.dock, -30); c.fillRect(deckX, deckY + 2, deckW, 7);
    /* crate, bucket, lantern, creel */
    c.fillStyle = '#9a7448'; c.fillRect(deckX + 24, deckY - 52, 52, 40);
    c.strokeStyle = '#6b4f2e'; c.lineWidth = 3; c.strokeRect(deckX + 24, deckY - 52, 52, 40);
    c.beginPath(); c.moveTo(deckX + 24, deckY - 52); c.lineTo(deckX + 76, deckY - 12); c.moveTo(deckX + 76, deckY - 52); c.lineTo(deckX + 24, deckY - 12); c.stroke();
    c.fillStyle = '#b8452e'; c.beginPath();
    c.moveTo(deckX + 92, deckY - 40); c.lineTo(deckX + 128, deckY - 40); c.lineTo(deckX + 122, deckY - 12); c.lineTo(deckX + 98, deckY - 12); c.closePath(); c.fill();
    c.fillStyle = '#7fd0dd'; c.beginPath(); c.ellipse(deckX + 110, deckY - 40, 18, 4.6, 0, 0, 7); c.fill();
    fish(c, deckX + 110, deckY - 44, 34, BL.SPECIES[1], false, t * 2);
    /* lantern post */
    c.fillStyle = '#3d2c1c'; c.fillRect(deckX + deckW - 40, deckY - 128, 7, 116);
    const lg = c.createRadialGradient(deckX + deckW - 36, deckY - 138, 2, deckX + deckW - 36, deckY - 138, 62);
    lg.addColorStop(0, 'rgba(255,214,130,.85)'); lg.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = lg; c.fillRect(deckX + deckW - 100, deckY - 202, 128, 128);
    c.fillStyle = '#2c2118'; rr(c, deckX + deckW - 48, deckY - 152, 24, 30, 4); c.fill();
    c.fillStyle = '#ffd98a'; rr(c, deckX + deckW - 44, deckY - 148, 16, 22, 3); c.fill();

    /* angler */
    const ax = deckX + 212, ay = deckY - 13;
    const bob = Math.sin(t * 1.8) * 1.6, lean = reeling ? Math.sin(t * 9) * .05 - .08 : 0;
    c.save(); c.translate(ax, ay + bob); c.rotate(lean);
    /* legs + boots */
    c.strokeStyle = '#37455c'; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, -52); c.lineTo(-13, -4); c.moveTo(7, -52); c.lineTo(17, -4); c.stroke();
    c.fillStyle = '#2c2118'; c.fillRect(-24, -8, 22, 8); c.fillRect(8, -8, 24, 8);
    /* coat */
    const coat = c.createLinearGradient(0, -118, 0, -46);
    coat.addColorStop(0, '#c95f38'); coat.addColorStop(1, '#9a4226');
    c.fillStyle = coat; c.beginPath();
    c.moveTo(-19, -48); c.quadraticCurveTo(-24, -104, -10, -116);
    c.lineTo(14, -116); c.quadraticCurveTo(25, -100, 20, -48);
    c.quadraticCurveTo(0, -40, -19, -48); c.fill();
    c.fillStyle = '#f2d49b'; c.fillRect(-2, -116, 5, 66);
    /* scarf */
    c.fillStyle = '#2e7d74'; c.beginPath(); c.ellipse(2, -114, 15, 7, 0, 0, 7); c.fill();
    c.save(); c.translate(-12, -110); c.rotate(Math.sin(t * 2.6) * .22 + .5);
    c.fillRect(-5, 0, 10, 34); c.restore();
    /* head + hat */
    c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(3, -132, 16, 0, 7); c.fill();
    c.fillStyle = '#5a4030'; c.beginPath(); c.arc(-2, -124, 11, .2, 2.6); c.fill(); /* beard */
    c.fillStyle = '#14202a'; c.beginPath(); c.arc(11, -134, 2.4, 0, 7); c.fill();
    c.fillStyle = '#d9a94e'; c.beginPath(); c.ellipse(2, -145, 27, 6.4, -.06, 0, 7); c.fill();
    c.beginPath(); c.ellipse(1, -150, 16, 11, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#2e7d74'; c.fillRect(-15, -148, 32, 5);
    /* arms to rod grip */
    const gripX = 34, gripY = -96;
    c.strokeStyle = '#b8552f'; c.lineWidth = 11;
    c.beginPath(); c.moveTo(10, -106); c.quadraticCurveTo(28, -104, gripX, gripY); c.stroke();
    c.beginPath(); c.moveTo(-8, -104); c.quadraticCurveTo(12, -88, gripX - 12, gripY + 7); c.stroke();
    c.fillStyle = '#e8b48c';
    c.beginPath(); c.arc(gripX, gripY, 6.4, 0, 7); c.fill();
    c.beginPath(); c.arc(gripX - 12, gripY + 7, 6, 0, 7); c.fill();
    /* rod: quadratic curve, tip from angle + bend */
    const rodLen = 252;
    const tipX = gripX + Math.cos(rodAngle) * rodLen;
    const tipY = gripY + Math.sin(rodAngle) * rodLen + bend * 66;
    const midX = gripX + Math.cos(rodAngle) * rodLen * .55;
    const midY = gripY + Math.sin(rodAngle) * rodLen * .55 + bend * 22;
    c.strokeStyle = '#4a3220'; c.lineWidth = 5.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(gripX - 26, gripY + 12); c.lineTo(gripX, gripY); c.stroke();
    c.strokeStyle = '#7a5230'; c.lineWidth = 3.6;
    c.beginPath(); c.moveTo(gripX, gripY); c.quadraticCurveTo(midX, midY, tipX, tipY); c.stroke();
    /* reel */
    c.fillStyle = '#c9a94e'; c.beginPath(); c.arc(gripX - 4, gripY + 13, 9, 0, 7); c.fill();
    c.fillStyle = '#6b4f2e'; c.beginPath(); c.arc(gripX - 4, gripY + 13, 4, 0, 7); c.fill();
    c.restore();
    return { x: ax + 34 + Math.cos(rodAngle) * 252, y: ay + bob - 96 + Math.sin(rodAngle) * 252 + bend * 66, gripX: ax + 34, gripY: ay + bob - 96 };
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return `rgb(${r},${g},${b})`;
  }
  function coin(c, x, y, r) {
    const g = c.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#d99a2e');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = '#9a6a1e'; c.lineWidth = 1.6; c.stroke();
    text(c, '¢', x, y + r * .42, r * 1.15, '#8a5c14', 'center', 'bold');
  }
  return { rr, panel, text, fish, scenery, pierAndAngler, coin, shade, seededRand };
})();

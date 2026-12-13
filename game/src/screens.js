'use strict';
/* Brineledger rendering: play scene, HUD, title, log, shop, orders, summary. */
BL.screens = (() => {
  const A = BL.art, W = BL.W, H = BL.H;
  function button(c, x, y, w, h, label, fn, opts) {
    opts = opts || {};
    const hover = BL.mouse && BL.mouse.x >= x && BL.mouse.x <= x + w && BL.mouse.y >= y && BL.mouse.y <= y + h;
    A.rr(c, x, y, w, h, 9);
    c.fillStyle = opts.disabled ? 'rgba(70,80,86,.85)' : opts.primary ? (hover ? '#e8a33d' : '#c9822e') : hover ? 'rgba(64,104,120,.95)' : 'rgba(24,48,60,.92)';
    c.fill();
    c.strokeStyle = opts.primary ? '#ffe1a0' : 'rgba(232,196,124,.65)'; c.lineWidth = 1.6; c.stroke();
    A.text(c, label, x + w / 2, y + h / 2 + (opts.size || 16) * .36, opts.size || 16,
      opts.disabled ? '#9fb2ba' : opts.primary ? '#2c1a08' : '#f4e8cf', 'center', opts.bold ? 'bold' : '');
    if (!opts.disabled && fn) BL.buttons.push({ x, y, w, h, fn });
  }
  function bar(c, x, y, w, h, frac, color, label) {
    A.rr(c, x, y, w, h, h / 2); c.fillStyle = 'rgba(8,20,28,.8)'; c.fill();
    c.strokeStyle = 'rgba(244,232,207,.5)'; c.lineWidth = 1; c.stroke();
    if (frac > 0) {
      A.rr(c, x + 2, y + 2, Math.max(h - 4, (w - 4) * Math.min(1, frac)), h - 4, (h - 4) / 2);
      c.fillStyle = color; c.fill();
    }
    if (label) A.text(c, label, x + w / 2, y + h / 2 + 5, 13, '#fff8e8', 'center', 'bold');
  }
  function clockStr(hour) {
    const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function drawPlay(c, t) {
    const S = BL.S, water = BL.water();
    const wy = A.scenery(c, W, H, water, S.hour, S.weather, t);
    /* underwater fish shadows */
    for (const sh of S.shadows) {
      A.fish(c, sh.x, sh.y, sh.len, BL.SPECIES[sh.sp], sh.vx < 0, t, .34);
    }
    /* rod bend from phase */
    let rodAngle = -.62, bend = .06;
    if (S.phase === 'charging') { rodAngle = -.62 - S.charge * .0042; bend = .1 + S.charge * .004; }
    if (S.phase === 'flying') { rodAngle = -.28; bend = .02; }
    if (S.phase === 'waiting' || S.phase === 'bite') { rodAngle = -.5; bend = S.phase === 'bite' ? .55 : .14; }
    if (S.phase === 'fighting' && S.fight) { rodAngle = -.72; bend = .25 + S.fight.tension / 130; }
    if (S.phase === 'caught') { rodAngle = -1.05; bend = .3; }
    const tip = A.pierAndAngler(c, W, H, water, t, rodAngle, bend, S.phase === 'fighting' && BL.input.holding);

    /* line + bobber + hooked fish */
    const b = S.bobber;
    if (S.phase === 'fighting' && S.fight && S.hooked) {
      const f = S.fight, s = BL.SPECIES[S.hooked.sp];
      const fishLen = 92 + Math.min(120, S.hooked.kg * 13);
      const leap = f.state === 'surge' ? Math.abs(Math.sin(t * 5.2)) * 46 : 0;
      const fy = f.y - leap;
      /* line to the fish's mouth, taut with a slight sag */
      c.strokeStyle = f.tension > 86 ? 'rgba(255,120,90,.95)' : 'rgba(250,248,235,.92)';
      c.lineWidth = 2.2; c.beginPath(); c.moveTo(tip.x, tip.y);
      c.quadraticCurveTo((tip.x + f.x) / 2, Math.min(tip.y, fy) - 26 + f.tension * .22, f.x - fishLen * .42, fy - 4);
      c.stroke();
      /* splash ring where line meets water */
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(f.x, wy + 42, 52 + Math.sin(t * 7) * 9, 11, 0, 0, 7); c.stroke();
      c.beginPath(); c.ellipse(f.x, wy + 42, 30 + Math.cos(t * 9) * 6, 7, 0, 0, 7); c.stroke();
      A.fish(c, f.x, fy, fishLen, s, true, t * 1.7);
      /* name plate */
      A.panel(c, f.x - 118, fy - fishLen * .42 - 52, 236, 40, 'rgba(12,28,38,.85)');
      A.text(c, `${s.name} · ${S.hooked.kg.toFixed(2)} kg`, f.x, fy - fishLen * .42 - 26, 17, BL.RARITY_COLOR[s.rarity], 'center', 'bold');
    } else if (b && ['flying', 'waiting', 'bite'].includes(S.phase)) {
      c.strokeStyle = 'rgba(250,248,235,.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(tip.x, tip.y);
      c.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) - 34, b.x, b.y);
      c.stroke();
      if (S.phase !== 'flying') {
        /* a shadow circling the bobber */
        const ang = t * 1.5;
        A.fish(c, b.x + Math.cos(ang) * 74, b.y + 58 + Math.sin(ang * 2) * 12, 74,
          BL.SPECIES[(S.day + S.water * 3) % BL.SPECIES.length], Math.sin(ang) > 0, t, .4);
      }
      const dip = S.phase === 'bite' ? 13 + Math.sin(t * 22) * 5 : Math.sin(t * 2.6) * 3;
      c.fillStyle = '#e8452e'; c.beginPath(); c.arc(b.x, b.y + dip, 10, Math.PI, 0); c.fill();
      c.fillStyle = '#fdf6e0'; c.beginPath(); c.arc(b.x, b.y + dip, 10, 0, Math.PI); c.fill();
      c.strokeStyle = '#7a2a1c'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(b.x, b.y + dip, 10, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(b.x, b.y + dip - 10); c.lineTo(b.x, b.y + dip - 24); c.stroke();
      c.fillStyle = '#ffd94e'; c.beginPath(); c.arc(b.x, b.y + dip - 27, 4.4, 0, 7); c.fill();
      if (S.phase === 'bite') {
        A.text(c, 'STRIKE!', b.x, b.y - 58 + Math.sin(t * 14) * 4, 34, '#ffd94e', 'center', 'bold');
        bar(c, b.x - 62, b.y - 48, 124, 11, Math.max(0, S.biteWindow), '#ffd94e');
      }
    } else if (S.phase === 'idle' || S.phase === 'charging') {
      /* lure dangling from rod tip */
      const lx = tip.x + Math.sin(t * 2.2) * 7, ly = tip.y + 44;
      c.strokeStyle = 'rgba(250,248,235,.85)'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(tip.x, tip.y); c.lineTo(lx, ly); c.stroke();
      c.fillStyle = '#e8452e'; c.beginPath(); c.arc(lx, ly + 5, 7, Math.PI, 0); c.fill();
      c.fillStyle = '#fdf6e0'; c.beginPath(); c.arc(lx, ly + 5, 7, 0, Math.PI); c.fill();
    }
    /* ripples + particles */
    for (const r of S.ripples) {
      c.strokeStyle = `rgba(255,255,255,${.65 * (1 - r.t / 1.6)})`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(r.x, r.y, 14 + r.t * 52, 4 + r.t * 13, 0, 0, 7); c.stroke();
    }
    for (const p of S.particles) {
      c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    drawHUD(c, t);
    if (S.phase === 'charging') drawCharge(c);
    if (S.phase === 'fighting') drawFight(c, t);
    if (S.phase === 'caught' && S.lastCatch) drawCatchCard(c, t);
    if (S.phase === 'idle' && S.screen === 'play') {
      const pulse = 1 + Math.sin(t * 3.4) * .03;
      A.text(c, S.tourney ? `Hold CLICK / SPACE to cast — ${S.tourney.castsLeft} casts left` : 'Hold CLICK / SPACE to cast',
        830, 386, 25 * pulse, 'rgba(255,248,226,.96)', 'center', 'bold');
    }
    if (S.paused) {
      c.fillStyle = 'rgba(6,16,24,.62)'; c.fillRect(0, 0, W, H);
      A.panel(c, 440, 250, 400, 210);
      A.text(c, 'Paused', 640, 322, 44, '#f4e8cf', 'center', 'bold');
      A.text(c, 'The water waits. It is good at that.', 640, 358, 18, '#cdbd97', 'center');
      button(c, 540, 384, 200, 46, 'Resume (P)', () => { S.paused = false; }, { primary: true, bold: true });
    }
  }

  function drawHUD(c, t) {
    const S = BL.S, water = BL.water();
    /* top ledger bar */
    A.panel(c, 14, 12, W - 28, 62, 'rgba(13,30,40,.9)');
    A.text(c, 'BRINELEDGER', 34, 52, 25, '#ffcf5c', 'left', 'bold');
    A.text(c, S.tourney ? 'Tournament' : `Day ${S.day}`, 238, 40, 17, '#f4e8cf', 'left', 'bold');
    A.text(c, `${clockStr(S.hour)} · ${BL.WEATHER[S.weather].icon} ${BL.WEATHER[S.weather].name}`, 238, 63, 15, '#bcd2da');
    A.text(c, water.name, 430, 40, 17, '#a8e0d8', 'left', 'bold');
    A.text(c, `Lv ${S.level}`, 430, 63, 15, '#bcd2da');
    bar(c, 478, 50, 92, 12, S.xp / BL.xpNeed(), '#7fd08c');
    A.coin(c, 606, 42, 13);
    A.text(c, `${S.coins}`, 626, 50, 21, '#ffe1a0', 'left', 'bold');
    A.text(c, 'coins', 626, 68, 12, '#bcd2da');
    /* counted catch + day's worth — always on screen */
    A.panel(c, 716, 18, 250, 50, 'rgba(24,52,44,.92)');
    A.text(c, `🎣 Caught today: ${S.dayCaught}`, 732, 41, 18, '#eafff2', 'left', 'bold');
    A.text(c, `Creel ${S.creel.length}/${BL.creelCap()} · worth ${BL.creelValue()}¢ · earned ${S.dayEarned}¢`, 732, 62, 14, '#a8d8c0');
    if (S.streak >= 2) A.text(c, `🔥 streak ×${S.streak} (+${S.streak * 4}% value)`, 984, 41, 17, '#ffb37a', 'left', 'bold');
    if (S.tourney) A.text(c, `Score ${S.tourney.score} · casts ${S.tourney.castsLeft}`, 984, 41, 18, '#ffcf5c', 'left', 'bold');
    A.text(c, `${BL.rod().name} · ${BL.BAITS[S.bait].name} ×${S.baits[S.bait]}`, 984, 63, 14, '#bcd2da');

    /* water tabs */
    BL.WATERS.forEach((w, i) => {
      const x = 14 + i * 128, locked = S.level < w.unlock;
      button(c, x, 84, 120, 34, locked ? `🔒 ${w.short} Lv${w.unlock}` : `${i + 1} ${w.short}`,
        () => { if (S.phase === 'idle') { S.water = i; BL.say(`${w.name} — ${w.desc}`, 3.6); BL.audio.ui(); } },
        { disabled: locked, size: 14, primary: S.water === i && !locked });
    });
    /* right-side menu */
    const menu = [['📖 Log (L)', 'log'], ['🏪 Shop (S)', 'shop'], ['✉ Orders (O)', 'orders'], ['? Help (H)', 'help']];
    menu.forEach(([label, scr], i) => {
      button(c, W - 158, 84 + i * 44, 144, 37, label, () => { if (S.phase !== 'fighting') { S.screen = scr; BL.audio.ui(); } }, { size: 15 });
    });
    /* bottom-left tackle box */
    A.panel(c, 14, H - 118, 430, 104, 'rgba(13,30,40,.88)');
    A.text(c, `Bait (B): ${BL.BAITS[S.bait].name} ×${S.baits[S.bait]}`, 30, H - 86, 17, '#f4e8cf', 'left', 'bold');
    A.text(c, `Depth (↑/↓): ${['', 'Shallow', 'Mid-water', 'Deep'][S.depth]} · Aim (←/→): ${S.aim === 0 ? 'centre' : S.aim < 0 ? 'near' : 'far'}`, 30, H - 60, 15, '#bcd2da');
    A.text(c, `Materials: scale ${S.materials.scale} · herb ${S.materials.herb} · feather ${S.materials.feather} · pearl ${S.materials.pearl}`, 30, H - 36, 14, '#9fc3ae');
    button(c, 330, H - 104, 98, 34, 'Sell creel', () => BL.sellAll(), { size: 14 });
    button(c, 330, H - 62, 98, 34, 'End day →', () => { if (S.phase === 'idle' && !S.tourney) BL.endDay(); }, { size: 14 });
    /* message ribbon */
    if (S.messageT > 0 && S.message) {
      c.font = "bold 19px Georgia, serif";
      const w = Math.min(820, c.measureText(S.message).width + 52);
      const busy = S.phase === 'fighting' || S.phase === 'charging';
      const ry = busy ? 128 : H - 66, rx = busy ? (W - w) / 2 : Math.min(W - w - 14, 884 - w / 2);
      A.panel(c, rx, ry, w, 44, 'rgba(20,40,34,.92)');
      A.text(c, S.message, rx + w / 2, ry + 29, 19, '#fff3d0', 'center', 'bold');
    }
    /* achievement floaters */
    S.floaters.forEach((f, i) => {
      const y = 140 + i * 40 - f.t * 14;
      c.globalAlpha = Math.min(1, 3.4 - f.t);
      A.panel(c, W / 2 - 220, y, 440, 36, 'rgba(74,54,16,.92)');
      A.text(c, f.txt, W / 2, y + 24, 17, '#ffe1a0', 'center', 'bold');
      c.globalAlpha = 1;
    });
  }

  function drawCharge(c) {
    const S = BL.S;
    A.panel(c, 470, 560, 560, 92, 'rgba(13,30,40,.9)');
    A.text(c, 'CAST POWER — release in the gold arc!', 750, 592, 19, '#f4e8cf', 'center', 'bold');
    const x = 506, w = 488;
    A.rr(c, x, 606, w, 24, 12); c.fillStyle = 'rgba(8,20,28,.85)'; c.fill();
    c.fillStyle = 'rgba(255,207,92,.85)';
    c.fillRect(x + w * .68, 606, w * .19, 24);
    const grad = c.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#57b6e8'); grad.addColorStop(.68, '#7fd08c'); grad.addColorStop(.87, '#ffcf5c'); grad.addColorStop(1, '#e8452e');
    A.rr(c, x + 2, 608, Math.max(20, (w - 4) * S.charge / 100), 20, 10);
    c.fillStyle = grad; c.fill();
    A.text(c, `${Math.round(S.charge)}`, x + w * S.charge / 100, 600, 16, '#fff', 'center', 'bold');
  }

  function drawFight(c, t) {
    const S = BL.S, f = S.fight, s = BL.SPECIES[S.hooked.sp];
    A.panel(c, 404, 556, 640, 132, 'rgba(13,30,40,.92)');
    const surging = f.state === 'surge';
    A.text(c, surging ? '⚠ IT SURGES — ease off the reel!' : f.stamina <= 0 ? 'It is tired — reel it in!' : 'Hold CLICK / SPACE to reel',
      724, 588, 21, surging ? '#ff9a7a' : '#a8e0d8', 'center', 'bold');
    A.text(c, 'Line tension', 432, 620, 15, '#bcd2da');
    bar(c, 540, 606, 380, 17, f.tension / 100, f.tension > 86 ? '#e8452e' : f.tension > 62 ? '#e8a33d' : '#7fd08c',
      `${Math.round(f.tension)}${f.tension > 86 ? ' — LINE STRAINING!' : ''}`);
    A.text(c, 'Fish stamina', 432, 650, 15, '#bcd2da');
    bar(c, 540, 636, 380, 15, Math.max(0, f.stamina) / (46 + s.fight * 42), '#57b6e8');
    A.text(c, 'Distance', 432, 678, 15, '#bcd2da');
    bar(c, 540, 664, 380, 15, 1 - f.dist / 128, '#c792ea', `${Math.max(0, Math.round(f.dist))} m to the pier`);
    /* integrity pips */
    A.text(c, `Line ${Math.max(0, Math.round(f.integrity))}%`, 948, 620, 15, f.integrity < 35 ? '#ff9a7a' : '#bcd2da', 'left', 'bold');
  }

  function drawCatchCard(c, t) {
    const S = BL.S, f = S.lastCatch, s = BL.SPECIES[f.sp];
    c.fillStyle = 'rgba(6,16,24,.45)'; c.fillRect(0, 0, W, H);
    const x = 390, y = 128, w = 500, h = 440;
    A.panel(c, x, y, w, h, 'rgba(16,38,48,.96)');
    A.text(c, f.rarity >= 4 ? '★ LEGEND LANDED ★' : f.trophy ? 'TROPHY CATCH!' : 'Caught!', W / 2, y + 52, 36, BL.RARITY_COLOR[f.rarity], 'center', 'bold');
    /* sunburst behind fish */
    c.save(); c.translate(W / 2, y + 168); c.rotate(t * .25);
    c.fillStyle = 'rgba(255,207,92,.13)';
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(190, -26); c.lineTo(190, 26); c.closePath(); c.fill(); }
    c.restore();
    A.fish(c, W / 2, y + 168, 300, s, false, t * 1.6);
    A.text(c, s.name, W / 2, y + 272, 34, '#fff3d0', 'center', 'bold');
    A.text(c, `${BL.RARITY[f.rarity]} · ${f.kg.toFixed(2)} kg · worth ${f.value} coins`, W / 2, y + 304, 19, BL.RARITY_COLOR[f.rarity], 'center');
    A.text(c, `“${s.note}”`, W / 2, y + 334, 16, '#cdbd97', 'center');
    A.text(c, `Catch #${S.dayCaught} today · creel ${S.creel.length}/${BL.creelCap()} worth ${BL.creelValue()}¢${S.streak >= 2 ? ` · streak ×${S.streak}` : ''}`,
      W / 2, y + 364, 17, '#a8d8c0', 'center', 'bold');
    if (f.drops && f.drops.length) A.text(c, `Dropped: ${f.drops.join(', ')}`, W / 2, y + 390, 15, '#9fc3ae', 'center');
    button(c, W / 2 - 130, y + h - 62, 260, 46, 'Keep fishing →', () => BL.dismissCatch(), { primary: true, bold: true, size: 18 });
  }

  /* ---------- title ---------- */
  function drawTitle(c, t) {
    const S = BL.S;
    A.scenery(c, W, H, BL.WATERS[2], 18.9, 1, t);
    for (const sh of [{ x: 860, y: 600, sp: 8, len: 110 }, { x: 1060, y: 652, sp: 13, len: 84 }, { x: 700, y: 668, sp: 12, len: 76 }]) {
      A.fish(c, sh.x + Math.sin(t * .7 + sh.x) * 26, sh.y, sh.len, BL.SPECIES[sh.sp], false, t, .5);
    }
    A.pierAndAngler(c, W, H, BL.WATERS[2], t, -.55, .18, false);
    c.strokeStyle = 'rgba(250,248,235,.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(512, 292); c.quadraticCurveTo(760, 250, 1006, 470); c.stroke();
    A.fish(c, 1018, 492 + Math.sin(t * 3) * 8, 168, BL.SPECIES[8], true, t * 1.8);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(1018, 458, 64 + Math.sin(t * 6) * 8, 12, 0, 0, 7); c.stroke();
    /* title plate */
    A.panel(c, 236, 62, 808, 196, 'rgba(11,28,38,.88)');
    A.text(c, 'BRINELEDGER', W / 2, 152, 76, '#ffcf5c', 'center', 'bold');
    A.text(c, '· S E V E N   W A T E R S ·', W / 2, 192, 24, '#a8e0d8', 'center', 'bold');
    A.text(c, 'Cast, fight, log and sell across five waters — every day entered in the ledger.', W / 2, 228, 18, '#e8dcc0', 'center');
    const modes = [
      ['▶  Career — days, shop, orders, legends', 'career'],
      ['🏆  Tournament — 10 casts, highest value wins', 'tourney'],
      ['📅  Daily Water — one seeded day for everyone', 'daily'],
    ];
    modes.forEach(([label, mode], i) => {
      button(c, 400, 292 + i * 64, 480, 52, label, () => BL.startMode(mode), { primary: i === 0, bold: true, size: 18 });
    });
    A.text(c, S.totalCaught ? `Welcome back: level ${S.level}, ${S.totalCaught} fish logged, ${Object.keys(S.log).length}/28 species.` :
      'Hold to charge a cast · strike on the plunge · reel against the surge.', W / 2, 512, 17, '#fff3d0', 'center');
    A.text(c, 'Keyboard + mouse · progress saves in your browser · M mute', W / 2, 694, 15, 'rgba(244,232,207,.85)', 'center');
  }

  /* ---------- overlay screens over the water ---------- */
  function overlayBase(c, t, title, sub) {
    const S = BL.S;
    A.scenery(c, W, H, BL.water(), S.hour, S.weather, t);
    c.fillStyle = 'rgba(6,16,24,.55)'; c.fillRect(0, 0, W, H);
    A.panel(c, 64, 40, W - 128, H - 80, 'rgba(13,32,42,.97)');
    A.text(c, title, 104, 102, 40, '#ffcf5c', 'left', 'bold');
    if (sub) A.text(c, sub, 104, 132, 17, '#bcd2da');
    A.coin(c, W - 300, 84, 14);
    A.text(c, `${S.coins} coins`, W - 278, 92, 20, '#ffe1a0', 'left', 'bold');
    button(c, W - 196, 58, 96, 42, '✕ Back', () => { S.screen = 'play'; }, { size: 16 });
  }

  function drawLog(c, t) {
    const S = BL.S;
    overlayBase(c, t, '📖 The Catch Log',
      `Day ${S.day} ledger: ${S.dayCaught} caught today · creel worth ${BL.creelValue()}¢ · earned ${S.dayEarned}¢ · ${Object.keys(S.log).length}/28 species logged · ${S.totalCaught} fish all-time`);
    /* species grid */
    BL.SPECIES.forEach((s, i) => {
      const col = i % 7, row = Math.floor(i / 7);
      const x = 96 + col * 158, y = 158 + row * 104, w = 148, h = 94;
      const e = S.log[i];
      A.rr(c, x, y, w, h, 10);
      c.fillStyle = e ? 'rgba(30,62,72,.95)' : 'rgba(20,34,44,.8)'; c.fill();
      c.strokeStyle = e ? BL.RARITY_COLOR[s.rarity] : 'rgba(160,175,185,.35)';
      c.lineWidth = e && s.rarity >= 3 ? 2.4 : 1.2; c.stroke();
      if (e) {
        A.fish(c, x + w / 2, y + 34, 104, s, false, t + i);
        A.text(c, s.name, x + w / 2, y + 72, 13.5, '#f4e8cf', 'center', 'bold');
        A.text(c, `×${e.n} · best ${e.best.toFixed(2)} kg`, x + w / 2, y + 88, 12.5, BL.RARITY_COLOR[s.rarity], 'center');
      } else {
        A.fish(c, x + w / 2, y + 34, 104, s, false, 0, .16);
        A.text(c, '???', x + w / 2, y + 72, 15, '#8fa5ae', 'center', 'bold');
        A.text(c, `${BL.RARITY[s.rarity]} · ${BL.WATERS[s.waters[0]].short}`, x + w / 2, y + 88, 12.5, '#71868f', 'center');
      }
    });
    /* creel + achievements strip */
    const y = 158 + 4 * 104 + 8;
    A.text(c, `Creel (${S.creel.length}/${BL.creelCap()}):`, 96, y + 24, 17, '#a8d8c0', 'left', 'bold');
    const creelTxt = S.creel.length
      ? S.creel.map(f => `${BL.SPECIES[f.sp].name} ${f.kg.toFixed(1)}kg ${f.value}¢`).join('  ·  ')
      : 'empty — the water is waiting.';
    A.text(c, creelTxt.length > 118 ? S.creel.slice(0, 4).map(f => `${BL.SPECIES[f.sp].name} ${f.kg.toFixed(1)}kg ${f.value}¢`).join('  ·  ') + `  ·  +${S.creel.length - 4} more…` : creelTxt, 96, y + 50, 14.5, '#e8dcc0');
    const got = BL.ACHIEVEMENTS.filter(a => S.achievements[a.id]);
    A.text(c, `★ Achievements ${got.length}/${BL.ACHIEVEMENTS.length}: ${got.map(a => a.name).join(' · ') || 'none yet'}`, 96, y + 76, 14.5, '#ffe1a0');
  }

  function drawShop(c, t) {
    const S = BL.S;
    overlayBase(c, t, '🏪 Dock Shop',
      `Creel: ${S.creel.length} fish worth ${BL.creelValue()}¢ · Day ${S.day} earned so far: ${S.dayEarned}¢ · materials scale ${S.materials.scale} / herb ${S.materials.herb} / feather ${S.materials.feather} / pearl ${S.materials.pearl}`);
    button(c, 896, 146, 288, 48, `Sell whole creel (+${BL.creelValue()}¢)`, () => BL.sellAll(),
      { primary: S.creel.length > 0, bold: true, size: 17, disabled: !S.creel.length });
    /* bait column */
    A.text(c, 'Bait (packs of 5)', 104, 176, 21, '#a8e0d8', 'left', 'bold');
    BL.BAITS.forEach((b, i) => {
      const y = 192 + i * 66;
      A.rr(c, 104, y, 430, 58, 10);
      c.fillStyle = S.bait === i ? 'rgba(46,92,74,.95)' : 'rgba(24,48,60,.9)'; c.fill();
      c.strokeStyle = S.bait === i ? '#7fd08c' : 'rgba(232,196,124,.4)'; c.stroke();
      A.text(c, `${b.name}  ×${S.baits[i]}`, 122, y + 26, 17, '#f4e8cf', 'left', 'bold');
      A.text(c, b.desc, 122, y + 47, 13.5, '#bcd2da');
      button(c, 428, y + 11, 92, 36, `${b.cost * 5}¢`, () => BL.buyBait(i), { size: 15, disabled: S.coins < b.cost * 5 });
    });
    /* craft column */
    A.text(c, 'Craft bait from catch drops', 570, 176, 21, '#a8e0d8', 'left', 'bold');
    BL.CRAFTS.forEach((cr, i) => {
      const y = 192 + i * 66;
      const need = Object.entries(cr.need).map(([k, n]) => `${BL.MATERIALS[k]} ${S.materials[k]}/${n}`).join(' + ');
      const ok = Object.entries(cr.need).every(([k, n]) => S.materials[k] >= n);
      A.rr(c, 570, y, 300, 58, 10); c.fillStyle = 'rgba(24,48,60,.9)'; c.fill();
      c.strokeStyle = 'rgba(232,196,124,.4)'; c.stroke();
      A.text(c, cr.label, 588, y + 26, 16, '#f4e8cf', 'left', 'bold');
      A.text(c, need, 588, y + 47, 13, ok ? '#a8d8c0' : '#c99a8a');
      button(c, 778, y + 11, 80, 36, 'Craft', () => BL.craft(i), { size: 15, disabled: !ok });
    });
    /* rods + upgrades right column */
    A.text(c, 'Rods', 896, 228, 21, '#a8e0d8', 'left', 'bold');
    BL.RODS.forEach((r, i) => {
      const y = 242 + i * 52;
      const owned = i <= S.rod;
      button(c, 896, y, 288, 44,
        `${S.rod === i ? '🎣 ' : ''}${r.name}${owned && S.rod !== i ? ' (equip)' : owned ? '' : ` — ${r.cost}¢`}`,
        () => BL.buyRod(i), { size: 14.5, disabled: !owned && S.coins < r.cost, primary: S.rod === i });
    });
    A.text(c, 'Upgrades', 104, 612, 20, '#a8e0d8', 'left', 'bold');
    BL.UPGRADES.forEach((u, i) => {
      const x = 104 + i * 272, tier = S.upgrades[u.id];
      A.rr(c, x, 624, 258, 44, 10); c.fillStyle = 'rgba(24,48,60,.9)'; c.fill();
      c.strokeStyle = 'rgba(232,196,124,.4)'; c.stroke();
      A.text(c, `${u.name} ${'●'.repeat(tier)}${'○'.repeat(3 - tier)}`, x + 14, 652, 15, '#f4e8cf', 'left', 'bold');
      if (tier < 3) button(c, x + 168, 630, 80, 32, `${u.costs[tier]}¢`, () => BL.buyUpgrade(u.id),
        { size: 14, disabled: S.coins < u.costs[tier] });
      else A.text(c, 'MAX', x + 208, 652, 15, '#7fd08c', 'center', 'bold');
    });
  }

  function drawOrders(c, t) {
    const S = BL.S;
    overlayBase(c, t, '✉ Dock Orders',
      'Fill orders from your creel for far better coin than the shop counter. New orders rotate in as you deliver.');
    S.orders.forEach((oi, i) => {
      const o = BL.ORDERS[oi], have = BL.orderProgress(oi);
      const spIdx = BL.SPECIES.findIndex(s => s.name === o.want);
      const x = 104 + i * 368, y = 176, w = 344, h = 330;
      A.panel(c, x, y, w, h, 'rgba(22,46,58,.96)');
      A.text(c, o.who, x + w / 2, y + 48, 23, '#ffcf5c', 'center', 'bold');
      A.fish(c, x + w / 2, y + 118, 190, BL.SPECIES[spIdx], false, t + i * 2);
      A.text(c, `${o.n} × ${o.want}`, x + w / 2, y + 192, 24, '#fff3d0', 'center', 'bold');
      A.text(c, `“${o.line}”`, x + w / 2, y + 224, 15.5, '#cdbd97', 'center');
      bar(c, x + 42, y + 242, w - 84, 20, Math.min(1, have / o.n), '#7fd08c', `${have} / ${o.n} in creel`);
      button(c, x + 62, y + 276, w - 124, 42, `Deliver for ${o.pay}¢`, () => BL.deliverOrder(oi),
        { primary: have >= o.n, bold: true, size: 17, disabled: have < o.n });
    });
    A.text(c, `Orders delivered all-time: ${Object.values(S.orderDone).reduce((a, b) => a + b, 0)} · Creel now: ${S.creel.length} fish worth ${BL.creelValue()}¢`,
      W / 2, 566, 18, '#a8d8c0', 'center', 'bold');
    button(c, W / 2 - 170, 592, 340, 46, 'Back to the water', () => { S.screen = 'play'; }, { primary: true, bold: true });
  }

  function drawHelp(c, t) {
    overlayBase(c, t, 'How to fish the Seven Waters', 'Everything the dockmaster would tell you, minus the tall tales.');
    const rows = [
      ['Cast', 'Hold CLICK or SPACE to charge, release in the gold arc (68–87) for a Perfect Cast. ←/→ aim, ↑/↓ choose depth: deeper = rarer, heavier, slower.'],
      ['Hook', 'Wait for the bobber to plunge and STRIKE appears — click fast. An early strike tires the fish; striking at ripples scares it off.'],
      ['Fight', 'Hold to reel while the fish rests. When it SURGES, ease off or tension strains the line. Red tension breaks line integrity.'],
      ['Waters', 'Five waters unlock by level (keys 1–5): Willow Pier, Alder River, Glassdeep Lake, Storm Cove, Moonlit Quarry — each hides a named legend.'],
      ['Day & weather', 'Days run 07:12–22:00. Rain and storms stir rare fish, fog hides legends, night favours moon species. End the day for the ledger summary.'],
      ['Economy', 'Sell the creel at the shop, fill dock orders for premium coin, craft bait from scales/herbs/feathers/pearls, upgrade rods, line, creel, boots and lamp.'],
      ['Modes', 'Career (persistent), Tournament (10 casts, value = points), Daily Water (seeded). P pause · M mute · L log · S shop · O orders · B cycle bait.'],
    ];
    rows.forEach(([k, v], i) => {
      const y = 196 + i * 62;
      A.text(c, k, 130, y, 20, '#ffcf5c', 'left', 'bold');
      /* wrap */
      c.font = '17px Georgia, serif';
      const words = v.split(' '); let line = '', ly = y;
      for (const word of words) {
        if (c.measureText(line + word).width > 880) { A.text(c, line, 300, ly, 17, '#e8dcc0'); line = ''; ly += 24; }
        line += word + ' ';
      }
      A.text(c, line, 300, ly, 17, '#e8dcc0');
    });
  }

  function drawSummary(c, t) {
    const S = BL.S, sum = S.summary || {};
    A.scenery(c, W, H, BL.water(), 20.4, S.weather, t);
    c.fillStyle = 'rgba(6,16,24,.5)'; c.fillRect(0, 0, W, H);
    A.panel(c, 340, 92, 600, 520, 'rgba(13,32,42,.97)');
    if (sum.kind === 'tourney') {
      A.text(c, '🏆 Tournament Ledger', W / 2, 168, 40, '#ffcf5c', 'center', 'bold');
      A.text(c, `${sum.caught} fish landed in 10 casts`, W / 2, 216, 21, '#e8dcc0', 'center');
      A.text(c, `Score: ${sum.score}`, W / 2, 292, 58, '#fff3d0', 'center', 'bold');
      A.text(c, `Best tournament: ${S.bestTourney}`, W / 2, 338, 19, '#a8d8c0', 'center');
      if (S.dayBest) A.fish(c, W / 2, 420, 240, BL.SPECIES[S.dayBest.sp], false, t);
      button(c, W / 2 - 150, 500, 300, 50, 'Fish again', () => { S.screen = 'title'; }, { primary: true, bold: true, size: 18 });
    } else {
      A.text(c, `Day ${sum.day} — The Ledger`, W / 2, 164, 40, '#ffcf5c', 'center', 'bold');
      const lines = [
        ['Fish caught today', `${sum.caught}`],
        ['Earned at shop & orders', `${sum.earned}¢`],
        ['Still in creel (unsold)', `${sum.creel}¢`],
        ['What the day was worth', `${sum.earned + sum.creel}¢`],
        ['Species in the log', `${sum.species}/28`],
        ['Coins in pocket', `${S.coins}¢`],
      ];
      lines.forEach(([k, v], i) => {
        const y = 224 + i * 42;
        A.text(c, k, 420, y, 20, '#bcd2da');
        A.text(c, v, 860, y, 21, i === 3 ? '#ffcf5c' : '#fff3d0', 'right', 'bold');
      });
      if (sum.best) {
        A.fish(c, 520, 512, 170, BL.SPECIES[sum.best.sp], false, t);
        A.text(c, `Best of the day: ${BL.SPECIES[sum.best.sp].name} · ${sum.best.kg.toFixed(2)} kg · ${sum.best.value}¢`,
          640, 566, 17, BL.RARITY_COLOR[sum.best.rarity], 'center', 'bold');
      }
      button(c, W / 2 - 170, 548, 340, 50, `Sleep → Day ${sum.day + 1}`, () => BL.nextDay(), { primary: true, bold: true, size: 18 });
    }
  }

  BL.draw = t => {
    const c = BL.ctx, S = BL.S;
    BL.buttons = [];
    if (S.screen === 'title') drawTitle(c, t);
    else if (S.screen === 'log') drawLog(c, t);
    else if (S.screen === 'shop') drawShop(c, t);
    else if (S.screen === 'orders') drawOrders(c, t);
    else if (S.screen === 'help') drawHelp(c, t);
    else if (S.screen === 'summary') drawSummary(c, t);
    else drawPlay(c, t);
  };
  return { button, bar };
})();

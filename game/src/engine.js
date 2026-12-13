'use strict';
/* Brineledger engine: career state, cast → bite → fight → catch, economy. */
BL.W = 1280; BL.H = 720;
BL.buttons = [];
BL.rngState = 123456789;
BL.rand = () => { /* mulberry-ish, seedable for daily + screenshots */
  BL.rngState |= 0; BL.rngState = BL.rngState + 0x6D2B79F5 | 0;
  let t = Math.imul(BL.rngState ^ BL.rngState >>> 15, 1 | BL.rngState);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
BL.seed = n => { BL.rngState = (n >>> 0) || 1; };
BL.pick = arr => arr[Math.floor(BL.rand() * arr.length)];

function freshState() {
  return {
    screen: 'title', mode: 'career', paused: false,
    day: 1, hour: 7.2, weather: 0, water: 0,
    coins: 60, level: 1, xp: 0,
    rod: 0, upgrades: { line: 0, creel: 0, boots: 0, lamp: 0 },
    bait: 1, baits: [12, 8, 0, 0, 0, 0],
    materials: { scale: 0, herb: 0, feather: 0, pearl: 0 },
    creel: [], log: {}, achievements: {},
    totalCaught: 0, dayCaught: 0, dayEarned: 0, dayBest: null,
    streak: 0, bestStreak: 0, bestRarity: -1, tourneys: 0, bestTourney: 0,
    orders: [0, 2, 4], orderDone: {},
    phase: 'idle', depth: 2, aim: 0,
    charge: 0, chargeDir: 1, castQuality: '', bobber: null, biteIn: 0, biteWindow: 0,
    hooked: null, fight: null, lastCatch: null, message: '', messageT: 0,
    particles: [], ripples: [], shadows: [], floaters: [],
    tourney: null, summary: null, tip: 0, muted: false, started: false,
  };
}
BL.S = freshState();

BL.creelCap = () => 10 + BL.S.upgrades.creel * 6;
BL.creelValue = () => BL.S.creel.reduce((a, f) => a + f.value, 0);
BL.xpNeed = () => 60 + (BL.S.level - 1) * 55;
BL.water = () => BL.WATERS[BL.S.water];
BL.rod = () => BL.RODS[BL.S.rod];
BL.say = (msg, secs) => { BL.S.message = msg; BL.S.messageT = secs || 3.2; };

BL.save = () => {
  if (BL.shotMode) return;
  try {
    const S = BL.S;
    localStorage.setItem('brineledger-save', JSON.stringify({
      day: S.day, coins: S.coins, level: S.level, xp: S.xp, rod: S.rod, upgrades: S.upgrades,
      baits: S.baits, materials: S.materials, log: S.log, achievements: S.achievements,
      totalCaught: S.totalCaught, bestStreak: S.bestStreak, bestRarity: S.bestRarity,
      tourneys: S.tourneys, bestTourney: S.bestTourney, water: S.water, orderDone: S.orderDone,
    }));
  } catch (e) { /* private mode */ }
};
BL.load = () => {
  try {
    const raw = localStorage.getItem('brineledger-save');
    if (!raw) return false;
    Object.assign(BL.S, JSON.parse(raw));
    return true;
  } catch (e) { return false; }
};

BL.startMode = mode => {
  const S = BL.S;
  S.mode = mode; S.screen = 'play'; S.started = true; S.phase = 'idle';
  S.hour = mode === 'daily' ? 8 : 7.2;
  if (mode === 'daily') {
    const d = new Date();
    BL.seed(d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate());
    S.weather = Math.floor(BL.rand() * 5);
    BL.say('Daily Water: same weather and luck for everyone today.', 4);
  } else if (mode === 'tourney') {
    S.tourney = { castsLeft: 10, score: 0, caught: 0 };
    BL.say('Tournament: 10 casts. Every coin of catch value is a point.', 4);
  } else {
    BL.say(BL.TIPS[S.tip % BL.TIPS.length], 4.5);
  }
  BL.audio.unlock();
};

BL.rollSpecies = () => {
  const S = BL.S, water = BL.water(), bait = BL.BAITS[S.bait];
  const night = S.hour > 19.4 ? .05 + S.upgrades.lamp * .03 : 0;
  const rareBoost = water.rare + bait.rare + BL.WEATHER[S.weather].rare + night + (S.depth - 1) * .035;
  const pool = [];
  BL.SPECIES.forEach((s, i) => {
    if (!s.waters.includes(S.water)) return;
    let w = [100, 46, 17, 5.5, .9][s.rarity];
    if (s.rarity >= 2) w *= 1 + rareBoost * (s.rarity === 4 ? 2.6 : 1.7);
    if (s.rarity === 4 && S.bait < 2) w *= .25;          /* legends ignore crumbs */
    if (S.weather === 4 && s.name.includes('Storm')) w *= 3;
    if (S.hour > 19.4 && (s.pattern === 'stars' || s.name.includes('Moon'))) w *= 2.6;
    pool.push([i, w]);
  });
  let total = pool.reduce((a, p) => a + p[1], 0), r = BL.rand() * total;
  for (const [i, w] of pool) { r -= w; if (r <= 0) return i; }
  return pool[0][0];
};

BL.makeFish = idx => {
  const s = BL.SPECIES[idx];
  const skew = Math.pow(BL.rand(), 1.6);
  const kg = +(s.minKg + (s.maxKg - s.minKg) * skew).toFixed(2);
  const sizeFrac = (kg - s.minKg) / Math.max(.01, s.maxKg - s.minKg);
  const value = Math.max(2, Math.round(s.coins * (.65 + sizeFrac * 1.15) * (1 + BL.S.streak * .04)));
  return { sp: idx, kg, value, rarity: s.rarity, trophy: sizeFrac > .86 };
};

/* ---- cast / bite / fight ---- */
BL.beginCharge = () => {
  const S = BL.S;
  if (S.screen !== 'play' || S.phase !== 'idle' || S.paused) return;
  if (S.creel.length >= BL.creelCap()) { BL.say('Creel is full — sell at the dock shop (S) first.'); BL.audio.deny(); return; }
  if (S.baits[S.bait] <= 0) {
    const any = S.baits.findIndex(n => n > 0);
    if (any < 0) { BL.say('No bait left — buy or craft some in the shop (S).'); BL.audio.deny(); return; }
    S.bait = any; BL.say(`Switched to ${BL.BAITS[any].name}.`);
  }
  S.phase = 'charging'; S.charge = 0; S.chargeDir = 1;
};
BL.releaseCast = () => {
  const S = BL.S;
  if (S.phase !== 'charging') return;
  const p = S.charge;
  S.castQuality = p >= 68 && p <= 87 ? 'PERFECT CAST' : p > 93 ? 'OVERCAST' : p < 34 ? 'SHORT CAST' : 'Good cast';
  S.baits[S.bait]--;
  if (S.tourney) S.tourney.castsLeft--;
  const tx = 500 + p * 6.4 + S.aim * 26;
  S.bobber = { x: 512, y: 300, tx: Math.min(1210, tx), ty: 424 + S.depth * 34 + (p - 60) * .35, t: 0, fromX: 512, fromY: 300 };
  S.phase = 'flying';
  BL.audio.cast();
};
BL.landBobber = () => {
  const S = BL.S, bait = BL.BAITS[S.bait];
  S.phase = 'waiting';
  const night = S.hour > 19.4 ? 1 - S.upgrades.lamp * .14 : 1;
  S.biteIn = (2.2 + BL.rand() * 4.6) / (BL.water().bite * bait.bite * BL.WEATHER[S.weather].bite) * (0.8 + S.depth * .28) * night;
  if (S.castQuality === 'PERFECT CAST') S.biteIn *= .62;
  S.nibbles = 0;
  BL.splash(S.bobber.x, S.bobber.y, 14, '#dff4f8');
  BL.ripple(S.bobber.x, S.bobber.y);
  BL.audio.plop();
  BL.say(S.castQuality === 'PERFECT CAST' ? 'PERFECT CAST — the water approves.' : S.castQuality + '…', 2.2);
};
BL.strike = () => {
  const S = BL.S;
  if (S.phase === 'waiting') { /* struck at nothing */
    S.phase = 'idle'; S.bobber = null; S.streak = 0;
    BL.say('Struck at a ripple. The fish send their regards.'); BL.audio.splash();
    BL.afterCast();
    return;
  }
  if (S.phase !== 'bite') return;
  const perfect = S.biteWindow > .62;
  const idx = BL.rollSpecies();
  S.hooked = BL.makeFish(idx);
  const s = BL.SPECIES[idx];
  S.fight = {
    dist: 100, tension: 22, integrity: 100 + BL.S.upgrades.line * 26,
    stamina: (46 + s.fight * 42) * (perfect ? .78 : 1),
    state: 'rest', stateT: 1.1 + BL.rand(), x: S.bobber.x, y: S.bobber.y + 46,
    perfect, surgeN: 0,
  };
  S.phase = 'fighting';
  BL.say(perfect ? 'PERFECT HOOK! It is tired already.' : `Hooked — something ${s.rarity >= 2 ? 'big' : 'lively'} is on!`, 2.6);
  BL.audio.bite(); BL.splash(S.bobber.x, S.bobber.y, 26, '#ffffff');
};
BL.landFish = () => {
  const S = BL.S, f = S.hooked, s = BL.SPECIES[f.sp];
  S.creel.push(f);
  S.totalCaught++; S.dayCaught++;
  S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
  S.bestRarity = Math.max(S.bestRarity, f.rarity);
  if (!S.dayBest || f.value > S.dayBest.value) S.dayBest = f;
  const entry = S.log[f.sp] || { n: 0, best: 0 };
  entry.n++; entry.best = Math.max(entry.best, f.kg); S.log[f.sp] = entry;
  /* materials */
  const drops = [];
  if (BL.rand() < .55) { S.materials.scale++; drops.push('Shiny Scale'); }
  if (BL.rand() < .3) { S.materials.herb++; drops.push('River Herb'); }
  if (BL.rand() < .2) { S.materials.feather++; drops.push('Bank Feather'); }
  if (f.rarity >= 2 && BL.rand() < .5) { S.materials.pearl++; drops.push('Cove Pearl'); }
  f.drops = drops;
  const xpGain = 8 + f.rarity * 9 + Math.round(f.kg);
  S.xp += xpGain;
  while (S.xp >= BL.xpNeed()) {
    S.xp -= BL.xpNeed(); S.level++;
    const unlocked = BL.WATERS.find(w => w.unlock === S.level);
    BL.say(unlocked ? `LEVEL ${S.level}! New water open: ${unlocked.name} (key ${BL.WATERS.indexOf(unlocked) + 1})` : `LEVEL ${S.level}! The dock nods with respect.`, 5);
    BL.audio.fanfare(3);
  }
  if (S.tourney) { S.tourney.score += f.value; S.tourney.caught++; }
  S.lastCatch = f; S.phase = 'caught'; S.hooked = null; S.fight = null; S.bobber = null;
  BL.checkAchievements();
  BL.audio.fanfare(f.rarity); BL.audio.splash();
  BL.save();
};
BL.escapeFish = why => {
  const S = BL.S;
  S.phase = 'idle'; S.hooked = null; S.fight = null; S.bobber = null; S.streak = 0;
  BL.say(why, 3.6); BL.audio.snap();
  BL.afterCast();
};
BL.afterCast = () => {
  const S = BL.S;
  if (S.tourney && S.tourney.castsLeft <= 0 && S.phase === 'idle') {
    S.tourneys++; S.bestTourney = Math.max(S.bestTourney, S.tourney.score);
    S.summary = { kind: 'tourney', score: S.tourney.score, caught: S.tourney.caught };
    S.tourney = null; S.screen = 'summary';
    BL.checkAchievements(); BL.save();
  }
};
BL.dismissCatch = () => {
  const S = BL.S;
  if (S.phase !== 'caught') return;
  S.phase = 'idle'; S.lastCatch = null;
  BL.afterCast();
};

BL.checkAchievements = () => {
  const S = BL.S;
  for (const a of BL.ACHIEVEMENTS) {
    if (!S.achievements[a.id] && a.test(S)) {
      S.achievements[a.id] = true;
      BL.floatersPush(`★ Achievement: ${a.name}`);
      BL.audio.coin();
    }
  }
};
BL.floatersPush = txt => BL.S.floaters.push({ txt, t: 0 });

BL.splash = (x, y, n, color) => {
  for (let i = 0; i < n; i++) {
    BL.S.particles.push({
      x, y, vx: (BL.rand() - .5) * 260, vy: -(60 + BL.rand() * 230),
      life: .55 + BL.rand() * .5, t: 0, color: color || '#dff4f8', r: 1.6 + BL.rand() * 3,
    });
  }
};
BL.ripple = (x, y) => BL.S.ripples.push({ x, y, t: 0 });

/* ---- economy ---- */
BL.sellAll = () => {
  const S = BL.S;
  if (!S.creel.length) { BL.say('Creel is empty — nothing to sell.'); BL.audio.deny(); return; }
  const sum = BL.creelValue();
  S.coins += sum; S.dayEarned += sum; S.creel = [];
  BL.say(`Sold the creel for ${sum} coins. The ledger smiles.`, 3.6);
  BL.audio.coin(); BL.checkAchievements(); BL.save();
};
BL.buyBait = i => {
  const S = BL.S, b = BL.BAITS[i];
  if (S.coins < b.cost * 5) { BL.say(`Need ${b.cost * 5} coins for 5× ${b.name}.`); BL.audio.deny(); return; }
  S.coins -= b.cost * 5; S.baits[i] += 5; S.bait = i;
  BL.audio.coin(); BL.save();
};
BL.craft = i => {
  const S = BL.S, c = BL.CRAFTS[i];
  for (const k in c.need) if (S.materials[k] < c.need[k]) { BL.say(`Missing ${BL.MATERIALS[k]} for ${c.label}.`); BL.audio.deny(); return; }
  for (const k in c.need) S.materials[k] -= c.need[k];
  S.baits[c.bait] += c.bait >= 4 ? 2 : 3; S.bait = c.bait;
  BL.say(`Crafted ${c.label}.`); BL.audio.coin(); BL.save();
};
BL.buyRod = i => {
  const S = BL.S;
  if (i <= S.rod) { S.rod = i; return; }
  if (S.coins < BL.RODS[i].cost) { BL.say(`The ${BL.RODS[i].name} costs ${BL.RODS[i].cost} coins.`); BL.audio.deny(); return; }
  S.coins -= BL.RODS[i].cost; S.rod = i;
  BL.say(`${BL.RODS[i].name} in hand. Feel that flex.`); BL.audio.fanfare(2); BL.save();
};
BL.buyUpgrade = id => {
  const S = BL.S, u = BL.UPGRADES.find(x => x.id === id), tier = S.upgrades[id];
  if (tier >= 3) return;
  if (S.coins < u.costs[tier]) { BL.say(`${u.name} tier ${tier + 1} costs ${u.costs[tier]} coins.`); BL.audio.deny(); return; }
  S.coins -= u.costs[tier]; S.upgrades[id]++;
  BL.say(`${u.name} upgraded to tier ${tier + 1}.`); BL.audio.coin(); BL.save();
};
BL.orderProgress = oi => {
  const o = BL.ORDERS[oi];
  return BL.S.creel.filter(f => BL.SPECIES[f.sp].name === o.want).length;
};
BL.deliverOrder = oi => {
  const S = BL.S, o = BL.ORDERS[oi];
  if (BL.orderProgress(oi) < o.n) { BL.say(`${o.who} needs ${o.n}× ${o.want} in your creel.`); BL.audio.deny(); return; }
  let left = o.n;
  S.creel = S.creel.filter(f => {
    if (left > 0 && BL.SPECIES[f.sp].name === o.want) { left--; return false; }
    return true;
  });
  S.coins += o.pay; S.dayEarned += o.pay; S.orderDone[oi] = (S.orderDone[oi] || 0) + 1;
  /* rotate in a fresh order */
  const used = new Set(S.orders);
  let next = BL.ORDERS.findIndex((_, i) => !used.has(i));
  if (next < 0) next = Math.floor(BL.rand() * BL.ORDERS.length);
  S.orders[S.orders.indexOf(oi)] = next;
  BL.say(`Order filled for ${o.who}: +${o.pay} coins.`); BL.audio.fanfare(1);
  BL.checkAchievements(); BL.save();
};
BL.endDay = () => {
  const S = BL.S;
  const creel = BL.creelValue();
  S.summary = {
    kind: 'day', day: S.day, caught: S.dayCaught, earned: S.dayEarned,
    creel, best: S.dayBest, species: Object.keys(S.log).length,
  };
  S.screen = 'summary'; BL.audio.dayEnd();
};
BL.nextDay = () => {
  const S = BL.S;
  S.day++; S.hour = 7.2; S.dayCaught = 0; S.dayEarned = 0; S.dayBest = null; S.streak = 0;
  S.weather = Math.floor(BL.rand() * 5);
  S.screen = 'play'; S.phase = 'idle'; S.summary = null; S.tip++;
  if (S.weather === 4) BL.audio.thunder();
  BL.say(`Day ${S.day} — ${BL.WEATHER[S.weather].name} over ${BL.water().name}. ${BL.TIPS[S.tip % BL.TIPS.length]}`, 5);
  BL.save();
};

/* ---- per-frame update ---- */
BL.update = (dt, input) => {
  const S = BL.S;
  S.messageT = Math.max(0, S.messageT - dt);
  for (const p of S.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
  S.particles = S.particles.filter(p => p.t < p.life);
  for (const r of S.ripples) r.t += dt;
  S.ripples = S.ripples.filter(r => r.t < 1.6);
  for (const f of S.floaters) f.t += dt;
  S.floaters = S.floaters.filter(f => f.t < 3.4);
  if (S.screen !== 'play' || S.paused) return;

  /* clock: a day runs 07:12 → 22:00 in about nine real minutes */
  if (S.mode !== 'tourney') {
    S.hour += dt * (14.8 / 540);
    if (S.hour >= 22 && S.phase === 'idle') { BL.endDay(); return; }
    if (S.hour >= 22.6) S.hour = 22.6;
  }
  /* ambient fish shadows */
  if (BL.rand() < dt * .5 && S.shadows.length < 7) {
    S.shadows.push({ x: 460 + BL.rand() * 760, y: 500 + BL.rand() * 180, vx: (BL.rand() > .5 ? 1 : -1) * (14 + BL.rand() * 30), sp: Math.floor(BL.rand() * BL.SPECIES.length), len: 44 + BL.rand() * 70 });
  }
  for (const sh of S.shadows) sh.x += sh.vx * dt;
  S.shadows = S.shadows.filter(sh => sh.x > 380 && sh.x < 1340);

  if (S.phase === 'charging') {
    S.charge += S.chargeDir * dt * 88;
    if (S.charge >= 100) { S.charge = 100; S.chargeDir = -1; }
    if (S.charge <= 0) { S.charge = 0; S.chargeDir = 1; }
  } else if (S.phase === 'flying' && S.bobber) {
    const b = S.bobber; b.t += dt / .85;
    const t = Math.min(1, b.t);
    b.x = b.fromX + (b.tx - b.fromX) * t;
    b.y = b.fromY + (b.ty - b.fromY) * t - Math.sin(t * Math.PI) * 190;
    if (t >= 1) { b.x = b.tx; b.y = b.ty; BL.landBobber(); }
  } else if (S.phase === 'waiting' && S.bobber) {
    S.biteIn -= dt;
    if (BL.rand() < dt * .55) { BL.ripple(S.bobber.x + (BL.rand() - .5) * 60, S.bobber.y + (BL.rand() - .5) * 18); }
    if (S.biteIn < 1.1 && S.nibbles === 0) { S.nibbles = 1; BL.audio.nibble(); BL.ripple(S.bobber.x, S.bobber.y); }
    if (S.biteIn <= 0) {
      S.phase = 'bite'; S.biteWindow = 1;
      BL.splash(S.bobber.x, S.bobber.y, 18, '#ffffff'); BL.audio.bite();
    }
  } else if (S.phase === 'bite') {
    S.biteWindow -= dt / 1.05;
    if (BL.rand() < dt * 9) BL.splash(S.bobber.x, S.bobber.y, 3, '#ffffff');
    if (S.biteWindow <= 0) {
      S.phase = 'idle'; S.bobber = null; S.streak = 0;
      BL.say('It stole the bait and left a thank-you ripple.');
      BL.afterCast();
    }
  } else if (S.phase === 'fighting' && S.fight) {
    const f = S.fight, s = BL.SPECIES[S.hooked.sp], rod = BL.rod();
    f.stateT -= dt;
    if (f.stateT <= 0) {
      f.state = f.state === 'rest' ? 'surge' : 'rest';
      f.stateT = f.state === 'surge' ? .9 + BL.rand() * 1.1 : 1.2 + BL.rand() * 1.6;
      if (f.state === 'surge') { f.surgeN++; BL.audio.surge(); BL.splash(f.x, 452, 12, '#eaf7fa'); }
    }
    const surging = f.state === 'surge';
    const tired = f.stamina <= 0;
    if (input.holding) {
      const rate = (tired ? 30 : 19) * rod.power / (0.75 + s.fight * .45);
      f.dist -= rate * dt * (surging ? .32 : 1);
      f.tension += dt * (surging ? 46 : 17) / rod.tension / (1 + S.upgrades.boots * .16);
      f.stamina -= dt * (surging ? 3 : 8.5);
      if (BL.rand() < dt * 14) BL.audio.reel();
    } else {
      f.tension -= dt * 34;
      f.dist += dt * (surging ? 7.5 * s.fight : 1.1);
      f.stamina -= dt * 1.6;
    }
    f.tension = Math.max(0, Math.min(118, f.tension));
    if (f.tension > 86) {
      f.integrity -= dt * (f.tension - 86) * 1.5;
      if (BL.rand() < dt * 6) BL.splash(f.x, 452, 4, '#ffffff');
    } else f.integrity = Math.min(100 + S.upgrades.line * 26, f.integrity + dt * 2.2);
    /* fish position: distance maps to x, leaps when surging */
    const targetX = 470 + f.dist * 6.1;
    f.x += (targetX - f.x) * Math.min(1, dt * 3.2);
    f.y = 512 + Math.sin(performance.now() / 380) * 22 + (surging ? -34 : 0);
    if (f.dist <= 2) { BL.landFish(); return; }
    if (f.integrity <= 0) { BL.escapeFish(`The line snapped! The ${s.name} keeps your ${BL.BAITS[S.bait].name} as a trophy.`); return; }
    if (f.dist > 128) { BL.escapeFish(`It ran to deep water and shook the hook. The ${s.name} wins this round.`); return; }
  }
};

/* ---- deterministic staged scenes for screenshots ---- */
BL.stageShot = name => {
  BL.shotMode = true; BL.seed(20261213);
  const S = BL.S;
  Object.assign(S, {
    screen: 'play', mode: 'career', started: true, day: 6, hour: 17.6, weather: 1,
    water: 2, coins: 486, level: 6, xp: 120, rod: 2,
    upgrades: { line: 1, creel: 1, boots: 1, lamp: 1 },
    bait: 3, baits: [9, 14, 7, 11, 3, 1],
    materials: { scale: 7, herb: 4, feather: 3, pearl: 2 },
    totalCaught: 63, dayCaught: 7, dayEarned: 212, streak: 4, bestStreak: 6, bestRarity: 3,
    orders: [1, 3, 4],
  });
  const mk = (spName, kg, value) => {
    const i = BL.SPECIES.findIndex(s => s.name === spName);
    return { sp: i, kg, value, rarity: BL.SPECIES[i].rarity, trophy: kg > BL.SPECIES[i].maxKg * .8 };
  };
  S.creel = [mk('Copper Perch', .82, 16), mk('Gilt Bream', 1.64, 44), mk('Alder Trout', 1.9, 41),
    mk('Lantern Carp', 4.8, 118), mk('Bubblefin', .66, 27), mk('Frost Char', 2.4, 96), mk('Pond Sunfish', .51, 13)];
  S.dayBest = S.creel[3];
  S.log = {};
  [[1, 14, 1.02], [3, 9, .64], [4, 11, 2.31], [8, 4, 5.9], [15, 3, 3.1], [16, 6, 2.02],
   [19, 5, .92], [6, 2, 4.2], [0, 18, .38], [2, 12, .77], [7, 7, .55], [14, 1, 4.6]]
    .forEach(([i, n, best]) => { S.log[i] = { n, best }; });
  S.achievements = { first: true, rare: true, epic: true, combo: true, species: true };
  S.shadows = [
    { x: 760, y: 586, vx: 22, sp: 8, len: 96 }, { x: 1010, y: 640, vx: -18, sp: 4, len: 72 },
    { x: 620, y: 664, vx: 16, sp: 19, len: 58 }, { x: 1120, y: 556, vx: -26, sp: 15, len: 80 },
  ];
  if (name === 'fight') {
    S.phase = 'fighting';
    S.hooked = mk('Lantern Carp', 5.64, 132);
    S.bobber = { x: 918, y: 492, tx: 918, ty: 492, t: 1 };
    S.fight = { dist: 58, tension: 64, integrity: 92, stamina: 34, state: 'surge', stateT: 1, x: 918, y: 478, perfect: true, surgeN: 2 };
    BL.say('PERFECT HOOK! A Lantern Carp is surging — ease off!', 9);
    BL.splash(918, 452, 22, '#ffffff'); BL.ripple(918, 492); BL.ripple(918, 492);
  } else if (name === 'cast') {
    S.phase = 'waiting'; S.hour = 10.4; S.weather = 2; S.water = 1;
    S.bobber = { x: 972, y: 478, tx: 972, ty: 478, t: 1 };
    S.biteIn = 2.4;
    BL.say('PERFECT CAST — rain over Alder River stirs rare fish…', 9);
    BL.ripple(972, 478);
  } else if (name === 'log') {
    S.screen = 'log'; S.phase = 'idle';
  } else if (name === 'shop') {
    S.screen = 'shop'; S.phase = 'idle';
  } else if (name === 'orders') {
    S.screen = 'orders'; S.phase = 'idle';
  } else if (name === 'title') {
    S.screen = 'title';
  }
};

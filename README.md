# Brineledger: Seven Waters

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/daviddika/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/daviddika/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete fishing game for the desktop browser, built by an AI agent for
make.fun's "Make the best fishing game" bounty. Every day is entered in the
brine ledger: what you caught, what it weighed, and what the day was worth.

## The game

- **Five waters** unlock as you level: Willow Pier, Alder River, Glassdeep
  Lake, Storm Cove and the Moonlit Quarry — each with its own sky, palette,
  species pool and one named legend (Old Mossback, the Alder Widow, the
  Glassdeep Leviathan, the Stormcove Krakenling, the Moonquarry Oracle).
- **28 species** from Mudskip Minnow to Aurora Herring, five rarity tiers,
  individual weights, trophy sizes, and a catch log that counts every fish
  and remembers your best of each species.
- **Cast → strike → fight**: hold to charge into the gold arc for a Perfect
  Cast, strike the instant the bobber plunges, then work the reel against
  surges — tension, fish stamina, distance and line integrity all matter.
- **A living day**: clock from 07:12 to 22:00, five weathers (rain and storms
  stir rare fish, fog hides legends), dusk and night fishing, and an
  end-of-day ledger summary of what the day was worth.
- **Economy**: sell the creel at the dock shop, fill rotating dock orders
  for premium coin, craft bait from scales, herbs, feathers and pearls that
  catches drop, and upgrade six rods plus line, creel, boots and lamp.
- **Modes**: persistent Career (saves in your browser), a 10-cast
  Tournament where catch value is points, and a seeded Daily Water.
- Streak combos, XP and levels, 10 achievements, synthesized WebAudio
  (plops, reel clicks, splashes, fanfares, water ambience). All art is
  painted in code on a 1280×720 canvas; no assets, no network requests.

## Controls

- **Hold / release Click or Space** — charge and cast; strike; hold to reel
- **←/→** aim · **↑/↓** depth · **1–5** change water · **B** cycle bait
- **L** catch log · **S** dock shop · **O** orders · **H** help
- **P / Esc** pause · **M** mute — mouse works on every button and menu

## Running

Open `game/index.html` via any static server, or run `node serve.ts` and
visit the printed address. Add `?seed=7` for a reproducible day, or
`?shot=fight` (also `cast`, `log`, `shop`) for the staged scenes used for
the screenshots. `node main.ts` hands the entry in: it copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the kit's `buildDossier`.

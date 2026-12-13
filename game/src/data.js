'use strict';
/* Brineledger: Seven Waters — species, waters, gear, orders, achievements. */
const BL = window.BL = {};

/* rarity: 0 common, 1 uncommon, 2 rare, 3 epic, 4 legend (boss) */
function sp(name, waters, rarity, minKg, maxKg, coins, body, belly, fin, pattern, fight, note) {
  return { name, waters, rarity, minKg, maxKg, coins, body, belly, fin, pattern, fight, note };
}
BL.RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legend'];
BL.RARITY_COLOR = ['#b8c4c9', '#7fd08c', '#57b6e8', '#c792ea', '#ffcf5c'];

BL.SPECIES = [
  sp('Mudskip Minnow', [0, 1], 0, .08, .4, 6, '#8fae7d', '#e6e2b8', '#5d7d4f', 'speckle', .25, 'Chews first, thinks later.'),
  sp('Copper Perch', [0, 1, 2], 0, .2, 1.1, 11, '#c47b3a', '#f2d49b', '#8a4d22', 'bars', .4, 'Stripes like dock planks.'),
  sp('Reed Roach', [0, 1], 0, .15, .8, 9, '#a9b8a4', '#eef0d8', '#71836a', 'plain', .32, 'Hides where the reeds gossip.'),
  sp('Pond Sunfish', [0, 2], 0, .12, .7, 10, '#e0a83e', '#f7e3a1', '#b96f2a', 'spots', .38, 'A coin that learned to swim.'),
  sp('Alder Trout', [1, 2], 1, .4, 2.4, 24, '#7d9b76', '#e8d9a8', '#4d6b4a', 'spots', .62, 'Tastes of cold shade and rain.'),
  sp('Glass Eel', [2, 3], 1, .3, 1.8, 27, '#b9d6d2', '#eef7ef', '#7fa8a3', 'eel', .55, 'Nearly invisible, entirely smug.'),
  sp('Bramble Pike', [1, 2], 1, .8, 4.5, 34, '#5f7d4a', '#d8ddae', '#3e5a30', 'speckle', .78, 'Teeth first. Manners never.'),
  sp('Salt Dace', [0, 3], 0, .1, .6, 8, '#9fc3cf', '#f0f4e4', '#63909e', 'plain', .3, 'Runs with the tide tables.'),
  sp('Lantern Carp', [0, 2, 4], 2, 1.2, 6.5, 68, '#d98a4b', '#f6dfae', '#a85a28', 'scales', .85, 'Glows faintly at dusk. Nobody knows why.'),
  sp('Velvet Catfish', [1, 4], 2, 1.5, 8, 74, '#5b5f7d', '#b9bdd6', '#3a3e5c', 'whisker', .9, 'Whiskers that read the riverbed.'),
  sp('Storm Mackerel', [3], 1, .5, 2.8, 31, '#4f7f9e', '#dceef2', '#2e5a76', 'bars', .82, 'Only bites when the sky argues.'),
  sp('Cove Mullet', [3, 0], 0, .3, 1.6, 14, '#93a8ad', '#e8eedd', '#5f7a80', 'scales', .45, 'Leaps for no reason at all.'),
  sp('Moon Koi', [4, 2], 3, 1, 5, 150, '#e8e4da', '#ffffff', '#c94f43', 'koi', .8, 'A white flag with a red seal.'),
  sp('Quarry Sturgeon', [4], 3, 4, 18, 190, '#6d7a80', '#c9d2d2', '#46545c', 'plates', 1.25, 'Older than the quarry. Older than the town.'),
  sp('Ember Salmon', [1, 3], 2, 1, 5.5, 82, '#c65f45', '#f2c49b', '#8f3b28', 'spots', 1.05, 'Swims upstream through its own legend.'),
  sp('Frost Char', [2, 4], 2, .6, 3.4, 64, '#7fa8bd', '#f0e8d8', '#c96a5a', 'spots', .88, 'Cold water, warm belly, short temper.'),
  sp('Gilt Bream', [0, 2], 1, .4, 2.2, 29, '#c9a94e', '#f4e6b0', '#94742e', 'scales', .58, 'The dock shop pays extra for shine.'),
  sp('Night Heronfish', [4, 1], 3, .8, 4.2, 138, '#3d4a6b', '#9fb2d8', '#232e4a', 'stars', 1.0, 'Only rises after the lamps are lit.'),
  sp('Thornback Ray', [3], 2, 2, 9, 96, '#7a6a58', '#d8cbb2', '#54473a', 'ray', 1.1, 'A kite that chose the seabed.'),
  sp('Bubblefin', [2, 0], 1, .2, 1, 22, '#8fd0c9', '#eafaf2', '#4f9a94', 'bubbles', .5, 'Inflates when startled. Often startled.'),
  sp('Old Mossback', [0], 4, 6, 14, 420, '#4f6b3a', '#cdd8a4', '#31471f', 'scales', 1.7, 'The pier legend. Moss for a coat, grudges for ballast.'),
  sp('The Alder Widow', [1], 4, 5, 12, 520, '#2e3448', '#aeb8d4', '#171c2c', 'stars', 1.9, 'She has snapped forty lines and counting.'),
  sp('Glassdeep Leviathan', [2], 4, 12, 30, 780, '#3a7d8c', '#cfeef0', '#1f5261', 'plates', 2.2, 'The lake is deep because it is making room.'),
  sp('Stormcove Krakenling', [3], 4, 8, 22, 900, '#7d4a6b', '#e0b8d0', '#4f2a42', 'tentacle', 2.4, 'Eight arms, all of them reeling you in.'),
  sp('Moonquarry Oracle', [4], 4, 7, 16, 860, '#8c7fc9', '#efeaff', '#5a4f96', 'stars', 2.1, 'It knows what you will catch tomorrow.'),
  sp('Waxwing Trout', [1, 4], 1, .3, 1.6, 26, '#a87d5a', '#f0dcbc', '#c94f43', 'spots', .66, 'Red-tipped fins, river-polished.'),
  sp('Silt Goby', [0, 1, 3], 0, .05, .3, 5, '#9a8a72', '#e4dcc4', '#6b5d47', 'speckle', .2, 'Small fish, enormous confidence.'),
  sp('Aurora Herring', [3, 4], 3, .4, 2, 160, '#6bb8a8', '#eafff4', '#c792ea', 'aurora', 1.15, 'Scales that borrow the northern sky.'),
];

BL.WATERS = [
  { name: 'Willow Pier', short: 'Pier', unlock: 1, sky: ['#8ec9dd', '#e8f2d8'], hill: '#5d8a5a', hill2: '#3f6b4a', water: ['#3f8fa8', '#1d5a72'], dock: '#8a6a44', desc: 'Gentle water, patient perch, one mossy legend.', bite: 1.15, rare: 0 },
  { name: 'Alder River', short: 'River', unlock: 2, sky: ['#a8d3c9', '#f2ecd2'], hill: '#4a7d55', hill2: '#2f5c3e', water: ['#3a9a8c', '#175c56'], dock: '#7d5f3d', desc: 'Fast current, trout in the shade, pike in the reeds.', bite: 1.0, rare: .04 },
  { name: 'Glassdeep Lake', short: 'Lake', unlock: 4, sky: ['#93b8e0', '#e6eef7'], hill: '#5a7d9e', hill2: '#3a5a7d', water: ['#2f7fb8', '#123f66'], dock: '#6b5a44', desc: 'Clear to the bottom. The bottom is very far down.', bite: .9, rare: .1 },
  { name: 'Storm Cove', short: 'Cove', unlock: 7, sky: ['#7d93ad', '#d8dee2'], hill: '#4a5d66', hill2: '#2e4049', water: ['#2a6b84', '#0f3449'], dock: '#5d4a38', desc: 'Salt, spray and things with too many arms.', bite: .85, rare: .16 },
  { name: 'Moonlit Quarry', short: 'Quarry', unlock: 10, sky: ['#2a3560', '#8c7fc9'], hill: '#333d5c', hill2: '#1f2742', water: ['#274a7d', '#0e2142'], dock: '#4a4238', desc: 'Flooded stone, moon koi, and an oracle below.', bite: .8, rare: .24 },
];

BL.BAITS = [
  { name: 'Bread Crumb', cost: 2, rare: 0, bite: 1.0, desc: 'Honest. Humble. Eaten.' },
  { name: 'Garden Worm', cost: 5, rare: .03, bite: 1.2, desc: 'The classic argument.' },
  { name: 'Glow Grub', cost: 14, rare: .09, bite: 1.1, desc: 'Shines where the light gives up.' },
  { name: 'Ember Fly', cost: 26, rare: .15, bite: 1.25, desc: 'Tied from riverbank feathers.' },
  { name: 'Moon Moth', cost: 48, rare: .24, bite: 1.15, desc: 'Legends check their calendars for it.' },
  { name: 'Storm Pearl Lure', cost: 90, rare: .34, bite: 1.35, desc: 'It hums before thunder.' },
];
/* crafting: materials dropped by catches */
BL.CRAFTS = [
  { bait: 2, need: { scale: 3, herb: 1 }, label: 'Glow Grub ×3' },
  { bait: 3, need: { feather: 2, herb: 2 }, label: 'Ember Fly ×3' },
  { bait: 4, need: { pearl: 1, feather: 2 }, label: 'Moon Moth ×2' },
  { bait: 5, need: { pearl: 2, scale: 4 }, label: 'Storm Pearl ×2' },
];
BL.MATERIALS = { scale: 'Shiny Scale', herb: 'River Herb', feather: 'Bank Feather', pearl: 'Cove Pearl' };

BL.RODS = [
  { name: 'Willow Switch', cost: 0, power: 1.0, tension: 1.0, desc: 'Bent, beloved, barely a rod.' },
  { name: 'Pier Bamboo', cost: 120, power: 1.25, tension: 1.15, desc: 'Flexes like it means it.' },
  { name: 'Alderheart Rod', cost: 340, power: 1.55, tension: 1.3, desc: 'River wood, river patience.' },
  { name: 'Glassdeep Carbon', cost: 820, power: 1.9, tension: 1.5, desc: 'Feather-light, lake-strong.' },
  { name: 'Stormglass Rod', cost: 1900, power: 2.35, tension: 1.75, desc: 'Forged where lightning struck sand.' },
  { name: 'Oracle Bone Rod', cost: 4200, power: 2.9, tension: 2.05, desc: 'It knows where the fish are. So will you.' },
];
BL.UPGRADES = [
  { id: 'line', name: 'Braided Line', costs: [90, 260, 700], desc: '+ line integrity each tier' },
  { id: 'creel', name: 'Bigger Creel', costs: [80, 240, 620], desc: '+6 fish carried each tier' },
  { id: 'boots', name: 'Tide Boots', costs: [110, 320, 760], desc: 'Calmer tension, steadier aim' },
  { id: 'lamp', name: 'Dock Lamp', costs: [150, 420, 980], desc: 'Night bites come faster & rarer' },
];

BL.WEATHER = [
  { name: 'Clear', bite: 1.0, rare: 0, icon: '☀' },
  { name: 'Breeze', bite: 1.12, rare: .02, icon: '≋' },
  { name: 'Rain', bite: 1.25, rare: .05, icon: '☂' },
  { name: 'Fog', bite: .9, rare: .09, icon: '☁' },
  { name: 'Storm', bite: 1.05, rare: .14, icon: '⚡' },
];

BL.ORDERS = [
  { who: 'Mara the Cook', want: 'Copper Perch', n: 3, pay: 90, line: 'Perch for the Friday pan, please.' },
  { who: 'Old Fenwick', want: 'Alder Trout', n: 2, pay: 150, line: 'Trout like the old days. No pressure.' },
  { who: 'The Dock Shop', want: 'Gilt Bream', n: 2, pay: 170, line: 'Shiny sells. Bring shine.' },
  { who: 'Sister Wren', want: 'Lantern Carp', n: 1, pay: 260, line: 'One lantern for the chapel pond.' },
  { who: 'Captain Ivo', want: 'Storm Mackerel', n: 3, pay: 300, line: 'Crew eats what the storm gives.' },
  { who: 'The Oracle (via note)', want: 'Moon Koi', n: 1, pay: 620, line: 'You already know. — O.' },
  { who: 'Mara the Cook', want: 'Ember Salmon', n: 2, pay: 430, line: 'Salmon, and make it sing.' },
  { who: 'Old Fenwick', want: 'Velvet Catfish', n: 1, pay: 340, line: 'Whiskers and all. Especially whiskers.' },
];

BL.ACHIEVEMENTS = [
  { id: 'first', name: 'First Cast', desc: 'Catch your first fish', test: s => s.totalCaught >= 1 },
  { id: 'ten', name: 'Full Stringer', desc: 'Catch 10 fish in a day', test: s => s.dayCaught >= 10 },
  { id: 'rare', name: 'Something Shiny', desc: 'Catch a Rare or better', test: s => s.bestRarity >= 2 },
  { id: 'epic', name: 'Dockside Gasps', desc: 'Catch an Epic or better', test: s => s.bestRarity >= 3 },
  { id: 'legend', name: 'Legend Landed', desc: 'Land a named legend', test: s => s.bestRarity >= 4 },
  { id: 'combo', name: 'Hot Hands', desc: 'Reach a ×5 catch streak', test: s => s.bestStreak >= 5 },
  { id: 'rich', name: 'Ledger Smiles', desc: 'Hold 1,000 coins at once', test: s => s.coins >= 1000 },
  { id: 'species', name: 'Field Naturalist', desc: 'Log 12 species', test: s => Object.keys(s.log).length >= 12 },
  { id: 'allwaters', name: 'Seven Waters', desc: 'Reach level 10', test: s => s.level >= 10 },
  { id: 'tourney', name: 'Tournament Hand', desc: 'Finish a 10-cast tournament', test: s => s.tourneys >= 1 },
];

BL.TIPS = [
  'Hold to charge the cast, release in the gold arc for a Perfect Cast.',
  'When the bobber plunges, strike fast — a Perfect Hook tires the fish.',
  'Reel while the fish rests. Ease off when it surges or the line sings.',
  'Rain and storms stir rare fish. Fog hides legends.',
  'Deeper casts (↑/↓) find heavier, rarer fish — and slower bites.',
  'Sell at the dock shop, or fill orders for far better coin.',
  'Catches drop scales, herbs, feathers and pearls for crafting bait.',
  'Each water hides one named legend. Legends remember your line.',
];

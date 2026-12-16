// All game content: cards, toys, foes, events, upgrades. No DOM in here.
(() => {
const KEY = {
  Boop: 'Tires a corgi out. At 0 Pep they fall asleep.',
  Fluff: 'Soaks up boops. Goes away at the start of your turn.',
  Treat: 'Spend these to play cards. You get more each turn.',
  Dizzy: 'Takes 50% more from boops. Wears off by 1 each turn.',
  Sleepy: 'Boops are 25% weaker. Wears off by 1 each turn.',
  Bork: 'Every boop gets this much stronger.',
  Tickles: 'Loses this much Pep each turn, then it drops by 1. Ignores Fluff.',
  Zoom: 'Fills your Zoomies bar. Every card you play adds 1.',
  Puppy: 'Boops a random rival for 2 at the end of your turn. You can have 5.',
  'One-time': 'Goes away until the next battle.',
  Pep: 'Energy to stay awake. Run out and it is nap time.',
  Mud: 'A messy card. Costs 1 Treat to wash off.',
  Burr: 'A prickly card you cannot play. Costs you 2 Pep if you are holding it when your turn ends.',
};

// text: {b} boop, {f} fluff (both show live numbers in battle), {x} plain value. [Word] links a keyword.
const C = (name, type, rar, cost, v, up, text, fx, o = {}) => ({ name, type, rar, cost, v, up, text, fx, ...o });
const T = { target: true }, ONCE = { once: true };
const CARDS = {
  // --- starters
  boop: C('Boop', 'play', 'starter', 1, { b: 6 }, { b: 9 }, '[Boop] {b}.', (g, t, v) => g.boop(t, v.b), T),
  fluff: C('Fluff Up', 'trick', 'starter', 1, { f: 5 }, { f: 8 }, '{f} [Fluff].', (g, t, v) => g.fluff(v.f)),
  bigbork: C('Big Bork', 'play', 'starter', 2, { b: 8, d: 2 }, { b: 10, d: 3 }, '[Boop] {b}. Give {d} [Dizzy].', (g, t, v) => { g.boop(t, v.b); g.give(t, 'dizzy', v.d); }, T),
  tickletoes: C('Tickle Toes', 'trick', 'starter', 1, { t: 5 }, { t: 7 }, 'Give {t} [Tickles].', (g, t, v) => g.give(t, 'tickles', v.t), T),
  flop: C('Fluffy Flop', 'play', 'starter', 1, {}, { cost: 0 }, '[Boop] as hard as your [Fluff].', (g, t) => g.boop(t, g.p.fluff), T),
  // --- common
  quicklap: C('Quick Lap', 'play', 'common', 0, { b: 4, z: 1 }, { b: 6, z: 2 }, '[Boop] {b}. {z} extra [Zoom].', (g, t, v) => { g.boop(t, v.b); g.zoomUp(v.z); }, T),
  doubleboop: C('Double Boop', 'play', 'common', 1, { b: 4 }, { b: 6 }, '[Boop] {b} twice.', (g, t, v) => { g.boop(t, v.b); g.boop(t, v.b); }, T),
  tailwag: C('Nub Wag', 'trick', 'common', 1, { f: 6, n: 1 }, { f: 9 }, '{f} [Fluff]. Draw {n}.', (g, t, v) => { g.fluff(v.f); g.draw(v.n); }),
  sniff: C('Sniff Sniff', 'trick', 'common', 1, { n: 3 }, { cost: 0 }, 'Draw {n} cards.', (g, t, v) => g.draw(v.n)),
  buttbump: C('Butt Bump', 'play', 'common', 1, { b: 5, f: 5 }, { b: 7, f: 7 }, '[Boop] {b}. {f} [Fluff].', (g, t, v) => { g.fluff(v.f); g.boop(t, v.b); }, T),
  awoo: C('Awoo!', 'play', 'common', 1, { b: 6 }, { b: 9 }, '[Boop] everyone for {b}.', (g, t, v) => g.boopAll(v.b)),
  puppyeyes: C('Puppy Eyes', 'trick', 'common', 0, { s: 2 }, { s: 3 }, 'Give {s} [Sleepy].', (g, t, v) => g.give(t, 'sleepy', v.s), T),
  fetch: C('Fetch!', 'play', 'common', 1, { b: 7, n: 1 }, { b: 10 }, '[Boop] {b}. Draw {n}.', (g, t, v) => { g.boop(t, v.b); g.draw(v.n); }, T),
  feather: C('Feather Wiggle', 'trick', 'common', 1, { t: 4, f: 4 }, { t: 6, f: 5 }, 'Give {t} [Tickles]. {f} [Fluff].', (g, t, v) => { g.give(t, 'tickles', v.t); g.fluff(v.f); }, T),
  loaf: C('Loaf Mode', 'trick', 'common', 2, { f: 14 }, { f: 19 }, '{f} [Fluff]. No legs.', (g, t, v) => g.fluff(v.f)),
  stick: C('Giant Stick', 'play', 'common', 2, { b: 15 }, { b: 21 }, '[Boop] {b}. Mind the door.', (g, t, v) => g.boop(t, v.b), T),
  sprint: C('Short King Sprint', 'play', 'common', 1, { b: 6, z: 2 }, { b: 8, z: 3 }, '[Boop] {b}. {z} extra [Zoom].', (g, t, v) => { g.boop(t, v.b); g.zoomUp(v.z); }, T),
  warmup: C('Warm-up Bork', 'play', 'common', 1, { b: 6, d: 1 }, { b: 8, d: 2 }, '[Boop] {b}. Give {d} [Dizzy].', (g, t, v) => { g.boop(t, v.b); g.give(t, 'dizzy', v.d); }, T),
  // --- uncommon
  chase: C('Chase Own Butt', 'play', 'uncommon', 1, { b: 3 }, { b: 4 }, '[Boop] {b} for each [Zoom] on your bar.', (g, t, v) => { const n = g.zoom; for (let i = 0; i < n; i++) g.boop(t, v.b); }, T),
  sploot: C('Sploot', 'trick', 'uncommon', 1, { f: 8 }, { f: 11 }, '{f} [Fluff]. Your [Fluff] stays next turn.', (g, t, v) => { g.fluff(v.f); g.p.keep = true; }),
  borkx3: C('Bork Bork Bork', 'play', 'uncommon', 1, { b: 4, n: 3 }, { n: 4 }, '[Boop] a random rival for {b}, {n} times.', (g, t, v) => { for (let i = 0; i < v.n; i++) g.boopRandom(v.b); }),
  stretch: C('Big Stretch', 'habit', 'uncommon', 1, { k: 2 }, { k: 3 }, '{k} [Bork].', (g, t, v) => g.self('bork', v.k)),
  puppypal: C('Puppy Pal', 'trick', 'uncommon', 1, { p: 1, f: 4 }, { f: 8 }, 'Call a [Puppy]. {f} [Fluff].', (g, t, v) => { g.puppy(v.p); g.fluff(v.f); }),
  snack: C('Secret Snack', 'trick', 'uncommon', 0, { e: 2 }, { e: 3 }, 'Gain {e} [Treats]. [One-time].', (g, t, v) => g.treat(v.e), ONCE),
  bellyrub: C('Belly Rub', 'trick', 'uncommon', 1, { h: 6 }, { h: 9 }, 'Get {h} [Pep] back. [One-time].', (g, t, v) => g.heal(v.h), ONCE),
  squirrel: C('SQUIRREL!', 'trick', 'uncommon', 0, { z: 4 }, { z: 6 }, '{z} extra [Zoom]. [One-time].', (g, t, v) => g.zoomUp(v.z), ONCE),
  tornado: C('Tickle Tornado', 'trick', 'uncommon', 2, { t: 6 }, { t: 9 }, 'Give everyone {t} [Tickles].', (g, t, v) => g.foesUp().forEach(f => g.give(f, 'tickles', v.t))),
  puddle: C('Mud Puddle', 'trick', 'uncommon', 1, { d: 1 }, { d: 2 }, 'Give everyone {d} [Dizzy] and {d} [Sleepy].', (g, t, v) => g.foesUp().forEach(f => { g.give(f, 'dizzy', v.d); g.give(f, 'sleepy', v.d); })),
  heel: C('Perfect Heel', 'trick', 'uncommon', 1, { f: 7, e: 1 }, { f: 11 }, '{f} [Fluff]. {e} more [Treat] next turn.', (g, t, v) => { g.fluff(v.f); g.p.nextTreats += v.e; }),
  frisbee: C('Frisbee Leap', 'play', 'uncommon', 1, { b: 7 }, { b: 10 }, '[Boop] {b}. If they are [Dizzy], get 1 [Treat] and draw 1.', (g, t, v) => { const z = t.st.dizzy > 0; g.boop(t, v.b); if (z) { g.treat(1); g.draw(1); } }, T),
  herding: C('Herding Instinct', 'habit', 'uncommon', 1, { f: 4 }, { f: 6 }, 'At the end of each turn, {f} [Fluff].', (g, t, v) => g.habit('herding', v.f)),
  dig: C('Dig Dig Dig', 'play', 'uncommon', 'X', { b: 6 }, { b: 8 }, 'Spend all [Treats]. [Boop] everyone for {b} per Treat.', (g, t, v, x) => { for (let i = 0; i < x; i++) g.boopAll(v.b); }),
  tug: C('Tug of War', 'play', 'uncommon', 2, { b: 11, k: 2 }, { b: 15, k: 3 }, '[Boop] {b}. They lose {k} [Bork].', (g, t, v) => { g.boop(t, v.b); g.give(t, 'bork', -v.k); }, T),
  // --- rare
  zoomode: C('Zoomies Mode', 'habit', 'rare', 2, { z: 3 }, { z: 5 }, 'At the start of each turn, {z} [Zoom].', (g, t, v) => g.habit('zoomode', v.z)),
  puppyparty: C('Puppy Party', 'trick', 'rare', 2, { p: 3 }, { p: 4 }, 'Call {p} [Puppies].', (g, t, v) => g.puppy(v.p)),
  school: C('Puppy School', 'habit', 'rare', 1, { b: 2 }, { b: 3 }, 'Call a [Puppy]. All puppies [Boop] for {x} more.', (g, t, v) => { g.habit('school', v.b); g.puppy(1); }, { vx: 'b' }),
  decree: C('Royal Decree', 'habit', 'rare', 3, { e: 1 }, { cost: 2 }, '{e} more [Treat] every turn.', (g, t, v) => { g.maxTreats += v.e; g.habit('decree', v.e); }),
  megabork: C('MEGA BORK', 'play', 'rare', 3, { b: 26 }, { b: 34 }, '[Boop] everyone for {b}. The neighbours heard.', (g, t, v) => g.boopAll(v.b)),
  burrito: C('Blanket Burrito', 'trick', 'rare', 2, { f: 24 }, { f: 32 }, '{f} [Fluff]. [One-time].', (g, t, v) => g.fluff(v.f), ONCE),
  laugh: C('Laugh Attack', 'trick', 'rare', 1, { m: 2 }, { m: 3 }, 'Multiply their [Tickles] by {m}. [One-time].', (g, t, v) => g.give(t, 'tickles', (t.st.tickles || 0) * (v.m - 1)), { ...T, ...ONCE }),
  cloudbutt: C('Cloud Butt', 'habit', 'rare', 2, { b: 4 }, { b: 6 }, 'When you get [Fluff], [Boop] a random rival for {x}.', (g, t, v) => g.habit('cloudbutt', v.b), { vx: 'b' }),
  goodest: C('Goodest Dog', 'play', 'rare', 1, { b: 5 }, { b: 7 }, '[Boop] {b} for each card played this turn.', (g, t, v) => { const n = g.played; for (let i = 0; i < n; i++) g.boop(t, v.b); }, T),
  tennisballs: C('Ball Is Life', 'habit', 'rare', 1, { n: 1 }, { n: 2 }, 'Get {n} free Tennis Ball{s:n} each turn.', (g, t, v) => g.habit('tennisballs', v.n)),
  giggles: C('Giggle Fit', 'habit', 'rare', 1, { t: 2 }, { t: 3 }, 'At the start of each turn, give everyone {t} [Tickles].', (g, t, v) => g.habit('giggles', v.t)),
  // --- made in battle
  tennisball: C('Tennis Ball', 'play', 'token', 0, { b: 4 }, { b: 6 }, '[Boop] {b}. [One-time].', (g, t, v) => g.boop(t, v.b), { ...T, ...ONCE }),
  mud: C('Mud', 'junk', 'junk', 1, {}, {}, 'Wash it off. [One-time].', () => {}, ONCE),
  burr: C('Burr', 'junk', 'junk', null, {}, {}, 'Prickly! Lose 2 [Pep] if held when your turn ends.', () => {}),
};

const HABITS = {
  herding: { i: 'i_fluff', n: 'Herding Instinct', d: n => `${n} Fluff at the end of each turn.` },
  zoomode: { i: 'zoom', n: 'Zoomies Mode', d: n => `${n} Zoom at the start of each turn.` },
  school: { i: 'puppy', n: 'Puppy School', d: n => `Puppies boop for ${n} more.` },
  decree: { i: 'treat', n: 'Royal Decree', d: n => `${n} more Treat${n > 1 ? 's' : ''} every turn.` },
  cloudbutt: { i: 'fluff', n: 'Cloud Butt', d: n => `Getting Fluff boops a random rival for ${n}.` },
  tennisballs: { i: 'star', n: 'Ball Is Life', d: n => `${n} free Tennis Ball${n > 1 ? 's' : ''} each turn.` },
  giggles: { i: 'tickle', n: 'Giggle Fit', d: n => `Everyone gets ${n} Tickles each turn.` },
};
const STATUS = { bork: 'Bork', dizzy: 'Dizzy', sleepy: 'Sleepy', tickles: 'Tickles' };

const HEROES = {
  biscuit: { name: 'Biscuit', kind: 'Pembroke, professional good dog', blurb: 'Big borks, solid boops. The best corgi to start with.', pep: 74, toy: 'squeaky',
    deck: ['boop', 'boop', 'boop', 'boop', 'boop', 'fluff', 'fluff', 'fluff', 'fluff', 'bigbork'] },
  pepper: { name: 'Pepper', kind: 'Tricolour, tickle scientist', blurb: 'Tickles rivals until they need a lie down.', pep: 68, toy: 'duster',
    deck: ['boop', 'boop', 'boop', 'boop', 'fluff', 'fluff', 'fluff', 'fluff', 'tickletoes', 'tickletoes'] },
  mochi: { name: 'Mochi', kind: 'Extra fluffy, mostly cloud', blurb: 'Stacks up Fluff, then flops on people with it.', pep: 70, toy: 'brush',
    deck: ['boop', 'boop', 'boop', 'boop', 'fluff', 'fluff', 'fluff', 'fluff', 'fluff', 'flop'] },
};

const TOYS = {
  squeaky: { n: 'Squeaky Bone', r: 'starter', d: 'Get 5 Pep back after every battle.' },
  duster: { n: 'Feather Duster', r: 'starter', d: 'Every battle, rivals start with 3 Tickles.' },
  brush: { n: 'Soft Brush', r: 'starter', d: 'Start every battle with 9 Fluff.' },
  tennis: { n: 'Champion Ball', r: 'toy', d: 'Start every battle with 1 Bork.' },
  bowl: { n: 'Water Bowl', r: 'toy', d: 'Draw 2 more cards on your first turn.' },
  collar: { n: 'Lucky Collar', r: 'toy', d: 'Find 30% more bones.' },
  bandana: { n: 'Red Bandana', r: 'toy', d: 'Your first boop each battle hits for 8 more.' },
  snuffle: { n: 'Snuffle Mat', r: 'toy', d: 'Pick from 4 cards instead of 3.' },
  duck: { n: 'Rubber Duck', r: 'toy', d: '1 more Treat on your first turn.' },
  rope: { n: 'Chew Rope', r: 'toy', d: 'Zoomies boop for 6 more.' },
  harness: { n: 'Racing Harness', r: 'toy', d: 'Start every battle with 3 Zoom.' },
  photo: { n: 'Puppy Photo', r: 'toy', d: 'Start every battle with a Puppy.' },
  blanket: { n: 'Cozy Blanket', r: 'toy', d: 'Naps give 15 more Pep.' },
  pb: { n: 'Peanut Butter', r: 'toy', d: '10 more max Pep, right now.' },
  shades: { n: 'Cool Shades', r: 'toy', d: 'Every battle, rivals start with 1 Sleepy.' },
  pinwheel: { n: 'Pinwheel', r: 'toy', d: 'Every battle, rivals start with 1 Dizzy.' },
  cookie: { n: 'Cookie Jar', r: 'toy', d: 'Get 12 Pep back when you visit a shop.' },
  walkie: { n: 'Bork-y Talkie', r: 'toy', d: 'Get 3 Pep back every time you get the Zoomies.' },
  cone: { n: 'Cone of Shame', r: 'toy', d: 'Once per trip, wake back up with 30% Pep.' },
  popper: { n: 'Party Popper', r: 'toy', d: 'When a rival falls asleep, get 1 Treat and draw 1.' },
  boots: { n: 'Rain Boots', r: 'toy', d: 'End your turn with no Fluff and you get 6.' },
  biscuit: { n: 'Golden Biscuit', r: 'boss', d: '1 more Treat every turn.' },
  bed: { n: 'Enormous Bed', r: 'boss', d: 'Draw 1 more card every turn.' },
  cape: { n: 'Royal Cape', r: 'boss', d: 'Keep up to 12 Fluff between turns.' },
};

// seq is the order of moves; foes loop through it from a random (or fixed) start.
const FOES = {
  puddle: { n: 'Puddles', pep: [27, 31], mv: { a: { n: 'Muddy Hug', boop: 6 }, b: { n: 'Shake Off', boop: 4, mud: 1 }, c: { n: 'Roll Around', fluff: 6 } }, seq: 'abac' },
  bee: { n: 'Bumble', pep: [13, 16], mv: { a: { n: 'Bzzt', boop: 5 }, b: { n: 'Buzz Circles', dizzy: 1 } }, seq: 'aab' },
  sprout: { n: 'Sprout', pep: [23, 27], mv: { a: { n: 'Pot Bonk', boop: 6 }, b: { n: 'Sunbathe', bork: 2, fluff: 4 } }, seq: 'aba' },
  party: { n: 'Confetti', pep: [30, 34], mv: { a: { n: 'Party Poppers', boop: 3, hits: 2 }, b: { n: 'Kazoo Solo', sleepy: 1, boop: 4 }, c: { n: 'Cake Break', heal: 5, bork: 1 } }, seq: 'abac' },
  digger: { n: 'Sir Digs-a-Lot', elite: 1, pep: [62, 66], mv: { a: { n: 'Hole in One', boop: 12 }, b: { n: 'Dirt Shower', boop: 5, burr: 1 }, c: { n: 'Dig In', fluff: 10, bork: 2 } }, seq: 'bac' },
  chef: { n: 'Chef Crumpet', elite: 1, pep: [58, 62], mv: { a: { n: 'Taste Test', bork: 2, heal: 4 }, b: { n: 'Rolling Pin', boop: 10 }, c: { n: 'Hot Soup', boop: 5, hits: 2, dizzy: 1 } }, seq: 'cba' },
  loaf: { n: 'The Big Loaf', boss: 1, pep: [118, 118], mv: { a: { n: 'Bread Roll', boop: 13 }, b: { n: 'Crumbs Everywhere', boop: 6, mud: 2 }, c: { n: 'Rise', bork: 2, fluff: 12 }, d: { n: 'Toasty Triple', boop: 5, hits: 3 } }, seq: 'bacd', start: 0 },

  surfer: { n: 'Gnarly', pep: [44, 50], mv: { a: { n: 'Big Wave', boop: 11 }, b: { n: 'Wipeout', boop: 6, hits: 2 }, c: { n: 'Chill Out', fluff: 10, heal: 4 } }, seq: 'abc' },
  lobster: { n: 'Pinchy', pep: [50, 56], mv: { a: { n: 'Pinch Pinch Pinch', boop: 4, hits: 3 }, b: { n: 'Shell Up', fluff: 11, boop: 6 } }, seq: 'aba' },
  snorkel: { n: 'Bubbles', pep: [36, 42], mv: { a: { n: 'Squirt', boop: 9 }, b: { n: 'Bubble Stream', sleepy: 2, boop: 4 }, c: { n: 'Dive', fluff: 9 } }, seq: 'bac' },
  pirate: { n: 'Scurvy', pep: [46, 52], mv: { a: { n: 'Plunder', boop: 9, steal: 8 }, b: { n: 'Cannonball', boop: 14 }, c: { n: 'Yarrr', bork: 3 } }, seq: 'acb' },
  lifeguard: { n: 'Baywoof', elite: 1, pep: [108, 114], mv: { a: { n: 'Slow-mo Run', boop: 17 }, b: { n: 'Whistle', dizzy: 2, sleepy: 1, fluff: 8 }, c: { n: 'Ring Toss', boop: 8, hits: 2 }, d: { n: 'Sunscreen', heal: 10, bork: 2 } }, seq: 'bacd' },
  shark: { n: 'Jawsome', elite: 1, pep: [100, 106], mv: { a: { n: 'Circling', bork: 3, fluff: 6 }, b: { n: 'Chomp', boop: 14 }, c: { n: 'Feeding Frenzy', boop: 5, hits: 3 } }, seq: 'cab' },
  captain: { n: 'Captain Barkbeard', boss: 1, pep: [205, 205], mv: { a: { n: 'Broadside', boop: 6, hits: 3 }, b: { n: 'Swab the Deck', boop: 9, mud: 2 }, c: { n: 'Hoist the Colours', bork: 2, fluff: 15 }, d: { n: 'Walk the Plank', boop: 21 } }, seq: 'bacd', start: 0 },

  knight: { n: 'Sir Loin', pep: [66, 74], mv: { a: { n: 'Lance', boop: 16 }, b: { n: 'Shield Wall', fluff: 15, bork: 1 }, c: { n: 'Charge', boop: 9, hits: 2 } }, seq: 'abc' },
  wizard: { n: 'Woofgang', pep: [54, 60], mv: { a: { n: 'Zap', boop: 13 }, b: { n: 'Hex', dizzy: 2, sleepy: 2 }, c: { n: 'Sparkle Storm', boop: 5, hits: 3 } }, seq: 'bac' },
  jester: { n: 'Giggles', pep: [56, 62], mv: { a: { n: 'Juggle', boop: 5, hits: 3 }, b: { n: 'Pie!', boop: 10, mud: 1 }, c: { n: 'Terrible Joke', tickles: 4 } }, seq: 'cab' },
  ghost: { n: 'Boo', pep: [50, 56], mv: { a: { n: 'Boo!', boop: 8, dizzy: 1 }, b: { n: 'Spook', boop: 15 }, c: { n: 'Fade', fluff: 14 } }, seq: 'abc' },
  dragon: { n: 'Smolder', elite: 1, pep: [156, 164], mv: { a: { n: 'Deep Breath', bork: 3, fluff: 10 }, b: { n: 'Hot Breath', boop: 8, hits: 3 }, c: { n: 'Tail Swipe', boop: 21 }, d: { n: 'Ember Burps', boop: 10, burr: 1 } }, seq: 'dabc' },
  guard: { n: 'Sergeant Floof', elite: 1, pep: [148, 154], mv: { a: { n: 'March', boop: 11, hits: 2 }, b: { n: 'Attention!', fluff: 20, bork: 2 }, c: { n: 'Salute', boop: 23 } }, seq: 'abc' },
  queen: { n: 'Queen Corgina', boss: 1, pep: [290, 290], mv: { a: { n: 'Royal Decree', dizzy: 2, sleepy: 1, fluff: 12 }, b: { n: 'Sceptre Boop', boop: 23 }, c: { n: 'Tea Time', heal: 12, bork: 3 }, d: { n: 'Royal Wave', boop: 8, hits: 3 }, e: { n: 'Curtsy', boop: 13, fluff: 14 } }, seq: 'abdce', start: 0 },
};

// pep / atk scale every rival in that act; tune these with tools/simulate.js
const ACTS = [
  { n: 'The Backyard', pep: 1.05, atk: 1.05, bg: 'yard', easy: [['puddle'], ['bee', 'bee'], ['sprout'], ['party']], hard: [['bee', 'bee', 'bee'], ['puddle', 'sprout'], ['party', 'bee'], ['sprout', 'bee']], elite: ['digger', 'chef'], boss: 'loaf' },
  { n: 'Barkside Beach', pep: 1.14, atk: 1.1, bg: 'beach', easy: [['surfer'], ['lobster'], ['pirate'], ['snorkel']], hard: [['snorkel', 'snorkel'], ['pirate', 'bee'], ['surfer', 'snorkel'], ['lobster', 'bee']], elite: ['lifeguard', 'shark'], boss: 'captain' },
  { n: 'Corgi Castle', pep: 1.22, atk: 1.12, bg: 'castle', easy: [['knight'], ['wizard'], ['jester'], ['ghost']], hard: [['ghost', 'bee'], ['wizard', 'knight'], ['jester', 'ghost'], ['ghost', 'ghost']], elite: ['dragon', 'guard'], boss: 'queen' },
];

// Event options return { t: text, pick?: 'up'|'rm'|'dup'|'swap', cards?: rarity, race?: true }
const EVENTS = {
  squirrel: { who: 'c_squirrel', n: 'A very normal squirrel', t: 'A squirrel is staring at you. It has a collar. It has very large ears. "Squeak," it says, in a deep voice.', o: [
    { n: 'Chase it!', d: 'Lose 7 Pep, pick a rare card', go: r => (r.hurt(7), { t: 'You chase it round the tree nine times. It drops something.', cards: 'rare' }) },
    { n: 'Share a snack', d: 'Get 35 bones', go: r => (r.bone(35), { t: '"Thank you, fellow d- fellow squirrel." It pays you in bones.' }) },
    { n: 'Compliment the costume', d: 'Get 12 Pep back', go: r => (r.heal(12), { t: 'It cries a little. You hug. Nobody speaks of this again.' }) }] },
  mudbath: { who: 'f_puddle', n: 'Mud spa', t: 'Puddles has opened a spa. It is a hole. The reviews are excellent.', o: [
    { n: 'Deep cleanse', d: 'Remove a card from your deck', go: () => ({ t: 'You come out a brand new dog.', pick: 'rm' }) },
    { n: 'Full roll', d: '9 more max Pep, but add a Burr', go: r => (r.maxUp(9), r.add('burr'), { t: 'Worth it. You will be finding twigs for weeks.' }) }] },
  grandma: { who: 'c_grandma', n: 'Grandma’s porch', t: '"You look thin," says Grandma, to a corgi who has never once looked thin.', o: [
    { n: 'Accept a belly rub', d: 'Get 22 Pep back', go: r => (r.heal(22), { t: 'Your back leg goes like a little motor.' }) },
    { n: 'Eat the casserole', d: '7 more max Pep', go: r => (r.maxUp(7), { t: 'You are now rounder and more powerful.' }) },
    { n: 'Borrow her scrapbook', d: 'Copy a card in your deck', go: () => ({ t: 'Grandma keeps two of everything.', pick: 'dup' }) }] },
  vet: { who: 'c_vet', n: 'The v-e-t', t: 'It was a trick. The car ride was a trick. The vet smiles and holds up a tiny flashlight.', o: [
    { n: 'Be so brave', d: 'Lose 9 Pep, get a toy', go: r => (r.hurt(9), { t: 'You only screamed twice. You earned this.', toy: r.newToy() }) },
    { n: 'Pay for the spa package', d: 'Spend 45 bones, get all your Pep back', can: r => r.bones >= 45, go: r => (r.bone(-45), r.heal(999), { t: 'Teeth brushed. Nails done. Feeling expensive.' }) },
    { n: 'Hide under the chair', d: 'Nothing happens', go: () => ({ t: 'Your butt sticks out. Everyone politely pretends not to see it.' }) }] },
  fortune: { who: 'c_fortune', n: 'Madame Woofsky', t: '"I see... a ball. No, two balls. I see a door, and someone behind it. You must bork." She slides three cards over.', o: [
    { n: 'Change my fate', d: 'Swap a card for a random better one', go: () => ({ t: 'The mists swirl. It is a humidifier. She is a fraud, but it worked.', pick: 'swap' }) },
    { n: 'Learn the old ways', d: 'Upgrade a card', go: () => ({ t: '"Sit," she whispers. You gasp. You DO know how.', pick: 'up' }) }] },
  race: { who: 'r_2', n: 'The Corgi Derby', t: 'Three corgis. Twelve very short legs. One finish line. The crowd is mostly corgis too.', race: true, o: [
    { n: 'Bet on 1', d: '30 bones, win 90', bet: 1 }, { n: 'Bet on 2', d: '30 bones, win 90', bet: 2 }, { n: 'Bet on 3', d: '30 bones, win 90', bet: 3 },
    { n: 'Just cheer', d: 'Get 8 Pep back', go: r => (r.heal(8), { t: 'You bork until your voice goes funny. Great day out.' }) }] },
  photo: { who: 'f_party', n: 'Photo booth', t: 'Confetti is running a photo booth. Every pose is a head tilt.', o: [
    { n: 'Serious portrait', d: 'Upgrade a card', go: () => ({ t: 'Chin up. Ears out. You look like a stamp.', pick: 'up' }) },
    { n: 'Silly face', d: 'Pick an uncommon card', go: () => ({ t: 'Tongue out. Eyes crossed. Art.', cards: 'uncommon' }) }] },
  hole: { who: null, n: 'A suspicious patch of dirt', t: 'It smells like treasure. Or a sandwich. Either way, paws in.', o: [
    { n: 'Dig carefully', d: 'Get 28 bones', go: r => (r.bone(28), { t: 'Someone else’s bones. Finders keepers.' }) },
    { n: 'DIG DIG DIG', d: 'Lose 8 Pep. Half the time: a toy', go: r => (r.hurt(8), r.rng() < .5 ? { t: 'Your paw hits something squeaky!', toy: r.newToy() } : { t: 'It was the sandwich. No regrets.' }) }] },
};

const UPGRADES = [
  { id: 'pepper', n: 'Invite Pepper', d: 'Play as Pepper, the tickle scientist.', i: 'p_pepper', cost: [40] },
  { id: 'mochi', n: 'Invite Mochi', d: 'Play as Mochi, who is mostly cloud.', i: 'p_mochi', cost: [40] },
  { id: 'dinner', n: 'Bigger Dinner', d: '6 more max Pep.', i: 't_bowl', cost: [25, 50, 80] },
  { id: 'jar', n: 'Bone Jar', d: 'Start with 40 more bones.', i: 't_cookie', cost: [20, 45] },
  { id: 'school', n: 'Obedience School', d: 'Start with one more upgraded card.', i: 't_photo', cost: [35, 70] },
  { id: 'reroll', n: 'Second Sniff', d: 'Swap out the cards on offer, 2 more times per trip.', i: 't_snuffle', cost: [30, 60] },
  { id: 'toybox', n: 'Toy Box', d: 'Start with a random toy.', i: 't_duck', cost: [90] },
];

// Seconds you get each turn before it ends by itself.
const TURN_SECONDS = 30;

Object.assign(globalThis, { DATA: { TURN_SECONDS, KEY, CARDS, HABITS, STATUS, HEROES, TOYS, FOES, ACTS, EVENTS, UPGRADES } });
})();

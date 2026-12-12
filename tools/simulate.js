#!/usr/bin/env node
// Balance check: simple bots play whole trips.  node tools/simulate.js [runs] [fun level]
const path = require('path');
require(path.join(__dirname, '../js/data.js')); require(path.join(__dirname, '../js/engine.js'));
const { Run, Battle, vals, cost, pick } = ENGINE, { CARDS, HEROES, EVENTS } = DATA;

function foeHit(g) { return g.foesUp().reduce((s, f) => s + (f.mv.boop ? g.calc(f, g.p, f.mv.boop) * (f.mv.hits || 1) : 0), 0); }
function score(g, c, t) {
  const d = CARDS[c.id], v = vals(c); let s = 0; const need = Math.max(0, foeHit(g) - g.p.fluff);
  const n = { doubleboop: 2, borkx3: v.n, chase: g.zoom, goodest: g.played + 1, dig: g.treats }[c.id] || 1, up = g.foesUp().length;
  let b = c.id === 'flop' ? g.calc(g.p, t, g.p.fluff) : v.b && d.type === 'play' ? g.calc(g.p, t, v.b) * n : 0;
  if (['awoo', 'megabork', 'dig'].includes(c.id)) b *= up;
  if (b) s += Math.min(b, t ? Math.max(0, t.pep + t.fluff) + 1 : b) + (t && b >= t.pep + t.fluff ? 12 : 0);
  if (v.f && d.type !== 'habit') s += Math.min(v.f, need) * 1.25 + (v.f > need ? .1 : 0);
  if (v.d) s += v.d * 3 * (d.target ? 1 : up); if (v.s) s += v.s * 2.5;
  if (v.t) s += v.t * 2 * (d.target || d.type === 'habit' ? 1 : up); if (c.id === 'laugh') s += (t.st.tickles || 0) * 2;
  if (v.n && d.type === 'trick') s += v.n * 3; if (v.e) s += v.e * 6; if (v.z) s += v.z * 2; if (v.p) s += v.p * 7; if (v.h) s += g.p.pep < g.p.max - 8 ? 6 : 0;
  if (d.type === 'habit') s += g.turn < 4 ? 14 : 5; if (c.id === 'mud') s = .5;
  const k = cost(c); return s / (k === 'X' ? g.treats : k || .4);
}
function fight(run, ids, kind) {
  const g = new Battle(run, ids, kind); g.start(); let guard = 0;
  while (!g.over && guard++ < 80) {
    for (let i = 0; i < 40 && !g.over; i++) {
      let best = null;
      for (const c of g.hand) if (g.can(c)) for (const t of CARDS[c.id].target ? g.foesUp() : [null]) { const s = score(g, c, t); if (s > 0 && (!best || s > best.s)) best = { c, t, s }; }
      if (!best) break; g.play(best.c, best.t);
    }
    if (!g.over) g.endTurn();
  }
  g.take(); return { win: g.over === 'win', turns: g.turn };
}
const W = { common: 1, uncommon: 2, rare: 3 };
function trip(hero, fun, meta) {
  const r = new Run(hero, meta, fun), log = { turns: [], died: null };
  const addCard = k => { const o = r.offer(k); const c = o.sort((a, b) => W[CARDS[b.id].rar] - W[CARDS[a.id].rar] + r.rng() - .5)[0]; if (r.deck.length < 24) r.add(c.id, c.up); };
  const upg = () => { const l = r.deck.filter(c => !c.up && CARDS[c.id].rar !== 'junk'); if (l.length) pick(r.rng, l).up = true; };
  for (;;) {
    const o = r.options(); const hurt = r.pep / r.max;
    o.sort((a, b) => val(b) - val(a)); function val(x) { return { elite: hurt > .7 ? 3 : -3, event: 2, shop: r.bones > 100 ? 2.5 : 1, battle: hurt > .4 ? 1.5 : 0, rest: 2, treasure: 3, boss: 0 }[r.nodeType(x)] + r.rng(); }
    const t = r.nodeType(o[0]); r.enter(o[0]);
    if (['battle', 'elite', 'boss'].includes(t)) {
      const e = r.encounter(t), f = fight(r, e, t); log.turns.push(f.turns);
      if (!f.win) { log.died = `${r.act + 1}:${t}:${e.join('+')}`; return { ...log, won: false, r }; }
      r.bone(r.bonesFor(t)); addCard(t); if (t === 'elite') r.gain(r.newToy());
      if (t === 'boss') { if (r.act === 2) return { ...log, won: true, r }; r.gain(r.newToy('boss')); r.nextAct(); }
    } else if (t === 'rest') { if (hurt < .6) r.heal(r.napAmount()); else upg(); }
    else if (t === 'treasure') { r.bone(r.bonesFor(t)); r.gain(r.newToy()); }
    else if (t === 'shop') { const s = r.shop(); if (r.has('cookie')) r.heal(12); for (const x of s.toys) if (r.bones >= x.p) { r.bones -= x.p; r.gain(x.t); } const b = r.deck.find(c => c.id === 'boop' && !c.up); if (b && r.bones >= s.rm) { r.bones -= s.rm; r.removes++; r.drop(b); } }
    else { const e = EVENTS[r.event()], ok = e.o.filter(x => x.go && (!x.can || x.can(r))), z = pick(r.rng, ok).go(r); if (z.toy) r.gain(z.toy); if (z.cards) addCard(z.cards); if (z.pick === 'up') upg(); if (z.pick === 'rm') r.drop(r.deck.find(c => c.id === 'boop') || r.deck[0]); if (z.pick === 'swap') r.swap(r.deck[0]); if (z.pick === 'dup') { const c = r.deck[r.deck.length - 1]; r.add(c.id, c.up); } }
  }
}
if (require.main === module) {
  const N = +process.argv[2] || 400, fun = +process.argv[3] || 0;
  for (const meta of [{}, { up: { dinner: 3, jar: 2, school: 2, toybox: 1 } }]) for (const h of Object.keys(HEROES)) {
    let w = 0, d = {}, act = [0, 0, 0, 0], tu = [], paws = 0;
    for (let i = 0; i < N; i++) { const x = trip(h, fun, meta); w += x.won; act[x.won ? 3 : x.r.act]++; if (x.died) d[x.died] = (d[x.died] || 0) + 1; tu.push(...x.turns); paws += x.r.paws(x.won); }
    console.log(`${meta.up ? 'upgraded' : 'fresh   '} ${h.padEnd(8)} win ${(100 * w / N).toFixed(0)}%  out in act [${act.slice(0, 3).map(a => Math.round(100 * a / N) + '%')}]  turns/fight ${(tu.reduce((a, b) => a + b, 0) / tu.length).toFixed(1)}  paws ${Math.round(paws / N)}  worst: ${Object.entries(d).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + v).join(', ')}`);
  }
}

// Rules only. Battles record a list of events that the UI plays back; bots can ignore it.
(() => {
const { CARDS, HEROES, TOYS, FOES, ACTS, EVENTS } = DATA;
const ZOOM_MAX = 8, MAX_PUPPIES = 5;

function mulberry(seed) {
  const f = () => { f.s = (f.s + 0x6D2B79F5) | 0; let t = Math.imul(f.s ^ (f.s >>> 15), 1 | f.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.s = seed | 0; return f;
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const vals = c => { const d = CARDS[c.id]; return c.up ? { ...d.v, ...d.up } : d.v; };
const cost = c => { const d = CARDS[c.id]; return c.up && d.up.cost != null ? d.up.cost : d.cost; };
let uid = 1;
const mk = (id, up = false) => ({ id, up, u: uid++ });

class Run {
  constructor(hero, meta = {}, fun = 0, seed = (Math.random() * 2 ** 31) | 0) {
    const h = HEROES[hero], u = meta.up || {};
    this.hero = hero; this.fun = fun; this.rng = mulberry(seed);
    this.max = h.pep + 6 * (u.dinner || 0); this.pep = this.max;
    this.bones = 60 + 40 * (u.jar || 0);
    this.deck = h.deck.map(id => mk(id));
    this.toys = [h.toy]; this.used = {};
    this.rerolls = 2 * (u.reroll || 0);
    for (let i = 0; i < (u.school || 0); i++) { const c = pick(this.rng, this.deck.filter(c => !c.up)); c.up = true; }
    if (u.toybox) this.gain(this.newToy());
    this.act = 0; this.removes = 0; this.seen = []; this.fights = 0;
    this.stats = { nodes: 0, elites: 0, bosses: 0, naps: 0, zoomies: 0 };
    this.newMap();
  }
  save() { return JSON.parse(JSON.stringify({ ...this, rng: this.rng.s })); }
  static load(o) { const r = Object.create(Run.prototype); Object.assign(r, o); r.rng = mulberry(o.rng); r.deck = o.deck.map(c => mk(c.id, c.up)); return r; }
  has(t) { return this.toys.includes(t); }
  heal(n) { const b = this.pep; this.pep = Math.min(this.max, this.pep + Math.round(n)); return this.pep - b; }
  hurt(n) { this.pep = Math.max(1, this.pep - n); }
  maxUp(n) { this.max += n; this.pep += n; }
  bone(n) { if (n > 0 && this.has('collar')) n = Math.round(n * 1.3); this.bones = Math.max(0, this.bones + n); return n; }
  add(id, up = false) { const c = mk(id, up); this.deck.push(c); return c; }
  drop(c) { this.deck = this.deck.filter(x => x.u !== c.u); }
  gain(t) { if (!t) return; this.toys.push(t); if (t === 'pb') this.maxUp(10); }
  newToy(rar = 'toy', not = []) {
    const l = Object.keys(TOYS).filter(t => TOYS[t].r === rar && !this.toys.includes(t) && !not.includes(t));
    return l.length ? pick(this.rng, l) : null;
  }
  // --- card offers
  offer(kind = 'battle', n = this.has('snuffle') ? 4 : 3) {
    const w = { battle: [62, 31, 7], elite: [38, 44, 18], boss: [0, 0, 1], shop: [45, 40, 15], rare: [0, 0, 1], uncommon: [0, 1, 0] }[kind];
    const out = [], ids = new Set();
    for (let guard = 0; out.length < n && guard < 99; guard++) {
      let x = this.rng() * (w[0] + w[1] + w[2]);
      const rar = x < w[0] ? 'common' : x < w[0] + w[1] ? 'uncommon' : 'rare';
      const id = pick(this.rng, Object.keys(CARDS).filter(i => CARDS[i].rar === rar));
      if (ids.has(id)) continue;
      ids.add(id); out.push(mk(id, this.rng() < this.act * .18));
    }
    return out;
  }
  swap(c) {
    const d = CARDS[c.id], rar = d.rar === 'uncommon' || d.rar === 'rare' ? 'rare' : 'uncommon';
    this.drop(c);
    return this.add(pick(this.rng, Object.keys(CARDS).filter(i => CARDS[i].rar === rar && i !== c.id)), c.up);
  }
  bonesFor(kind) { const [a, b] = { battle: [15, 23], elite: [30, 40], boss: [60, 75], treasure: [20, 32] }[kind]; return a + Math.floor(this.rng() * (b - a + 1)); }
  shop() {
    const r = this.rng, price = { common: 45, uncommon: 68, rare: 115 };
    const cards = this.offer('shop', 5).map(c => ({ c, p: Math.round(price[CARDS[c.id].rar] * (.9 + r() * .2)) }));
    const sale = pick(r, cards); sale.p = Math.round(sale.p / 2); sale.sale = true;
    const a = this.newToy(), b = this.newToy('toy', [a]);
    return { cards, toys: [a, b].filter(Boolean).map(t => ({ t, p: Math.round(125 + r() * 35) })), rm: 60 + 20 * this.removes, snack: 30, rmUsed: false };
  }
  // --- map: 7 rows on 4 lanes, then the boss
  newMap() {
    const r = this.rng, R = 7, L = 4, g = Array.from({ length: R }, () => Array(L).fill(null));
    const at = (y, x) => g[y][x] || (g[y][x] = { y, x, next: [], type: null });
    const starts = shuffle(r, [0, 1, 2, 3]).slice(0, 3); starts.push(starts[0]);
    for (let x of starts) {
      for (let y = 0; y < R - 1; y++) {
        const n = at(y, x);
        let o = [x - 1, x, x + 1].filter(k => k >= 0 && k < L)
          .filter(k => k === x || !(g[y][k] && g[y][k].next.includes(x)));   // no crossing paths
        const k = pick(r, o); if (!n.next.includes(k)) n.next.push(k);
        at(y + 1, k); x = k;
      }
    }
    const rows = [['battle'], ['battle', 'event'], ['event', 'battle', 'shop'], ['elite', 'event', 'battle'], ['treasure'], ['battle', 'elite', 'shop', 'event'], ['rest']];
    g.forEach((row, y) => { const bag = []; row.forEach(n => { if (!n) return; if (!bag.length) bag.push(...shuffle(r, [...rows[y]])); n.type = bag.pop(); n.next.sort(); }); });
    for (const [t, ys] of [['shop', [2, 5]], ['elite', [3, 5]]]) {
      if (g.flat().some(n => n && n.type === t)) continue;
      pick(r, g[pick(r, ys)].filter(Boolean)).type = t;
    }
    this.map = g; this.pos = null;
  }
  options() {
    if (!this.pos) return this.map[0].filter(Boolean).map(n => [0, n.x]);
    const [y, x] = this.pos;
    if (y === 6) return [['boss']];
    return this.map[y][x].next.map(k => [y + 1, k]);
  }
  nodeType(o) { return o[0] === 'boss' ? 'boss' : this.map[o[0]][o[1]].type; }
  enter(o) { this.pos = o[0] === 'boss' ? [7, 0] : o; this.stats.nodes++; }
  encounter(type) {
    const A = ACTS[this.act];
    if (type === 'boss') return [A.boss];
    if (type === 'elite') return [pick(this.rng, A.elite)];
    const pool = this.pos[0] < 2 ? A.easy : A.hard;
    let e; for (let i = 0; i < 9; i++) { e = pick(this.rng, pool); if (e.join() !== this.lastE) break; }
    this.lastE = e.join(); return e;
  }
  event() {
    let l = Object.keys(EVENTS).filter(e => !this.seen.includes(e));
    if (!l.length) { this.seen = []; l = Object.keys(EVENTS); }
    const e = pick(this.rng, l); this.seen.push(e); return e;
  }
  nextAct() { this.act++; this.heal(Math.ceil(this.max * .75)); this.newMap(); }
  napAmount() { return Math.round(this.max * .35) + (this.has('blanket') ? 15 : 0); }
  paws(won) { const s = this.stats; return s.nodes * 3 + s.elites * 6 + s.bosses * 15 + (won ? 40 : 0) + this.fun * 5; }
}

class Battle {
  constructor(run, ids, kind = 'battle') {
    this.run = run; this.rng = run.rng; this.kind = kind; this.ev = []; this.over = null;
    const A = ACTS[run.act], k = A.pep * (1 + run.fun * .07);
    this.atk = A.atk * (1 + run.fun * .04);
    this.foes = ids.map((id, i) => {
      const d = FOES[id], pep = Math.round((d.pep[0] + this.rng() * (d.pep[1] - d.pep[0])) * k * (id === 'bee' ? 1 + run.act * .6 : 1));
      return { foe: true, i, id, d, pep, max: pep, fluff: 0, st: {}, step: d.start != null ? d.start : Math.floor(this.rng() * d.seq.length) + i, mv: null };
    });
    this.p = { pep: run.pep, max: run.max, fluff: 0, st: {}, habits: {}, keep: false, nextTreats: 0 };
    this.maxTreats = 3 + (run.has('biscuit') ? 1 : 0); this.treats = 0;
    this.zoom = 0; this.puppies = 0; this.turn = 0; this.played = 0; this.first = run.has('bandana');
    this.drawPile = shuffle(this.rng, run.deck.map(c => ({ ...c }))); this.hand = []; this.disc = []; this.gone = [];
  }
  log(t, o = {}) { this.ev.push({ t, ...o }); }
  snap(a) { return { pep: a.pep, max: a.max, fluff: a.fluff, st: { ...a.st }, habits: a.habits && { ...a.habits } }; }
  who(a) { return a === this.p ? 'p' : a.i; }
  take() { const e = this.ev; this.ev = []; return e; }
  foesUp() { return this.foes.filter(f => f.pep > 0); }
  toy(t) { if (this.run.has(t)) { this.log('toy', { id: t }); return true; } return false; }

  start() {
    this.foes.forEach(f => this.plan(f));
    if (this.toy('brush')) this.fluff(9);
    if (this.toy('duster')) this.foes.forEach(f => this.give(f, 'tickles', 3));
    if (this.toy('tennis')) this.self('bork', 1);
    if (this.toy('shades')) this.foes.forEach(f => this.give(f, 'sleepy', 1));
    if (this.toy('pinwheel')) this.foes.forEach(f => this.give(f, 'dizzy', 1));
    if (this.toy('photo')) this.puppy(1);
    if (this.toy('harness')) this.zoomUp(3);
    this.startTurn(); return this.take();
  }
  startTurn() {
    const p = this.p; this.turn++; this.played = 0;
    if (this.turn > 1) {
      if (p.keep) p.keep = false;
      else { p.fluff = this.run.has('cape') ? Math.min(12, p.fluff) : 0; }
    }
    this.treats = this.maxTreats + p.nextTreats; p.nextTreats = 0;
    this.log('turn', { n: this.turn, p: this.snap(p), treats: this.treats });
    this.tickle(p); if (this.over) return;
    const h = p.habits;
    if (h.giggles) this.foesUp().forEach(f => this.give(f, 'tickles', h.giggles));
    if (this.turn === 1 && this.toy('duck')) this.treat(1);
    this.draw(5 + (this.run.has('bed') ? 1 : 0) + (this.turn === 1 && this.toy('bowl') ? 2 : 0));
    if (h.tennisballs) this.addHand('tennisball', h.tennisballs);
    if (h.zoomode) this.zoomUp(h.zoomode);
  }
  can(c) {
    if (this.over) return false;
    const k = cost(c); return k === 'X' ? this.treats > 0 : k != null && k <= this.treats;
  }
  play(c, t) {
    const d = CARDS[c.id], v = vals(c);
    if (!this.can(c) || !this.hand.includes(c)) return null;
    if (d.target) { if (!t || t.pep <= 0) t = this.foesUp()[0]; }
    const k = cost(c), x = k === 'X' ? this.treats : 0;
    this.treats -= k === 'X' ? this.treats : k;
    this.hand = this.hand.filter(h => h !== c); this.played++;
    this.log('card', { c, target: t ? t.i : null, treats: this.treats, kind: d.type });
    d.fx(this, t, v, x);
    if (d.once) { this.gone.push(c); } else if (d.type !== 'habit') this.disc.push(c);
    if (!this.over && d.type !== 'junk') this.zoomUp(1);
    this.log('done'); return this.take();
  }
  // --- things cards do
  calc(src, dst, n) {
    n += src.st.bork || 0;
    if (src.foe) n = Math.round(n * this.atk);
    if (src.st.sleepy > 0) n *= .75;
    if (dst && dst.st.dizzy > 0) n *= 1.5;
    return Math.max(0, Math.floor(n + 1e-6));
  }
  hit(dst, amt, o = {}) {
    if (this.over || dst.pep <= 0) return;
    const bl = Math.min(dst.fluff, amt); dst.fluff -= bl; dst.pep = Math.max(0, dst.pep - (amt - bl));
    if (dst.pep === 0 && dst === this.p) this.wakeUp();
    this.log('boop', { who: this.who(dst), amt, bl, s: this.snap(dst), ...o });
    if (dst.pep === 0) this.nap(dst);
  }
  wakeUp() {
    if (!this.run.has('cone') || this.run.used.cone) return;
    this.run.used.cone = 1; this.p.pep = Math.ceil(this.p.max * .3); this.log('toy', { id: 'cone' });
  }
  nap(a) {
    this.log('nap', { who: this.who(a) });
    if (a === this.p) { this.over = 'lose'; this.run.pep = 0; this.log('lose'); return; }
    this.run.stats.naps++;
    if (!this.foesUp().length) return this.win();
    if (this.toy('popper')) { this.treat(1); this.draw(1); }
  }
  win() {
    if (this.over) return; this.over = 'win'; this.run.pep = this.p.pep; this.run.fights++;
    if (this.kind === 'elite') this.run.stats.elites++;
    if (this.kind === 'boss') this.run.stats.bosses++;
    if (this.run.has('squeaky')) this.run.heal(5);
    this.log('win');
  }
  boop(t, n) { if (this.over || !t || t.pep <= 0) return; if (this.first) { this.first = false; n += 8; } this.hit(t, this.calc(this.p, t, n), { src: 'p' }); }
  boopAll(n) { this.foesUp().forEach(f => this.boop(f, n)); }
  boopRandom(n) { const l = this.foesUp(); if (l.length) this.boop(pick(this.rng, l), n); }
  fluff(n) {
    if (this.over || n <= 0) return; this.p.fluff += n; this.log('fluff', { who: 'p', n, s: this.snap(this.p) });
    const c = this.p.habits.cloudbutt, l = this.foesUp(); if (c && l.length) this.hit(pick(this.rng, l), c, { src: 'cloud' });
  }
  give(t, k, n) {
    if (this.over || !t || t.pep <= 0 || !n) return; t.st[k] = (t.st[k] || 0) + n;
    if (k !== 'bork' && t.st[k] < 0) t.st[k] = 0;
    if (!t.st[k]) delete t.st[k];
    this.log('status', { who: this.who(t), k, n, s: this.snap(t) });
  }
  self(k, n) { this.give(this.p, k, n); }
  habit(k, n) { this.p.habits[k] = (this.p.habits[k] || 0) + n; this.log('habit', { k, n, s: this.snap(this.p) }); }
  heal(n, a = this.p) { if (this.over) return; const b = a.pep; a.pep = Math.min(a.max, a.pep + n); this.log('heal', { who: this.who(a), n: a.pep - b, s: this.snap(a) }); }
  treat(n) { if (this.over) return; this.treats += n; this.log('treat', { n, treats: this.treats }); }
  puppy(n) {
    for (let i = 0; i < n; i++) {
      if (this.puppies < MAX_PUPPIES) { this.puppies++; this.log('puppy', { n: this.puppies }); } else this.fluff(3);
    }
  }
  draw(n) {
    if (this.over) return; const got = [];
    for (let i = 0; i < n && this.hand.length < 10; i++) {
      if (!this.drawPile.length) { if (!this.disc.length) break; this.drawPile = shuffle(this.rng, this.disc); this.disc = []; this.log('shuffle'); }
      const c = this.drawPile.pop(); this.hand.push(c); got.push(c);
    }
    if (got.length) this.log('draw', { got });
  }
  addHand(id, n) { for (let i = 0; i < n && this.hand.length < 10; i++) { const c = mk(id); this.hand.push(c); this.log('draw', { got: [c] }); } }
  zoomUp(n) {
    if (this.over) return; this.zoom += n; this.log('zoom', { z: Math.min(this.zoom, ZOOM_MAX) });
    if (this.zoom >= ZOOM_MAX) {
      this.zoom -= ZOOM_MAX; this.run.stats.zoomies++; this.log('zoomies');
      const d = 8 + (this.run.has('rope') ? 6 : 0);
      this.foesUp().forEach(f => this.hit(f, Math.floor(d * (f.st.dizzy > 0 ? 1.5 : 1)), { src: 'zoom' }));
      if (this.run.has('walkie')) this.heal(3);
      this.treat(1); this.draw(1); this.log('zoom', { z: Math.min(this.zoom, ZOOM_MAX) });
    }
  }
  tickle(a) {
    const n = a.st.tickles; if (!n || a.pep <= 0 || this.over) return;
    a.pep = Math.max(0, a.pep - n); a.st.tickles = n - 1; if (!a.st.tickles) delete a.st.tickles;
    if (a.pep === 0 && a === this.p) this.wakeUp();
    this.log('tickle', { who: this.who(a), n, s: this.snap(a) });
    if (a.pep === 0) this.nap(a);
  }
  // --- rivals
  plan(f) { f.mv = f.d.mv[f.d.seq[f.step % f.d.seq.length]]; f.step++; this.log('intent', { who: f.i, mv: f.mv }); }
  endTurn() {
    if (this.over) return null; const p = this.p;
    for (const c of this.hand) if (c.id === 'burr') { p.pep = Math.max(0, p.pep - 2); if (!p.pep) this.wakeUp(); this.log('ouch', { who: 'p', n: 2, s: this.snap(p) }); if (!p.pep) { this.nap(p); return this.take(); } }
    this.disc.push(...this.hand); this.hand = []; this.log('discard');
    if (p.habits.herding) this.fluff(p.habits.herding);
    if (p.fluff === 0 && this.toy('boots')) this.fluff(6);
    for (let i = 0; i < this.puppies && !this.over; i++) { const l = this.foesUp(); if (l.length) this.hit(pick(this.rng, l), 2 + (p.habits.school || 0), { src: 'puppy', pup: i }); }
    if (this.over) return this.take();
    const pre = { s: p.st.sleepy > 0, d: p.st.dizzy > 0 };
    for (const f of this.foes) {
      if (f.pep <= 0 || this.over) continue;
      f.fluff = 0; this.log('foe', { who: f.i, s: this.snap(f) });
      this.tickle(f); if (f.pep <= 0) continue;
      const m = f.mv; this.log('move', { who: f.i, name: m.n, atk: !!m.boop });
      if (m.boop) for (let i = 0; i < (m.hits || 1) && !this.over; i++) this.hit(p, this.calc(f, p, m.boop), { src: f.i });
      if (this.over) break;
      if (m.fluff) { f.fluff += m.fluff; this.log('fluff', { who: f.i, n: m.fluff, s: this.snap(f) }); }
      if (m.bork) this.give(f, 'bork', m.bork);
      if (m.heal) this.heal(m.heal, f);
      for (const k of ['dizzy', 'sleepy', 'tickles']) if (m[k]) this.give(p, k, m[k]);
      for (const k of ['mud', 'burr']) if (m[k]) { for (let i = 0; i < m[k]; i++) this.disc.push(mk(k)); this.log('junk', { id: k, n: m[k] }); }
      if (m.steal) { const n = Math.min(m.steal, this.run.bones); this.run.bones -= n; this.log('steal', { n, who: f.i }); }
      for (const k of ['dizzy', 'sleepy']) if (f.st[k]) { f.st[k]--; if (!f.st[k]) delete f.st[k]; }
      this.log('sync', { who: f.i, s: this.snap(f) });
      this.plan(f);
    }
    if (this.over) return this.take();
    for (const [k, b] of [['sleepy', pre.s], ['dizzy', pre.d]]) if (b && p.st[k]) { p.st[k]--; if (!p.st[k]) delete p.st[k]; }
    this.startTurn(); return this.take();
  }
}

Object.assign(globalThis, { ENGINE: { Run, Battle, vals, cost, mk, pick, shuffle, mulberry, ZOOM_MAX, MAX_PUPPIES } });
})();

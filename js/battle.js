// Battle screen: plays back the engine's events with far too much enthusiasm.
(() => {
const { CARDS, FOES, ACTS, HABITS, STATUS, KEY, TOYS, TURN_SECONDS } = DATA, { Battle, cost, ZOOM_MAX } = ENGINE;
const { $, $$, el, wait, calm, spr, cardEl, cardText, burst, confetti, pop, mid, half } = UI, S = (...a) => AUDIO.fx(...a);
const GROUND = { yard: '#7fd457', beach: '#ffe6a8', castle: '#cdb9e6' }, SKY = { yard: '#5cbcf2', beach: '#38b6ee', castle: '#7a63d8' };
const RAIN = ['#ff6f6f', '#ff9a4d', '#ffc94d', '#e8e85c', '#8fe06a', '#5fd9c9', '#5cb8f5', '#b48cf0'];
const PITCH = { bee: 1.6, loaf: .55, captain: .6, queen: .95, chef: .8, shark: .75, dragon: .7, guard: .75, ghost: 1.3, sprout: 1.25 };
const ICON = { bork: 'bork', dizzy: 'dizzy', sleepy: 'sleepy', tickles: 'tickle' };
let V = null;

function start(run, ids, kind, onEnd) {
  const g = new Battle(run, ids, kind), act = ACTS[run.act];
  const root = el(`<section class="battle" aria-label="Battle"><div id="arena"><div class="bg"></div>
    <div class="side herobox"><div class="actor hero"><div class="body">${spr('h_' + run.hero, 'idle')}<div class="pups"></div></div>${bar()}<div class="sts"></div></div></div>
    <div class="side foes">${g.foes.map(f => `<div class="actor foe" data-i="${f.i}"><div class="intent"></div><div class="body">${spr('f_' + f.id, 'idle flip')}</div>${bar()}<div class="sts"></div></div>`).join('')}</div></div>
    <div id="strip"><div id="clock" data-tip="Turn timer|You get ${TURN_SECONDS} seconds each turn. When the sand runs out, your turn ends by itself. It waits while you take a break."><i></i></div><div class="orb" id="treats" data-tip="Treats|${KEY.Treat}">${spr('treat')}<span></span></div><button class="icon" id="dp" aria-label="Draw pile">${spr('draw')}<small></small></button>
      <div class="zb" data-tip="Zoomies|Every card you play adds 1 Zoom. At 8 you get the ZOOMIES: boop everyone for 8, get 1 Treat and draw 1 card."><span>Zoomies</span>${spr('zoom')}<div class="cells">${'<i></i>'.repeat(ZOOM_MAX)}</div></div>
      <button class="icon" id="xp" aria-label="Discard pile">${spr('disc')}<small></small></button><button class="btn" id="end">End turn<small hidden aria-hidden="true">${spr('clock')}<span></span></small></button></div><div id="hand"></div></section>`);
  $('#screen').replaceChildren(root);
  V = { g, run, kind, act, root, onEnd, hand: [], els: new Map(), sel: null, tgt: 0, busy: true, q: [], live: false, mv: {}, combo: 0, pups: 0, left: null, shown: 0,
    arena: $('#arena'), handEl: $('#hand'), hero: $('.hero'), foes: $$('.foe') };
  $('#end').onclick = () => endTurn();
  requestAnimationFrame(clockLoop(V));
  $('#dp').onclick = () => UI.showCards('Draw pile', V.g.drawPile, { note: 'In no particular order. No peeking.' });
  $('#xp').onclick = () => UI.showCards('Discard pile', V.g.disc, { note: 'These get shuffled back in when the draw pile runs out.' });
  V.foes.forEach(f => f.addEventListener('click', () => tapFoe(+f.dataset.i)));
  V.arena.addEventListener('click', e => { if (V.sel && !CARDS[V.sel.id].target && !e.target.closest('.foe')) play(V.sel); });
  layout(); show(V.hero, g.snap(g.p)); g.foes.forEach(f => show(V.foes[f.i], g.snap(f)));
  const names = [...new Set(g.foes.map(f => f.d.n))];
  banner(kind === 'boss' ? `${names[0]}!` : `${names.join(' and ')} want${g.foes.length > 1 ? '' : 's'} to play!`);
  S('borks', PITCH[ids[0]] || 1); enqueue([{ t: 'pause', ms: 500 }, ...g.start(), { t: 'ready' }]);
}
const bar = () => `<div class="bar"><i></i><b></b><div class="fluffy" hidden>${spr('fluff')}<span></span></div></div>`;

function layout() {
  if (!V || !V.root.isConnected) return;
  const W = innerWidth, H = innerHeight, k = Math.max(1.6, Math.min(3, Math.floor(Math.min(Math.max(Math.min(W / 205, 1.9), W / 270), H / 270) * 4) / 4));
  V.k = k; V.handEl.style.setProperty('--k', k + 'px');
  const aw = V.arena.clientWidth, ah = V.arena.clientHeight, A = V.g.foes.map(f => ATLAS.s['f_' + f.id]);
  const fw = A.reduce((s, a) => s + a[2], 0) - (A.length - 1) * 16, fh = Math.max(...A.map(a => a[3])), tall = ah > aw * .95;
  const u = half(Math.min(6, tall ? Math.min(aw / (fw + 4), (ah - 160) / (fh + (V.kind === 'boss' ? 56 : 44))) : Math.min(aw / (fw + 88), (ah - 96) / (fh + 11))));
  V.u = u; V.root.style.setProperty('--u', u + 'px');
  const lift = tall ? Math.round(u * 56 + 64) : 0, b = half(Math.max(u, aw / 480, (ah - lift) / 270) + .49), bg = $('.bg', V.arena);
  bg.style.cssText = `background-image:url(assets/bg_${V.act.bg}.png),linear-gradient(${SKY[V.act.bg]} 50%,${GROUND[V.act.bg]} 50%);background-size:${480 * b}px ${340 * b}px,auto;background-position:center bottom ${lift ? Math.min(0, lift - 94 * b) : -70 * b}px,center;background-repeat:repeat-x,no-repeat`;
  $('.foes', V.arena).style.bottom = lift ? lift + 'px' : ''; V.foes.forEach((f, i) => f.style.marginLeft = i ? `calc(var(--u)*-16)` : '');
  hand();
}
addEventListener('resize', layout);

// --- drawing state
function show(a, s) {
  $('.bar>i', a).style.width = 100 * s.pep / s.max + '%'; $('.bar b', a).textContent = `${s.pep}/${s.max}`;
  const f = $('.fluffy', a); f.hidden = !s.fluff; $('span', f).textContent = s.fluff; $('.bar', a).classList.toggle('fl', s.fluff > 0);
  $('.sts', a).innerHTML = Object.entries(s.st).map(([k, n]) => `<div class="st" data-tip="${STATUS[k]} ${n}|${KEY[STATUS[k]]}">${spr(ICON[k])}${n}</div>`).join('') +
    Object.entries(s.habits || {}).map(([k, n]) => `<div class="st" data-tip="${HABITS[k].n}|${HABITS[k].d(n)}">${spr(HABITS[k].i)}${n}</div>`).join('');
  if (a === V.hero) { const t = $('#hp'); if (t) t.textContent = `${s.pep}/${s.max}`; }
}
function intent(i) {
  const f = V.g.foes[i], m = V.mv[i], e = $('.intent', V.foes[i]); if (!m) { e.innerHTML = ''; e.removeAttribute('data-tip'); return; }
  const n = m.boop && V.g.calc(f, V.g.p, m.boop), h = [], d = [];
  if (m.boop) { h.push(`${spr('i_boop')}${n}${m.hits ? `×${m.hits}` : ''}`); d.push(`boop you for ${n}${m.hits ? `, ${m.hits} times` : ''}`); }
  if (m.fluff) { h.push(spr('i_fluff')); d.push(`get ${m.fluff} Fluff`); }
  if (m.bork) { h.push(spr('i_buff')); d.push(`get ${m.bork} Bork`); }
  if (m.heal) { h.push(spr('i_heal')); d.push(`get ${m.heal} Pep back`); }
  const db = ['dizzy', 'sleepy', 'tickles'].filter(k => m[k]); if (db.length) { h.push(spr('i_debuff')); d.push('give you ' + db.map(k => `${m[k]} ${STATUS[k]}`).join(' and ')); }
  if (m.mud || m.burr) { h.push(spr('i_mess')); d.push(`slip ${m.mud || m.burr} ${m.mud ? 'Mud' : 'Burr'} into your cards`); }
  if (m.steal) { h.push(spr('bone')); d.push(`steal ${m.steal} bones`); }
  e.innerHTML = h.join(''); e.dataset.tip = `${m.n}|${f.d.n} is about to ${d.join(', ')}.`;
}
const intents = () => V.g.foes.forEach(f => f.pep > 0 && intent(f.i));
function counts(tr) {
  const t = $('#treats'); $('span', t).textContent = `${tr ?? V.g.treats}/${V.g.maxTreats}`; t.classList.toggle('none', !(tr ?? V.g.treats));
  $('#dp small').textContent = V.g.drawPile.length; $('#xp small').textContent = V.g.disc.length;
}
function zoom(z) { $$('.zb .cells i').forEach((c, i) => { c.classList.toggle('on', i < z); c.style.background = i < z ? RAIN[i] : ''; }); }

// --- the hand
function hand() {
  const n = V.hand.length, w = V.handEl.clientWidth, k = V.k, gap = n > 1 ? Math.min(k * 56, (w - k * 68 - 10) / (n - 1)) : 0;
  for (const [u, e] of V.els) if (!V.hand.some(c => c.u === u)) { e.remove(); V.els.delete(u); }
  V.hand.forEach((c, i) => {
    let e = V.els.get(c.u);
    if (!e) { e = cardEl(c, V.g); e.classList.add('new'); setTimeout(() => e.classList.remove('new'), 260); grab(e, c); V.els.set(c.u, e); V.handEl.append(e); }
    const o = i - (n - 1) / 2; const lim = Math.max(0, w / 2 - k * 30 * (w < 640 ? 1.5 : 1.22) - 6); e.style.setProperty('--tx', o * gap + 'px'); e.style.setProperty('--sx', Math.max(-lim, Math.min(lim, o * gap)) + 'px'); e.style.setProperty('--ty', o * o * k * .22 + 'px'); e.style.setProperty('--r', o * Math.min(2.2, 12 / n) + 'deg'); e.style.zIndex = i + 1;
    const t = $('.tx span', e), h = cardText(c, V.g); if (t.innerHTML !== h) t.innerHTML = h;
    e.classList.toggle('no', !V.g.can(c)); e.classList.toggle('sel', V.sel === c);
  });
  $('#end').classList.toggle('ready', !V.busy && !V.hand.some(c => V.g.can(c))); $('#end').disabled = V.busy; V.handEl.classList.toggle('wait', V.busy);
}
const aim = i => V.foes.forEach((f, j) => f.classList.toggle('tgt', j === i));
function select(c) {
  V.sel = c; const t = c && CARDS[c.id].target, up = V.g.foesUp(); V.tgt = up[0]?.i ?? 0;
  V.foes.forEach(f => f.classList.toggle('canhit', !!t)); aim(t && up.length === 1 ? up[0].i : -1); hand();
}
function tapFoe(i) { if (V.sel && CARDS[V.sel.id].target && V.g.foes[i].pep > 0) play(V.sel, i); }
function nope(e) { S('no'); e?.animate?.([{ translate: '0' }, { translate: '-7px' }, { translate: '7px' }, { translate: '0' }], { duration: 180, easing: 'steps(6)' }); const b = $('#treats'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

function grab(e, c) {
  let sx, sy, drag = false, id = null, hold;
  const foeAt = (x, y) => { let b = -1, bd = 1e9; V.foes.forEach((f, i) => { if (V.g.foes[i].pep <= 0) return; const r = $('.body', f).getBoundingClientRect(); const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); if (d < bd) { bd = d; b = i; } }); return y < V.handEl.getBoundingClientRect().top - 20 && (bd < 120 || V.g.foesUp().length === 1) ? b : -1; };
  e.addEventListener('pointerdown', ev => { if (V.busy || ev.button) return; id = ev.pointerId; try { e.setPointerCapture(id); } catch (x) {} sx = ev.clientX; sy = ev.clientY; drag = false; hold = ev.pointerType !== 'mouse' && setTimeout(() => { if (!drag && id != null) { id = null; UI.bigCard(c); } }, 480); });
  e.addEventListener('pointermove', ev => {
    if (id !== ev.pointerId || V.busy) return; const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!drag) { if (Math.hypot(dx, dy) < 9) return; clearTimeout(hold); if (!V.g.can(c)) { nope(e); id = null; return; } drag = true; UI.hideTip(); if (V.sel) select(null); e.classList.add('drag'); S('hover'); }
    e.style.transform = `translate(calc(var(--tx) + ${dx}px),calc(var(--ty) + ${dy}px)) scale(1.1)`;
    if (CARDS[c.id].target) aim(foeAt(ev.clientX, ev.clientY)); else V.arena.classList.toggle('playzone', ev.clientY < V.handEl.getBoundingClientRect().top - 20);
  });
  const up = ev => {
    clearTimeout(hold); if (id !== ev.pointerId) return; id = null; V.arena.classList.remove('playzone');
    if (!drag) {
      if (!V.g.can(c)) return nope(e);
      if (V.sel !== c) { S('hover'); return select(c); }
      const f = V.g.foesUp(); if (!CARDS[c.id].target || f.length === 1) return play(c, f[0]?.i); return select(null);
    }
    drag = false; e.classList.remove('drag'); const t = foeAt(ev.clientX, ev.clientY), high = ev.clientY < V.handEl.getBoundingClientRect().top - 20; aim(-1);
    if (ev.type === 'pointerup' && (CARDS[c.id].target ? t >= 0 : high)) return play(c, t); e.style.transform = '';
  };
  e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); key(c); } });
}
function key(c) { if (V.busy) return; if (!V.g.can(c)) return nope(V.els.get(c.u)); if (V.sel !== c) { select(c); if (CARDS[c.id].target) aim(V.tgt); return; } play(c, V.tgt); }
addEventListener('keydown', e => {
  if (!V || !V.root.isConnected || UI.modalOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = e.key === '0' ? 9 : +e.key - 1;
  if (n >= 0 && n < V.hand.length) key(V.hand[n]);
  else if (e.key === 'e' || e.key === 'E') endTurn();
  else if (e.key === 'Escape') select(null);
  else if (V.sel && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); key(V.sel); }
  else if (V.sel && /^Arrow(Left|Right)$/.test(e.key) && CARDS[V.sel.id].target) { const l = V.g.foesUp().map(f => f.i), j = l.indexOf(V.tgt); V.tgt = l[(j + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length]; aim(V.tgt); }
});

function play(c, i) {
  if (V.busy) return; const e = V.els.get(c.u), r = e?.getBoundingClientRect(), ev = V.g.play(c, i != null ? V.g.foes[i] : null);
  if (!ev) { if (e) e.style.transform = ''; return nope(e); }
  UI.hideTip(); V.sel = null; aim(-1); V.foes.forEach(f => f.classList.remove('canhit'));
  V.hand = V.hand.filter(h => h !== c);
  if (r) { const f = cardEl(c, null, 'div'); f.classList.add('played'); f.style.cssText += `;--k:${V.k}px;left:${r.left}px;top:${r.top}px`; document.body.append(f); setTimeout(() => f.remove(), 500); }
  if (V.g.over) V.busy = true; hand(); counts(); enqueue(ev);
}
function endTurn(auto) { if (V.busy) return; V.busy = true; V.left = null; clockDraw(); select(null); if (!auto) S('click'); enqueue([...V.g.endTurn(), { t: 'ready' }]); }

// --- turn clock: counts real time, but only while it is your move, nothing is animating and the page is in view
let away = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) away = true; });
function clockLoop(v) {
  let last = performance.now();
  const f = () => {
    if (V !== v || !v.root.isConnected) return; // battle over: the loop just stops
    requestAnimationFrame(f); const now = performance.now(); let dt = now - last; last = now;
    if (away || dt > 3000) { away = false; dt = 0; } // time spent in another tab, or asleep, doesn't count
    if (v.left == null || v.busy || v.live || (UI.modalOpen() && !UI.peeking())) return;
    v.left = Math.max(0, v.left - dt); const s = Math.ceil(v.left / 1000);
    if (s !== v.shown) { v.shown = s; if (s && s <= 5) S('tick', s); }
    clockDraw(); if (!v.left) timeUp();
  };
  return f;
}
function clockStart() { V.left = TURN_SECONDS * 1000; V.shown = TURN_SECONDS; clockDraw(); }
function clockDraw() {
  const c = $('#clock', V.root), b = $('#end small', V.root), on = V.left != null, f = on ? V.left / (TURN_SECONDS * 1000) : 0, s = Math.ceil(V.left / 1000);
  const w = Math.ceil(f * 60) / 60 * 100 + '%'; if (c.firstChild.style.width !== w) c.firstChild.style.width = w; // 60 chunky steps
  c.className = !on ? 'off' : f > .5 ? '' : f > .2 ? 'mid' : 'low';
  b.hidden = !on; if (on && b.lastChild.textContent !== String(s)) b.lastChild.textContent = s; $('#end', V.root).classList.toggle('hurry', on && s <= 5);
}
function timeUp() {
  V.left = null; UI.hideTip(); if (UI.modalOpen()) UI.closeModal(true);
  $$('#hand .card.drag').forEach(e => { e.classList.remove('drag'); e.style.transform = ''; }); V.arena.classList.remove('playzone'); aim(-1);
  banner('Time’s up!'); S('timeup'); endTurn(true);
}

// --- playback
function enqueue(ev) { V.q.push(...ev); if (!V.live) pump(V); }
async function pump(v) {
  v.live = true;
  while (v.q.length) { if (V !== v || !v.root.isConnected) return; const e = v.q.shift(), f = DO[e.t]; if (f) { const ms = f(e); if (ms) await wait(calm ? Math.min(ms, 120) : v.q.length > 14 ? ms * .7 : ms); } }
  v.live = false;
}
const A = w => w === 'p' ? V.hero : V.foes[w];
const anim = (a, c, ms = 260) => { const b = $('.body', a); b.classList.remove('lunge', 'shake', 'hopp'); void b.offsetWidth; b.classList.add(c); setTimeout(() => b.classList.remove(c), ms); };
const face = (a, c, ms) => { const s = $('.spr', a); s.classList.add(c); setTimeout(() => s.classList.remove(c), ms); };
const at = a => mid($('.body', a));
function banner(t, cls = '') { const b = el(`<div class="banner ${cls}">${t}</div>`); V.arena.append(b); setTimeout(() => b.remove(), 1100); }
const quake = () => { if (calm) return; V.arena.classList.remove('quake'); void V.arena.offsetWidth; V.arena.classList.add('quake'); };
const foeName = i => V.g.foes[i].id;

const DO = {
  pause: e => e.ms,
  ready() { if (V.g.over) return; V.busy = false; hand(); counts(); intents(); clockStart(); },
  turn(e) { show(V.hero, e.p); counts(e.treats); if (e.n > 1) S('turn'); V.combo = 0; return 120; },
  draw(e) { V.hand.push(...e.got.filter(c => V.g.hand.includes(c) || V.busy)); hand(); counts(); e.got.forEach((c, i) => setTimeout(() => S('deal'), i * 45)); return V.busy ? 140 : 40; },
  discard() { V.hand = []; hand(); S('card'); return 160; },
  shuffle() { S('card'); },
  card(e) {
    V.combo = 0; V.cardKind = e.kind; const id = e.c.id; S('card');
    if (/bork|awoo|warmup|zoomode/.test(id)) { face(V.hero, 'borks', 340); id === 'megabork' ? S('megabork') : S('borks', 1.05); const [x, y] = at(V.hero); pop(x + 40, y - 40, id === 'awoo' ? 'AWOO!' : 'BORK!', 'small', '#ffd23e'); if (id === 'megabork') { quake(); banner('MEGA BORK', 'zoom'); } }
    if (e.kind === 'habit') { anim(V.hero, 'hopp'); face(V.hero, 'joy', 500); S('up'); burst(...at(V.hero), 'star', 7, { up: 1.5 }); }
    else if (e.kind === 'trick') { anim(V.hero, 'hopp'); face(V.hero, 'joy', 380); }
    else if (e.kind === 'junk') { S('fluff'); burst(...at(V.hero), 'sq', 8, { c: '#7f5130' }); }
    return 70;
  },
  boop(e) {
    const a = A(e.who), [x, y] = at(a), hard = e.amt - e.bl;
    if (e.src === 'p') { if (!V.combo) anim(V.hero, 'lunge'); V.combo++; }
    else if (e.src === 'puppy') { const p = $$('.pups .spr')[e.pup]; p?.animate([{ translate: '0 0' }, { translate: `${V.u * 24}px -${V.u * 12}px` }, { translate: '0 0' }], { duration: 260, easing: 'steps(6)' }); S('bork', 1.9); }
    else if (typeof e.src === 'number') anim(V.foes[e.src], 'lunge');
    else if (e.src === 'cloud') burst(...at(V.hero), 'puff', 6);
    setTimeout(() => {
      show(a, e.s);
      if (hard) { face(a, 'hurt', 300); anim(a, 'shake'); pop(x + (Math.random() - .5) * 50, y - 14, hard, hard >= 20 ? 'big' : '', e.who === 'p' ? '#ff8a9a' : '#fff'); burst(x, y, 'sq', Math.min(26, 7 + hard), { v: 2 + hard / 14 }); if (hard >= 15) { S('big'); quake(); burst(x, y, 'star', 5); } else S(e.who === 'p' ? 'ow' : 'boop', e.who === 'p' ? 1 : .9 + V.combo * .07); }
      else { S('poof'); pop(x, y - 10, e.amt ? 'Floof!' : '0', 'small', '#bfe3ff'); }
      if (e.bl) burst(x, y, 'puff', 8, { v: 1.6, g: .02 });
    }, calm ? 0 : 95);
    return e.src === 'p' ? (V.combo > 1 ? 130 : 210) : e.src === 'zoom' ? 110 : e.src === 'puppy' ? 190 : 260;
  },
  ouch(e) { show(V.hero, e.s); S('ow'); pop(...at(V.hero), 'Prickly!', 'small', '#c6cf72'); return 350; },
  fluff(e) { const a = A(e.who), [x, y] = at(a); show(a, e.s); S('fluff'); burst(x, y + 10, 'puff', 10, { v: 1.4, g: -.01 }); pop(x, y, `+${e.n} Fluff`, 'small', '#cfeaff'); hand(); return 170; },
  status(e) {
    const a = A(e.who), [x, y] = at(a); show(a, e.s); hand(); intents(); const good = e.k === 'bork' && e.n > 0;
    S({ dizzy: 'dizzy', sleepy: 'sleepy', tickles: 'tickle', bork: good ? 'buff' : 'sleepy' }[e.k]); burst(x, y - 10, ICON[e.k], 4, { up: 1, v: 1.2 });
    pop(x, y - 20, `${e.n > 0 ? '+' : '−'}${Math.abs(e.n)} ${STATUS[e.k]}`, 'small', good ? '#b6ee7a' : '#e3c8ff'); if (e.k === 'tickles') anim(a, 'shake'); return 190;
  },
  habit(e) { show(V.hero, e.s); hand(); return 120; },
  heal(e) { const a = A(e.who), [x, y] = at(a); show(a, e.s); if (e.n) { S('heal'); burst(x, y, 'heart', 6, { up: 1.5, g: .02 }); pop(x, y, `+${e.n}`, '', '#9df0a0'); } return 220; },
  treat(e) { counts(e.treats); hand(); S('treat'); const b = $('#treats'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); return 90; },
  puppy(e) { const p = el(spr(['p_mochi', 'p_pepper', 'p_biscuit', 'p_sable', 'p_mochi'][(e.n - 1) % 5], 'idle')); $('.pups', V.hero).append(p); S('squeak', 1.2); S('bork', 1.8); setTimeout(() => burst(...mid(p), 'heart', 4, { up: 1 }), 30); return 220; },
  zoom(e) { zoom(e.z); if (e.z) S('zoom', e.z); return 30; },
  zoomies() {
    S('zoomies'); banner('ZOOMIES!', 'zoom'); zoom(8); quake(); const s = $('.spr', V.hero), b = $('.body', V.hero); s.classList.add('dash');
    if (!calm) { const w = V.arena.clientWidth, x0 = b.getBoundingClientRect().left; b.animate([{ translate: '0 0', easing: 'steps(14)' }, { translate: `${w - x0 + 40}px 0`, offset: .45 }, { translate: `${-x0 - 260}px 0`, offset: .451, easing: 'steps(10)' }, { translate: '0 0' }], { duration: 950 }); for (let i = 0; i < 12; i++) setTimeout(() => burst(x0 + (w - x0) * i / 11, V.arena.getBoundingClientRect().bottom - 40, 'puff', 4, { v: 1, up: .6 }), i * 36); }
    setTimeout(() => s.classList.remove('dash'), 950); V.combo = 1; return 560;
  },
  toy(e) { const b = $(`#toys [data-t="${e.id}"]`); if (b) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); } if (e.id === 'cone') { const [x, y] = at(V.hero); pop(x, y - 30, 'Back up!', '', '#ffd23e'); S('up'); return 500; } return 40; },
  tickle(e) { const a = A(e.who), [x, y] = at(a); show(a, e.s); S('tickle'); face(a, 'hurt', 360); anim(a, 'shake'); pop(x, y - 12, e.n, '', '#ffb3d2'); burst(x, y, 'tickle', 4, { up: 1 }); return 320; },
  foe(e) { show(A(e.who), e.s); return 60; },
  sync(e) { show(A(e.who), e.s); },
  move(e) {
    const a = A(e.who), [x, y] = at(a); V.mv[e.who] = null; $('.intent', a).innerHTML = ''; pop(x, y - V.u * 30, e.name, 'small', '#fff'); V.combo = 0;
    if (!e.atk) { anim(a, 'hopp'); S('bork', PITCH[foeName(e.who)] || 1.1); } else if (Math.random() < .5) S('bork', PITCH[foeName(e.who)] || 1.1); return 330;
  },
  junk(e) { S('splat'); const [x, y] = at(V.hero); burst(x, y, e.id === 'mud' ? 'i_mess' : 'sq', 8, { c: '#96a548' }); pop(x, y - 10, `${e.n} ${CARDS[e.id].name}!`, 'small', '#e0b98c'); counts(); return 300; },
  steal(e) { if (!e.n) return; S('bone'); const [x, y] = at(V.foes[e.who]); burst(x, y, 'bone', 6); pop(x, y, `−${e.n} bones`, 'small', '#ffd23e'); const b = $('#bn'); if (b) b.textContent = V.run.bones; return 260; },
  intent(e) { V.mv[e.who] = e.mv; intent(e.who); },
  nap(e) {
    const a = A(e.who), [x, y] = at(a), s = $('.spr', a); setTimeout(() => { s.className = 'spr out' + (e.who === 'p' ? '' : ' flip'); if (e.who !== 'p') a.classList.add('out'); }, 110);
    S('nap'); burst(x, y, 'puff', 14); for (let i = 0; i < 3; i++) setTimeout(() => burst(x, y - 20, 'sleepy', 2, { v: .5, up: 1, g: -.02, l: 60 }), 250 + i * 260);
    if (e.who !== 'p') { V.mv[e.who] = null; a.removeAttribute('data-tip'); } return 420;
  },
  win() { V.busy = true; hand(); AUDIO.play(null); S('win'); confetti(90); const s = $('.spr', V.hero); s.className = 'spr joy'; let n = 0; const j = setInterval(() => { if (++n > 4 || !V) return clearInterval(j); anim(V.hero, 'hopp'); }, 300); const f = V.onEnd; setTimeout(() => { V = null; f(true); }, calm ? 400 : 1500); },
  lose() { V.busy = true; hand(); AUDIO.play(null); S('lose'); const f = V.onEnd; setTimeout(() => { V = null; f(false); }, calm ? 400 : 1900); },
};
globalThis.BATTLE = { start, get view() { return V; } };
})();

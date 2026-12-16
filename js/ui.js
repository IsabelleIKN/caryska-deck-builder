// Shared UI bits: sprites, cards, particles, tooltips, modals, saving.
(() => {
const { CARDS, KEY, TOYS } = DATA, { vals, cost } = ENGINE;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.style.setProperty('--aw', ATLAS.w);

const spr = (n, cls = '', style = '') => { const a = ATLAS.s[n]; return `<i class="spr ${cls}" style="--x:${a[0]};--y:${a[1]};--w:${a[2]};--h:${a[3]};${style}"></i>`; };

// --- saving: localStorage when we have it, memory when we don't
const mem = {};
const store = {
  get(k) { try { const v = localStorage.getItem('ffcg-' + k); if (v) return JSON.parse(v); } catch (e) {} return mem[k] ?? null; },
  set(k, v) { mem[k] = v; try { v == null ? localStorage.removeItem('ffcg-' + k) : localStorage.setItem('ffcg-' + k, JSON.stringify(v)); } catch (e) {} },
  mem,
};

// --- cards
const PL = { Puppies: 'Puppy' };
function cardText(c, g) {
  const d = CARDS[c.id], v = vals(c); let s = d.text, b = null;
  if (g && c.id === 'flop') s += ` ({n})`; if (g && c.id === 'chase') s += ` (${g.zoom} now)`; if (g && c.id === 'goodest') s += ` (${g.played + 1} now)`;
  s = s.replace(/\{s:(\w)\}/g, (m, k) => v[k] > 1 ? 's' : '');
  s = s.replace(/\{(\w+)\}/g, (m, k) => {
    if (k === 'n' && c.id === 'flop') return g.calc(g.p, null, g.p.fluff);
    if (k === 'x') return `<em>${v[d.vx]}</em>`;
    if (k === 'b' && g) { b = g.calc(g.p, null, v.b); return `<em class="${b > v.b ? 'hi' : b < v.b ? 'lo' : ''}">${b}</em>`; }
    return `<em>${v[k]}</em>`;
  });
  return s.replace(/\[([^\]]+)\]/g, '<b>$1</b>');
}
const keysOf = c => [...new Set([...CARDS[c.id].text.matchAll(/\[([^\]]+)\]/g)].map(m => PL[m[1]] || m[1]))].filter(k => KEY[k]);
const RC = { common: '#b9aab4', uncommon: '#3f8fe0', rare: '#ffb81f', starter: '#b9aab4', token: '#b9aab4', junk: '#6a4128' };
function cardEl(c, g, tag = 'button') {
  const d = CARDS[c.id], k = cost(c), nm = d.name + (c.up ? '+' : '');
  const e = el(`<${tag} class="card ${d.type} ${c.up ? 'up' : ''}" style="--rc:${RC[d.rar]}">${k == null ? '' : `<span class="cost ${k < d.cost ? 'less' : ''}">${k}</span>`}<span class="in"><span class="nm ${nm.length > 12 ? 'l' : ''}">${nm}</span>${spr('a_' + c.id, 'art')}<span class="tx"><span>${cardText(c, g)}</span></span><span class="ty"><i></i>${d.type}</span></span></${tag}>`);
  e.card = c; e.setAttribute('aria-label', `${nm}, costs ${k ?? 'nothing, cannot be played'}. ${e.querySelector('.tx').textContent}`);
  return e;
}
const keyList = cs => { const ks = [...new Set(cs.flatMap(keysOf))].filter(k => !['Boop', 'Fluff', 'Treat', 'Treats', 'Pep'].includes(k)); return ks.length ? `<div class="keys">${ks.map(k => `<div><b>${k}</b> ${KEY[k]}</div>`).join('')}</div>` : ''; };

// --- tooltips: hover with a mouse, tap on touch. data-tip="Title|Body"
const tip = $('#tip'); let tipFor = null;
function showTip(t, html, side) {
  tipFor = t; tip.innerHTML = html; tip.hidden = false;
  const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  let x = r.left + r.width / 2 - w / 2, y = r.bottom + 10;
  if (side) { x = r.right + 14; y = r.top; if (x + w > innerWidth - 8) x = r.left - w - 14; if (x < 8) { x = r.left + r.width / 2 - w / 2; y = r.top - h - 12; } }
  else if (y + h > innerHeight - 8) y = r.top - h - 10;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px'; tip.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px';
}
const hideTip = () => { tip.hidden = true; tipFor = null; };
const tipHtml = s => { const [a, b] = s.split('|'); return `<b>${a}</b>${b || ''}`; };
addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const t = e.target.closest('[data-tip]');
  if (t) return showTip(t, tipHtml(t.dataset.tip));
  const c = e.target.closest('.card'); if (c && c.card && !c.classList.contains('drag') && !(innerWidth < 700 && c.closest('#hand'))) { const k = keysOf(c.card).filter(x => x !== 'Boop' && x !== 'Pep'); if (k.length) return showTip(c, k.map(x => `<div class="kw"><b>${x}</b> ${KEY[x]}</div>`).join(''), true); }
  hideTip();
});
addEventListener('click', e => { const t = e.target.closest('[data-tip]'); if (t && tipFor !== t) showTip(t, tipHtml(t.dataset.tip)); else if (!t) hideTip(); });

// --- modal
const modal = $('#modal'); let onClose = null;
function openModal(title, body, o = {}) {
  hideTip(); modal.innerHTML = ''; const b = el(`<div class="box" role="dialog" aria-modal="true" aria-label="${title}"><div class="hd"><h2>${title}</h2>${o.locked ? '' : '<button class="btn alt" data-x>Close</button>'}</div><div class="bd"></div></div>`);
  typeof body === 'string' ? $('.bd', b).innerHTML = body : $('.bd', b).append(body);
  modal.append(b); modal.hidden = false; modal.classList.toggle('peek', !!o.peek); onClose = o.close || null;
  const x = $('[data-x]', b); if (x) x.onclick = () => { AUDIO.fx('click'); closeModal(); };
  (x || $('button', b))?.focus({ preventScroll: true });
}
function closeModal(quiet) { modal.hidden = true; modal.innerHTML = ''; hideTip(); const f = onClose; onClose = null; if (f && quiet !== true) f(); }
modal.addEventListener('pointerdown', e => { if (e.target === modal && $('[data-x]', modal)) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden && $('[data-x]', modal)) { e.stopImmediatePropagation(); closeModal(); } });

function showCards(title, cards, o = {}) {
  const w = el('<div class="cards"></div>'); w.style.setProperty('--k', innerWidth < 500 ? '2.1px' : '2.3px');
  const l = [...cards].sort((a, b) => CARDS[a.id].type.localeCompare(CARDS[b.id].type) || a.id.localeCompare(b.id));
  for (const c of l) { const e = cardEl(c); e.onclick = () => o.pick ? o.pick(c) : bigCard(c, () => showCards(title, cards, o)); w.append(e); }
  if (!l.length) w.innerHTML = '<p>Nothing in here right now.</p>';
  const box = el('<div></div>'); if (o.note) box.append(el(`<p style="text-align:center;margin-bottom:14px">${o.note}</p>`)); box.append(w);
  openModal(title, box, { ...o, peek: true });
}
// one card, large, with its keywords and what upgrading does
function bigCard(c, back) {
  const w = el('<div style="display:grid;gap:18px;justify-items:center"><div class="cards" style="--k:3px"></div></div>'), r = $('.cards', w);
  r.append(cardEl(c, null, 'div')); const d = CARDS[c.id];
  if (!c.up && d.type !== 'junk') { const u = el('<div class="slot"></div>'); u.append(cardEl({ ...c, up: true }, null, 'div')); r.append(u); }
  const k = keysOf(c); w.append(el(`<div class="keys">${k.map(x => `<div><b>${x}</b> ${KEY[x]}</div>`).join('') || 'No tricks, just vibes.'}</div>`));
  openModal(d.name + (c.up ? '+' : d.type === 'junk' ? '' : ' and its upgrade'), w, { close: back, peek: true });
}

// --- particles, drawn on one canvas at chunky resolution
const cv = $('#fx'), cx = cv.getContext('2d'), P = [], img = new Image(); img.src = 'assets/atlas.png';
const R = 3; let live = false;
const fit = () => { cv.width = Math.ceil(innerWidth / R); cv.height = Math.ceil(innerHeight / R); }; fit(); addEventListener('resize', fit);
function burst(x, y, kind, n = 10, o = {}) {
  if (calm) return; const cols = ['#ff79ae', '#ffd23e', '#2fbfae', '#8a55d6', '#63bf45', '#e8463f'];
  for (let i = 0; i < n && P.length < 420; i++) {
    const a = o.a != null ? o.a + (Math.random() - .5) * (o.sp || 1) : Math.random() * 6.28, v = (o.v || 2.2) * (.4 + Math.random() * .8);
    P.push({ x: x / R + (Math.random() - .5) * (o.w || 8), y: y / R + (Math.random() - .5) * (o.h || 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? .09, l: (o.l || 34) * (.7 + Math.random() * .6), kind, c: o.c || cols[i % 6], s: o.s || 2 });
  }
  if (!live) { live = true; requestAnimationFrame(frame); }
}
let last = 0;
function frame(t) {
  const dt = Math.min(3, (t - last) / 16.7 || 1); last = t; cx.clearRect(0, 0, cv.width, cv.height); cx.imageSmoothingEnabled = false;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= .985; p.l -= dt; if (p.l <= 0 || p.y > cv.height + 20) { P.splice(i, 1); continue; }
    if (p.kind === 'sq') { cx.fillStyle = p.c; const s = p.l < 8 ? 1 : p.s; cx.fillRect(p.x | 0, p.y | 0, s, s); }
    else if (p.kind === 'puff') { cx.fillStyle = '#fff'; const s = Math.max(1, Math.min(5, p.l / 5)) | 0; cx.fillRect((p.x - s) | 0, (p.y - s / 2) | 0, s * 2, s); cx.fillRect((p.x - s / 2) | 0, (p.y - s) | 0, s, s * 2); }
    else { const a = ATLAS.s[p.kind]; if (p.l > 6 || (p.l | 0) % 2) cx.drawImage(img, a[0], a[1], a[2], a[3], (p.x - a[2] / 2) | 0, (p.y - a[3] / 2) | 0, a[2], a[3]); }
  }
  if (P.length) requestAnimationFrame(frame); else { live = false; cx.clearRect(0, 0, cv.width, cv.height); }
}
const clearFx = () => { P.length = 0; };
function confetti(n = 120) { for (let i = 0; i < n / 10; i++) setTimeout(() => burst(Math.random() * innerWidth, -10, 'sq', 10, { w: innerWidth / R, v: .8, g: .03, l: 190, s: 3 }), i * 60); }
function pop(x, y, text, cls = '', col) { const e = el(`<div class="pop ${cls}">${text}</div>`); e.style.left = x + 'px'; e.style.top = y + 'px'; if (col) e.style.color = col; document.body.append(e); setTimeout(() => e.remove(), 900); }
const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

async function wipe(fn) { if (calm) { fn(); return; } const w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); await wait(230); fn(); }
const toyBtn = (t, extra = '') => `<button class="toybtn panel">${spr('t_' + t)}<span><b>${TOYS[t].n}</b><span>${TOYS[t].d}</span>${extra}</span></button>`;
const half = n => { const s = 1 / Math.max(1, Math.round(devicePixelRatio || 1)); return Math.max(1, Math.floor(n / s) * s); };  // snap sizes to whole device pixels
const bones = n => `<span class="price">${spr('bone', '', '--s:1.5px')}${n}</span>`;

// buttons click, everything wakes the audio up
for (const t of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(t, () => AUDIO.boot(), true);

Object.assign(globalThis, { UI: { $, $$, el, wait, calm, spr, store, cardEl, cardText, keyList, showTip, hideTip, openModal, closeModal, showCards, bigCard, burst, confetti, clearFx, pop, mid, wipe, toyBtn, half, bones, modalOpen: () => !modal.hidden, peeking: () => !modal.hidden && modal.classList.contains('peek') } });
})();

// Screens and the trip from backyard to castle.
(() => {
const { CARDS, HEROES, TOYS, ACTS, EVENTS, UPGRADES } = DATA, { Run } = ENGINE;
const { $, $$, el, wait, calm, spr, store, cardEl, keyList, openModal, closeModal, showCards, bigCard, burst, confetti, mid, wipe, toyBtn, half, bones } = UI, S = (...a) => AUDIO.fx(...a);
let run = null, meta;
const screen = $('#screen'), top = $('#top');

const freshMeta = () => ({ paws: 0, up: {}, fun: 0, level: 0, trips: 0, wins: 0, best: 0, hero: 'biscuit', snd: true, mus: true, seen: false });
const saveMeta = () => store.set('meta', meta);
const saveRun = () => store.set('run', run ? run.save() : null);

function go(fn, music) { if (music) AUDIO.play(music); return wipe(() => { UI.hideTip(); UI.clearFx(); screen.replaceChildren(); const n = fn(); if (n) screen.append(n); drawTop(); }); }
const on = (r, s, f) => $$(s, r).forEach(b => b.addEventListener('click', e => { S('click'); f(b, e); }));
const bg = n => `<div class="bg" style="background-image:url(assets/bg_${n}.png);background-size:${480 * bgS()}px auto;background-position:center bottom ${/room|title/.test(n) ? 0 : -70 * bgS()}px"></div>`;
const bgS = () => Math.max(Math.ceil(innerWidth / 480 * 2) / 2, Math.ceil(innerHeight / 270 * 2) / 2);
const castU = () => half(Math.min(4, Math.max(1.5, Math.min(innerWidth / 190, innerHeight / 190))));

// --- top bar
function drawTop() {
  top.hidden = !run; if (!run) return;
  top.innerHTML = `<div class="stat" data-tip="Pep|Run out and it is nap time.">${spr('heart')}<span id="hp">${run.pep}/${run.max}</span></div><div class="stat" data-tip="Bones|Spend them at the shop.">${spr('bone')}<span id="bn">${run.bones}</span></div>
    <div id="toys">${run.toys.map(t => `<button data-t="${t}" data-tip="${TOYS[t].n}|${TOYS[t].d}" aria-label="${TOYS[t].n}">${spr('t_' + t)}</button>`).join('')}</div><span class="sp"></span>
    <button class="icon" id="deck" aria-label="Your deck" data-tip="Your deck">${spr('draw')}<small>${run.deck.length}</small></button>${sound()}<button class="icon" id="quit" aria-label="Menu" data-tip="Menu">${spr('exit')}</button>`;
  $('#deck').onclick = () => { S('click'); showCards('Your deck', run.deck, { note: 'Tap a card to see it up close.' }); };
  $('#quit').onclick = quit; wireSound(top);
}
const sound = () => `<button class="icon" data-s="mus" aria-label="Music">${spr(meta.mus ? 'music' : 'nomusic')}</button><button class="icon" data-s="snd" aria-label="Sound effects">${spr(meta.snd ? 'snd' : 'mute')}</button>`;
function wireSound(r) { $$('[data-s]', r).forEach(b => b.onclick = () => { const k = b.dataset.s; meta[k] = !meta[k]; AUDIO.set(k, meta[k]); saveMeta(); b.innerHTML = spr(k === 'mus' ? (meta.mus ? 'music' : 'nomusic') : meta.snd ? 'snd' : 'mute'); S('click'); }); }
function quit() {
  S('click'); const b = el(`<div style="display:grid;gap:14px;justify-items:center;text-align:center"><p>Your trip is saved at the last map stop.</p><div class="row"><button class="btn" data-a="stay">Keep playing</button><button class="btn alt" data-a="help">How to play</button><button class="btn alt" data-a="title">Title screen</button><button class="btn pink" data-a="end">End this trip</button></div></div>`);
  openModal('Taking a break?', b);
  on(b, 'button', x => { const a = x.dataset.a; closeModal(); if (a === 'title') { run = null; go(title, 'title'); } if (a === 'end') finish(false); if (a === 'help') how(); });
}

// --- title
function title() {
  const saved = store.get('run'), cs = ['p_biscuit', 'p_pepper', 'p_mochi', 'p_sable', 'p_biscuit'], ls = half(Math.min(5, (innerWidth - 12) / 236, innerHeight * .46 / 104));
  const r = el(`<section class="title" style="--ls:${ls}px;--ps:${half(Math.max(2, bgS()))}px">${bg('title')}${spr('logo', 'logo')}<h1 hidden>Caryska's Fun Fun Card Game</h1>
    <div class="menu">${saved ? '<button class="btn big gold" data-a="cont">Keep going</button>' : ''}<button class="btn ${saved ? 'alt' : 'big gold'}" data-a="play">${saved ? 'New trip' : 'Play!'}</button>
      <div class="row"><button class="btn pink" data-a="house">${spr('paw')}Doghouse</button><button class="btn teal" data-a="album">Card album</button><button class="btn alt" data-a="how">How to play</button></div></div><div style="height:16%"></div>
    <div class="parade">${cs.map((c, i) => spr(c, '', `--i:${i};--d:${6.5 + i * 1.3}s;--dl:${-i * 2.1}s;bottom:${[6, 30, 2, 44, 18][i]}%;z-index:${[4, 2, 5, 1, 3][i]}`)).join('')}</div><div class="corner">${sound()}</div></section>`);
  wireSound(r);
  on(r, '[data-a]', b => ({ cont: () => { run = Run.load(saved); go(map, 'title'); S('borks'); }, play: () => { S('borks'); go(heroes); }, house: () => go(house), album, how }[b.dataset.a]()));
  return r;
}
function how() {
  openModal('How to play', `<div class="how">
    <div>${spr('a_boop', '', '--s:.9px')}<p>Tire out every rival corgi. At 0 Pep they fall asleep and you win. Nobody gets hurt, everybody gets a nap.</p></div>
    <div>${spr('treat')}<p>Cards cost <b>Treats</b>. You get 3 each turn. Drag a card onto a rival, or tap it and then tap who it is for.</p></div>
    <div>${spr('i_boop')}<p>The bubble above a rival shows what they will do next. Use <b>Fluff</b> to soak up boops.</p></div>
    <div>${spr('clock')}<p>You get <b>${DATA.TURN_SECONDS} seconds</b> each turn. When the sand runs out, your turn ends by itself.</p></div>
    <div>${spr('zoom')}<p>Every card you play fills the <b>Zoomies</b> bar. Fill it up and something great happens.</p></div>
    <div>${spr('draw')}<p>After each battle, add a card to your deck. A small, clever deck beats a big messy one.</p></div>
    <div>${spr('paw')}<p>When a trip ends you earn <b>paws</b>. Spend them in the Doghouse so the next trip goes better.</p></div>
    <p style="font-size:19px">Keyboard: number keys pick a card, Enter plays it, arrows change target, E ends your turn. On a phone, hold a card to see it up close.</p></div>`);
}
function album() {
  const all = Object.keys(CARDS).filter(i => !['token', 'junk'].includes(CARDS[i].rar)).map((id, u) => ({ id, up: false, u: -u - 1 }));
  showCards('Card album', all, { note: `All ${all.length} cards. Tap one to see its upgrade.` });
}

// --- pick a corgi
function heroes() {
  let h = meta.up[meta.hero] || meta.hero === 'biscuit' ? meta.hero : 'biscuit', lvl = Math.min(meta.level, meta.fun);
  const r = el(`<section>${bg('yard')}<div class="page"><div class="mid"><h2 class="sign">Who is going on an adventure?</h2><div class="heroes">${Object.entries(HEROES).map(([id, x]) => { const ok = id === 'biscuit' || meta.up[id]; return `<button class="hero-card panel ${ok ? '' : 'lock'}" data-h="${id}" ${ok ? '' : 'aria-disabled="true"'}>${spr('h_' + id, ok ? 'idle' : '')}<h3>${ok ? x.name : 'Not here yet'}</h3><p>${ok ? x.blurb : `Invite ${x.name} from the Doghouse for 40 paws.`}</p>${ok ? `<div class="toyline">${spr('t_' + x.toy)}<span><b>${TOYS[x.toy].n}</b>${TOYS[x.toy].d}</span></div>` : ''}</button>`; }).join('')}</div>
    ${meta.fun ? `<div class="panel row lvl"><button class="btn alt" data-l="-1" aria-label="Less challenge">−</button><span><b id="lv"></b></span><button class="btn alt" data-l="1" aria-label="More challenge">+</button></div>` : ''}
    <div class="row"><button class="btn alt" data-back>Back</button><button class="btn big gold" data-go>Walkies!</button></div></div></div></section>`);
  const paint = () => { $$('[data-h]', r).forEach(b => b.setAttribute('aria-pressed', b.dataset.h === h)); const l = $('#lv', r); if (l) l.textContent = lvl ? `Fun level ${lvl}: rivals are ${lvl * 7}% peppier` : 'Fun level 0: the normal amount of fun'; };
  paint();
  $$('[data-h]', r).forEach(b => b.onclick = () => { if (b.classList.contains('lock')) return S('no'); h = b.dataset.h; S('borks', { biscuit: 1, pepper: 1.2, mochi: 1.45 }[h]); burst(...mid(b), 'heart', 8, { up: 1.5 }); paint(); });
  on(r, '[data-l]', b => { lvl = Math.max(0, Math.min(meta.fun, lvl + +b.dataset.l)); paint(); });
  on(r, '[data-back]', () => go(title));
  on(r, '[data-go]', () => { meta.hero = h; meta.level = lvl; meta.trips++; run = new Run(h, meta, lvl); const first = !meta.seen; meta.seen = true; saveMeta(); S('zoomies'); go(() => map(true)).then(() => first && how()); });
  return r;
}

// --- map
const NAMES = { battle: 'Playdate|Tire out some rivals for bones and a card.', elite: 'Big tough corgi|A harder battle. The reward is a toy.', rest: 'Nap spot|Get Pep back, or train a card.', shop: 'Corgi Mart|Spend your bones.', event: 'Something odd|Could be anything.', treasure: 'Buried treasure|A free toy!', boss: 'Boss|The top dog around here.' };
function map(intro) {
  saveRun(); const A = ACTS[run.act], W = innerWidth, tall = innerHeight > W * .95, opts = run.options().map(String);
  const pos = (y, x) => { const j = ((y * 7 + x * 13 + run.act * 5) % 5 - 2) * .9, a = 8 + y * 12, b = y === 7 ? 50 : 17 + x * 22 + j; return tall ? [y === 7 ? 64 : 12 + x * 25 + j, 93 - y * 12] : [a, b]; };
  let lines = '', nodes = ''; const here = run.pos || [-1, 0];
  const ln = (a, b, c) => { const [x1, y1] = pos(...a), [x2, y2] = pos(...b); lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c ? '#3a2030' : '#fff'}" stroke-width="${c ? 7 : 5}" stroke-dasharray="10 9" vector-effect="non-scaling-stroke"/>`; };
  run.map.flat().forEach(n => { if (!n) return; const p = [n.y, n.x]; (n.y < 6 ? n.next.map(k => [n.y + 1, k]) : [[7, 0]]).forEach(t => ln(p, t, here[0] === n.y && here[1] === n.x));
    const c = opts.includes(String(p)), d = n.y <= here[0]; nodes += nd(p, n.type, c, d); });
  function nd(p, t, c, d) { const [x, y] = pos(...p); return `<button class="node panel ${t === 'boss' ? 'boss' : ''} ${c ? 'can' : ''} ${d && !c ? 'done' : ''}" style="left:${x}%;top:${y}%" data-p="${t === 'boss' ? 'boss' : p}" data-tip="${t === 'boss' ? `${DATA.FOES[A.boss].n}|${NAMES.boss.split('|')[1]}` : NAMES[t]}" aria-label="${NAMES[t].split('|')[0]}${c ? ', you can go here' : ''}">${spr('n_' + t)}</button>`; }
  nodes += nd([7, 0], 'boss', opts.includes('boss'), false);
  const st = run.pos ? pos(...run.pos) : tall ? [50, 104] : [-4, 50];
  const r = el(`<section class="map" style="background-image:url(assets/map_${A.bg}.png)"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}${spr('p_' + run.hero, 'token idle', `left:${st[0]}%;top:${st[1]}%`)}<h2 class="sign" style="${tall ? 'left:12px;top:12px' : 'right:16px;top:14px'}">${A.n}</h2></section>`);
  let moving = false;
  $$('.node.can', r).forEach(b => b.onclick = async () => {
    if (moving) return; moving = true; UI.hideTip(); const t = $('.token', r), o = b.dataset.p === 'boss' ? ['boss'] : b.dataset.p.split(',').map(Number), p = o[0] === 'boss' ? pos(7, 0) : pos(...o);
    S('squeak'); t.classList.remove('idle'); t.classList.add('run'); t.style.left = p[0] + '%'; t.style.top = p[1] + '%'; await wait(calm ? 60 : 480); S('borks'); enter(o);
  });
  if (intro) setTimeout(() => { const b = el(`<div class="banner">${A.n}</div>`); r.append(b); setTimeout(() => b.remove(), 1100); }, calm ? 0 : 320);
  return r;
}
function enter(o) {
  const t = run.nodeType(o); run.enter(o);
  if (['battle', 'elite', 'boss'].includes(t)) { const e = run.encounter(t); go(() => { drawTop(); BATTLE.start(run, e, t, w => w ? reward(t) : finish(false)); }, t === 'battle' ? 'battle' : 'boss'); }
  else ({ rest, shop, event, treasure })[t]();
}

// --- after a battle
function reward(kind) {
  if (kind === 'boss' && run.act === 2) return finish(true);
  const b = run.bone(run.bonesFor(kind)), toy = kind === 'elite' ? run.newToy() : null; if (toy) run.gain(toy);
  go(() => offer({ head: kind === 'boss' ? `${DATA.FOES[ACTS[run.act].boss].n} is snoring!` : ['Everybody’s napping!', 'What a good game!', 'Best playdate ever!', 'So many borks!'][run.fights % 4], loot: `<div class="row"><span class="panel price">${spr('bone', '', '--s:2px')}+${b} bones</span>${toy ? toyBtn(toy) : ''}</div>`, kind, next: () => kind === 'boss' ? bossToy() : back() }), 'title');
  if (toy) setTimeout(() => S('toy'), 350); else setTimeout(() => S('bone'), 300);
}
const back = () => go(map, 'title');
function offer({ head, loot = '', kind, next }) {
  const r = el(`<section>${bg(ACTS[run.act].bg)}<div class="page"><div class="mid"><h2 class="sign">${head}</h2>${loot}<h3 class="sign" style="font-size:24px">Pick a card to keep</h3><div class="cards"></div><div id="kl"></div><div class="row"><button class="btn alt" data-skip>No thanks</button><button class="btn teal" data-re></button></div></div></div></section>`);
  let cs = run.offer(kind); const w = $('.cards', r), re = $('[data-re]', r);
  const paint = () => {
    const n = cs.length; w.style.setProperty('--k', Math.min(3, Math.floor((innerWidth - 32 - 10 * (n - 1)) / (n > 3 && innerWidth < 600 ? 2 : n) / 60 * 4) / 4) + 'px'); w.style.gap = '10px'; w.replaceChildren();
    cs.forEach((c, i) => { const e = cardEl(c); e.classList.add('rise'); e.style.animationDelay = calm ? '0s' : i * .12 + 's'; e.onclick = () => { if (w.done) return; w.done = true; run.add(c.id, c.up); S('up'); S('squeak'); burst(...mid(e), 'star', 14); drawTop(); setTimeout(next, calm ? 50 : 420); }; w.append(e); });
    $('#kl', r).innerHTML = keyList(cs); re.hidden = !run.rerolls; re.textContent = `Sniff again (${run.rerolls} left)`;
  };
  paint(); on(r, '[data-skip]', () => { if (!w.done) { w.done = true; next(); } }); on(r, '[data-re]', () => { if (run.rerolls && !w.done) { run.rerolls--; cs = run.offer(kind); S('card'); paint(); } });
  return r;
}
function bossToy() {
  const a = run.newToy('boss'), b = run.newToy('boss', [a]), l = [a, b].filter(Boolean);
  go(() => {
    const r = el(`<section>${bg(ACTS[run.act].bg)}<div class="page"><div class="mid"><h2 class="sign">Choose a very special toy</h2><div class="row">${l.map(t => toyBtn(t)).join('')}</div></div></div></section>`); let d = false;
    $$('.toybtn', r).forEach((x, i) => x.onclick = () => { if (d) return; d = true; run.gain(l[i]); S('chest'); burst(...mid(x), 'star', 18); drawTop(); setTimeout(() => { run.nextAct(); go(() => map(true), 'title'); }, 600); }); return r;
  });
}

// --- stops along the way
const scene = (who, name, text, opts, cls = 'idle') => el(`<section>${bg('room')}<div class="page"><div class="mid"><div class="scene"><div class="cast" style="--u:${castU()}px;--s:${castU()}px">${who ? spr(who, cls) : ''}</div><div class="panel talk"><h2>${name}</h2><p>${text}</p><div class="opts">${opts}</div></div></div></div></div></section>`);
const opt = (n, d, i, off) => `<button class="opt" data-i="${i}" ${off ? 'disabled' : ''}><b>${n}</b><span>${d}</span></button>`;
function pickCard(title, note, ok, done) {
  const l = run.deck.filter(ok); if (!l.length) return done(null);
  showCards(title, l, { note, locked: true, pick: c => { closeModal(); done(c); } });
}
const canUp = c => !c.up && CARDS[c.id].type !== 'junk';
function showUpgrade(c, title, next) {
  const w = el('<div style="display:grid;gap:18px;justify-items:center"><div class="cards" style="--k:3px"></div><button class="btn gold">Good dog!</button></div>'); $('.cards', w).append(cardEl(c, null, 'div'));
  openModal(title, w, { locked: true }); S('up'); setTimeout(() => burst(...mid($('.card', w)), 'star', 20), 60); $('button', w).onclick = () => { S('click'); closeModal(); next(); };
}
function doPick(p, next) {
  const A = { up: ['Upgrade which card?', 'Practice makes perfect.', canUp, c => { c.up = true; showUpgrade(c, 'Upgraded!', next); }], rm: ['Remove which card?', 'It goes to live on a lovely farm.', () => true, c => { run.drop(c); S('poof'); next(); }],
    dup: ['Copy which card?', 'Two is better than one.', c => CARDS[c.id].type !== 'junk', c => showUpgrade(run.add(c.id, c.up), 'A second one!', next)], swap: ['Swap which card?', 'You get a random uncommon or rare card back.', () => true, c => showUpgrade(run.swap(c), 'The spirits provide', next)] }[p];
  pickCard(A[0], A[1], A[2], c => { if (!c) return next(); A[3](c); drawTop(); });
}
function rest() {
  go(() => {
    const n = run.napAmount(), r = scene('h_' + run.hero, 'A sunny nap spot', 'The perfect patch of floor. Warm. Slightly crumby.', opt('Take a nap', `Get ${n} Pep back`, 0) + opt('Practise a trick', 'Upgrade a card', 1, !run.deck.some(canUp)));
    let d = false; on(r, '.opt', b => { if (d) return; d = true; const s = $('.cast .spr', r);
      if (b.dataset.i === '0') { run.heal(n); drawTop(); s.className = 'spr snooze'; S('nap'); for (let i = 0; i < 5; i++) setTimeout(() => burst(mid(s)[0] + 40, mid(s)[1], 'sleepy', 2, { v: .5, up: 1, g: -.02, l: 70 }), i * 300); setTimeout(() => { S('heal'); burst(...mid(s), 'heart', 10, { up: 1.5 }); }, 900); setTimeout(back, 1900); }
      else doPick('up', back); }); return r;
  }, 'cozy');
}
function treasure() {
  go(() => {
    const t = run.newToy(), b = run.bonesFor('treasure'), r = scene(null, 'X marks the spot', 'Something is buried here. Your paws are already moving.', opt('Dig it up!', 'Bones and a free toy', 0)), c = $('.cast', r); c.innerHTML = spr('chest'); let d = false;
    on(r, '.opt', () => { if (d) return; d = true; $('.spr', c).style.setProperty('--f', 1); S('chest'); burst(...mid(c), 'bone', 12, { up: 2 }); burst(...mid(c), 'star', 10, { up: 2 }); const g = run.bone(b); run.gain(t); drawTop();
      $('.talk', r).innerHTML = `<h2>Treasure!</h2><p>${bones('+' + g + ' bones')}</p>${t ? toyBtn(t) : ''}<div style="margin-top:14px"><button class="btn gold">Lovely</button></div>`; $('.btn', r).onclick = () => { S('click'); back(); }; }); return r;
  }, 'cozy');
}
function shop() {
  const st = run.shop(), treat = run.has('cookie') ? run.heal(12) : 0; let moodT;
  go(() => {
    const r = el(`<section>${bg('room')}<div class="page"><div class="mid"><div class="scene"><div class="cast" style="--s:${Math.min(3, castU())}px">${spr('c_shop', 'idle')}</div><div class="panel" style="max-width:420px"><h2>Corgi Mart</h2><p id="say">“Everything here is priced by smell.”${treat ? ` You had a cookie on the way in and got ${treat} Pep back.` : ''}</p></div></div><div class="cards"></div><div id="more"></div><button class="btn gold" data-x>Leave</button></div></div></section>`);
    const say = t => { $('#say', r).textContent = t; const s = $('.cast .spr', r); s.classList.remove('idle'); s.style.setProperty('--f', 2); clearTimeout(moodT); moodT = setTimeout(() => { s.style.removeProperty('--f'); s.classList.add('idle'); }, 900); };
    const pay = (p, e) => { if (run.bones < p) { S('no'); say('“Bones first, then goods. I have a mortgage.”'); return false; } run.bones -= p; S('bone'); burst(...mid(e), 'bone', 8); drawTop(); return true; };
    const w = $('.cards', r); w.style.setProperty('--k', (innerWidth < 600 ? 1.9 : 2.25) + 'px');
    const paint = () => {
      w.replaceChildren(...st.cards.map(x => { const s = el('<div class="slot"></div>'), c = cardEl(x.c); if (x.sold) c.classList.add('sold'); s.append(c, el(`<span class="panel price" style="padding:2px 8px;--px:3px;${x.sale ? 'background:#ffd23e' : ''}${x.sold ? ';visibility:hidden' : ''}">${spr('bone', '', '--s:1.5px')}${x.p}${x.sale ? ' Sale!' : ''}</span>`)); c.onclick = () => { if (pay(x.p, c)) { run.add(x.c.id, x.c.up); x.sold = true; drawTop(); say('“Excellent taste. Mine, specifically.”'); paint(); } }; return s; }));
      const m = $('#more', r); m.innerHTML = st.toys.map((x, i) => x.sold ? '' : toyBtn(x.t, `<span>${bones(x.p)}</span>`).replace('<button', `<button data-t="${i}"`)).join('') + `<button class="toybtn panel" data-s ${st.ate ? 'disabled' : ''}>${spr('treat', '', '--s:2.6px')}<span><b>Hot dog</b><span>Get 18 Pep back. It is just a name.</span>${bones(st.snack)}</span></button><button class="toybtn panel" data-r ${st.rmUsed ? 'disabled' : ''}>${spr('disc', '', '--s:2.6px')}<span><b>Lose a card</b><span>Remove one card from your deck.</span>${bones(st.rm)}</span></button>`;
      $$('[data-t]', m).forEach(b => b.onclick = () => { const x = st.toys[+b.dataset.t]; if (pay(x.p, b)) { run.gain(x.t); x.sold = true; S('toy'); drawTop(); say('“It squeaks. I checked. For an hour.”'); paint(); } });
      $('[data-s]', m).onclick = e => { if (pay(st.snack, e.currentTarget)) { run.heal(18); st.ate = true; S('heal'); drawTop(); say('“Fresh from the floor this morning.”'); paint(); } };
      $('[data-r]', m).onclick = () => { if (run.bones < st.rm) return pay(st.rm, w); pickCard('Remove which card?', 'It goes to live on a lovely farm.', () => true, c => { if (c && pay(st.rm, w)) { run.drop(c); run.removes++; st.rmUsed = true; drawTop(); say('“What card? I never saw a card.”'); paint(); } }); };
    };
    paint(); on(r, '[data-x]', back); return r;
  }, 'cozy');
}
function event() {
  const E = EVENTS[run.event()];
  go(() => {
    const r = scene(E.who, E.n, E.t, E.o.map((o, i) => opt(o.n, o.d, i, (o.can && !o.can(run)) || (o.bet && run.bones < 30))).join('')); if (!E.who) $('.cast', r).innerHTML = spr('i_mess', '', '--s:8px'); let d = false;
    const after = x => {
      drawTop(); if (x.toy) { run.gain(x.toy); S('toy'); drawTop(); }
      $('.talk', r).innerHTML = `<h2>${E.n}</h2><p>${x.t}</p>${x.toy ? toyBtn(x.toy) : ''}<div style="margin-top:12px"><button class="btn gold">${x.pick || x.cards ? 'Ooh' : 'Onwards'}</button></div>`;
      $('.btn', r).onclick = () => { S('click'); x.pick ? doPick(x.pick, back) : x.cards ? go(() => offer({ head: 'A little present', kind: x.cards, next: back })) : back(); }; $('.btn', r).focus({ preventScroll: true });
    };
    on(r, '.opt', b => { if (d) return; d = true; const o = E.o[+b.dataset.i], p = run.pep, m = run.bones; if (o.bet) { run.bone(-30); drawTop(); return race(r, o.bet, after); } const x = o.go(run); if (run.pep < p) S('ow'); else if (run.pep > p) S('heal'); else if (run.bones > m) S('bone'); after(x); }); return r;
  }, 'cozy');
}
function race(r, bet, after) {
  const t = el(`<div class="track">${[1, 2, 3].map(i => `<div class="lane">${spr('r_' + i, 'run')}</div>`).join('')}</div>`); $('.mid', r).prepend(t); $('.talk', r).innerHTML = `<h2>And they’re off!</h2><p>You bet on number ${bet}. Bork loudly, it helps.</p>`; $('.cast', r).hidden = true;
  t.scrollIntoView({ block: 'nearest' }); const L = $$('.spr', t), rs = parseFloat(getComputedStyle(t).getPropertyValue('--rs')), end = t.clientWidth - 42 - 64 * rs, x = [0, 0, 0], v = [0, 0, 0]; S('zoomies'); let n = 0, t0 = performance.now();
  const step = now => {
    const dt = Math.min(50, now - t0) / 1000; t0 = now; n++;
    for (let i = 0; i < 3; i++) { if (n % 24 === 1) v[i] = end / 4.6 * (.45 + run.rng() * 1.25); x[i] += v[i] * dt; L[i].style.transform = `translateX(${Math.min(end + 10, x[i])}px)`; }
    if (n % 40 === 0) S('bork', 1 + Math.random() * .6);
    const w = x.findIndex(a => a >= end); if (w < 0) return r.isConnected && requestAnimationFrame(step);
    L.forEach(l => l.classList.remove('run')); const won = w + 1 === bet; if (won) { run.bone(90); S('champion'); confetti(90); } else S('lose');
    setTimeout(() => after({ t: won ? `Number ${bet} wins by an ear! You collect 90 bones and do a lap of your own.` : `Number ${w + 1} wins. Number ${bet} stopped to say hello to somebody in the crowd.` }), 900);
  };
  requestAnimationFrame(step);
}

// --- the end
function finish(won) {
  const p = run.paws(won), s = run.stats, lvl = run.fun, hero = run.hero, where = ACTS[run.act].n; meta.paws += p; meta.best = Math.max(meta.best, s.nodes); let unlocked = 0;
  if (won) { meta.wins++; if (lvl === meta.fun && meta.fun < 5) { meta.fun++; meta.level = meta.fun; unlocked = meta.fun; } }
  run = null; saveRun(); saveMeta();
  go(() => {
    const u = castU(), r = el(`<section>${bg(won ? 'title' : 'room')}<div class="page"><div class="mid"><h2 class="sign" style="font-size:46px">${won ? 'You are the Goodest Dog!' : 'Nap time!'}</h2><div class="row" style="--s:${won ? Math.min(u, 2.5) : u}px;flex-wrap:nowrap;gap:0">${won ? ['h_pepper', 'h_' + hero, 'f_queen'].map((n, i) => spr(n, i === 1 ? 'joy' : 'idle', i === 2 ? 'margin-left:-10px' : '')).join('') : spr('h_' + hero, 'snooze')}</div>
      <div class="panel" style="min-width:min(100%,380px);text-align:center;display:grid;gap:12px"><p>${won ? 'Queen Corgina wakes up, yawns, and makes you a knight. Then everyone gets cheese.' : `${HEROES[hero].name} curled up somewhere in ${where}. Good dogs need their sleep.`}</p>
      <div class="tally"><span>Stops visited</span><b>${s.nodes}</b><span>Rivals put to sleep</span><b>${s.naps}</b><span>Zoomies</span><b>${s.zoomies}</b><span class="sum">Paws earned</span><b class="sum">${p}</b></div>${unlocked ? `<p><b>Fun level ${unlocked} unlocked!</b> Pick it before your next trip.</p>` : ''}</div>
      <div class="row"><button class="btn big gold" data-a="again">Go again!</button><button class="btn pink" data-a="house">${spr('paw')}Doghouse</button><button class="btn alt" data-a="title">Title</button></div></div></div></section>`);
    on(r, '[data-a]', b => go({ again: heroes, house, title }[b.dataset.a], 'title')); return r;
  }, won ? 'title' : 'cozy').then(() => { if (won) { S('champion'); confetti(300); } });
}

// --- doghouse
function house() {
  const r = el(`<section>${bg('room')}<div class="page"><div class="mid"><h2 class="sign">The Doghouse</h2><div class="panel row" style="font-size:29px;font-weight:700;padding:8px 20px">${spr('paw', '', '--s:2px')}<span id="pw"></span></div><div class="ups"></div><button class="btn big gold" data-x>Done</button></div></div></section>`);
  const paint = () => {
    $('#pw', r).textContent = `${meta.paws} paws`;
    $('.ups', r).replaceChildren(...UPGRADES.map(u => { const n = meta.up[u.id] || 0, max = n >= u.cost.length, c = u.cost[n];
      const e = el(`<div class="upg panel">${spr(u.i, u.i[0] === 'p' ? 'pup idle' : '')}<div><h3>${u.n}</h3><p>${u.d}</p><div class="pips">${u.cost.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div></div><button class="btn ${max ? 'teal' : 'gold'}" ${max ? 'disabled' : ''} aria-label="${max ? 'Owned' : `Buy ${u.n} for ${c} paws`}">${max ? 'Got it' : spr('paw', '', '--s:1.2px') + c}</button></div>`);
      const b = $('.btn', e); b.onclick = () => { if (meta.paws < c) { S('no'); b.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 160); return; } meta.paws -= c; meta.up[u.id] = n + 1; saveMeta(); S('up'); if (u.cost.length === 1 && HEROES[u.id]) S('borks', 1.3); burst(...mid(e), 'paw', 16, { up: 1.5 }); paint(); }; return e; }));
  };
  paint(); on(r, '[data-x]', () => go(title, 'title')); return r;
}

// --- boot
function boot(data) {
  if (data && data.ffcg) for (const k in data.ffcg) if (store.get(k) == null) store.set(k, data.ffcg[k]);
  meta = { ...freshMeta(), ...(store.get('meta') || {}) }; AUDIO.on.snd = meta.snd; AUDIO.on.mus = meta.mus; AUDIO.play('title');
  screen.replaceChildren(title()); let rt; const W = () => innerWidth + 'x' + innerHeight; let w0 = W();
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (W() === w0) return; w0 = W(); if ($('.title', screen)) screen.replaceChildren(title()); else if ($('.map', screen)) screen.replaceChildren(map()); }, 200); });
}
const hot = window.claude && window.claude.hot;
if (hot) { try { hot.snapshot(() => ({ ffcg: { meta: store.get('meta'), run: store.get('run') } })); } catch (e) {} }
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
globalThis.GAME = { get run() { return run; }, set run(r) { run = r; }, get meta() { return meta; }, go, map, enter, reward, finish, shop, rest, event, treasure, house, heroes, bossToy, drawTop };
})();

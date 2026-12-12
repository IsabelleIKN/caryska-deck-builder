// Paste into the browser console to watch the game play itself (fast).
// autopilot({ speed: 12, trips: 3, pep: 300 })   pep: give the corgi extra Pep so trips reach the end
window.autopilot = async ({ speed = 12, trips = 3, pep = 0 } = {}) => {
  const st = window.__st || (window.__st = window.setTimeout), log = { trips: [], errors: [], seen: {} };
  window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / speed, ...a); window.__log = log;
  addEventListener('error', e => log.errors.push(e.message + ' @' + e.filename.split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => log.errors.push('promise: ' + (e.reason && e.reason.stack || e.reason)));
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], any = a => a[Math.floor(Math.random() * a.length)], W = ms => new Promise(r => st(r, ms));
  const click = (e, t) => { log.seen[t] = (log.seen[t] || 0) + 1; e.click(); };
  let idle = 0, done = 0;
  while (done < trips && idle < 400) {
    await W(40); idle++; const v = BATTLE.view;
    if (!$('#modal').hidden) { const c = $$('#modal .card'), b = $('#modal [data-x]') || $('#modal .btn'); if (b && !$('#modal [data-x]') || !c.length || $('#modal [data-x]')) click(b || any(c), 'modal'); else click(any(c), 'pick'); idle = 0; continue; }
    if (v && v.root.isConnected) {
      if (pep && v.g.p.max < pep) { v.g.p.max = v.g.p.pep = GAME.run.max = GAME.run.pep = pep; }
      if (v.busy) continue; idle = 0; const c = v.hand.filter(c => v.g.can(c));
      if (c.length) { const x = any(c), i = v.hand.indexOf(x), k = String((i + 1) % 10); dispatchEvent(new KeyboardEvent('keydown', { key: k })); await W(5); dispatchEvent(new KeyboardEvent('keydown', { key: k })); log.seen['card ' + x.id] = 1; } else $('#end').click(); continue;
    }
    const again = $('[data-a=again]'); if (again) { log.trips.push($('.sign').textContent + ' ' + $('.tally').textContent); done++; click(again, 'again'); idle = 0; await W(200); continue; }
    if ($('[data-go]')) { const h = $$('.hero-card:not(.lock)'); click(any(h), 'hero'); click($('[data-go]'), 'go'); idle = 0; await W(200); continue; }
    if ($('[data-a=play]')) { click($('[data-a=play]'), 'play'); await W(200); continue; }
    const n = $$('.node.can'); if (n.length) { click(any(n), 'node'); idle = 0; await W(150); continue; }
    const o = $$('.opt:not(:disabled)'); if (o.length) { click(any(o), 'opt ' + $('.talk h2').textContent); idle = 0; await W(120); continue; }
    if ($('#more')) { const b = $$('.toybtn:not(:disabled), .cards .card:not(.sold)'); if (b.length && Math.random() < .6) click(any(b), 'buy'); else click($('[data-x]'), 'leave'); idle = 0; await W(80); continue; }
    if ($('[data-skip]')) { click(any([...$$('.cards .card'), $('[data-skip]')]), 'reward'); idle = 0; await W(150); continue; }
    const t = $$('.toybtn'), b = $('.talk .btn'); if (b) { click(b, 'onwards'); idle = 0; await W(120); continue; } if (t.length) { click(any(t), 'bosstoy'); idle = 0; await W(200); }
  }
  window.setTimeout = st; log.stuck = idle >= 400 ? $('#screen').innerText.slice(0, 200) : false; log.done = true; return log;
};

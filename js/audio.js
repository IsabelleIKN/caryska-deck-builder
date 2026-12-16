// Every sound is synthesized here. No audio files.
(() => {
let ac, master, sfxBus, musBus, noiseBuf, on = { snd: true, mus: true }, song = null, timer = null, step = 0, next = 0;
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = n => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };

function boot() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ac = new AC(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
  sfxBus = ac.createGain(); sfxBus.gain.value = on.snd ? .5 : 0; sfxBus.connect(master);
  musBus = ac.createGain(); musBus.gain.value = on.mus ? .13 : 0; musBus.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (song) play(song, true);
  return true;
}
// one oscillator with a pitch path [[t, hz], ...] and a quick envelope
function tone(path, dur, { type = 'square', vol = .3, at = 0, bus = sfxBus, a = .005, filter } = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; path.forEach(([dt, f], i) => i ? o.frequency.exponentialRampToValueAtTime(Math.max(20, f), t + dt) : o.frequency.setValueAtTime(f, t));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  let n = o; if (filter) { const f = ac.createBiquadFilter(); f.type = filter[0]; f.frequency.value = filter[1]; f.Q.value = filter[2] || 1; o.connect(f); n = f; }
  n.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, { vol = .3, at = 0, type = 'bandpass', f0 = 1000, f1 = f0, q = 1, bus = sfxBus } = {}) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
function bork(p = 1, at = 0, vol = 1.15) {
  for (const [q, f] of [[4, 760], [7, 1500]]) tone([[0, 300 * p], [.035, 480 * p], [.13, 170 * p]], .15, { type: 'sawtooth', vol, at, a: .008, filter: ['bandpass', f * Math.sqrt(p), q] });
  noise(.07, { vol: vol * .3, at, f0: 1300 * p, f1: 500 * p, q: 1.5 });
}
const arp = (ns, gap, o = {}) => ns.forEach((n, i) => tone([[0, hz(n)]], o.dur || .16, { type: 'square', vol: .14, ...o, at: (o.at || 0) + i * gap }));
const FX = {
  bork: (p = 1) => bork(p),
  borks: (p = 1) => { bork(p); bork(p * 1.08, .17); },
  megabork: () => { bork(.55, 0, 1.6); bork(.6, .03, 1.2); tone([[0, 120], [.4, 40]], .5, { type: 'triangle', vol: .6 }); noise(.5, { vol: .3, f0: 900, f1: 100 }); },
  boop: (p = 1) => { tone([[0, 330 * p], [.05, 760 * p]], .1, { type: 'triangle', vol: .55 }); tone([[0, 1200 * p]], .03, { vol: .08 }); },
  big: () => { tone([[0, 260], [.06, 620]], .12, { type: 'triangle', vol: .6 }); tone([[0, 140], [.14, 50]], .18, { type: 'triangle', vol: .6 }); noise(.1, { vol: .25, f0: 700, f1: 200 }); },
  poof: () => noise(.14, { vol: .25, f0: 500, f1: 1600, q: .8 }),
  ow: () => tone([[0, 620], [.06, 900], [.16, 480]], .18, { type: 'triangle', vol: .4 }),
  fluff: () => { noise(.22, { vol: .28, f0: 400, f1: 2400, q: .7 }); tone([[0, 420], [.12, 640]], .16, { type: 'sine', vol: .18 }); },
  squeak: (p = 1) => { tone([[0, 900 * p], [.05, 1700 * p], [.12, 1250 * p]], .13, { type: 'sine', vol: .3 }); tone([[0, 1300 * p], [.05, 1900 * p], [.1, 1500 * p]], .12, { type: 'sine', vol: .25, at: .13 }); },
  card: () => noise(.06, { vol: .22, type: 'highpass', f0: 2500, f1: 5200 }),
  deal: () => noise(.05, { vol: .12, type: 'highpass', f0: 3200, f1: 1800 }),
  click: () => tone([[0, 620], [.03, 880]], .06, { vol: .12 }),
  hover: () => tone([[0, 900]], .025, { type: 'sine', vol: .07 }),
  no: () => tone([[0, 220], [.1, 160]], .14, { vol: .14 }),
  bone: () => arp(['B5', 'E6'], .07, { vol: .13, dur: .14 }),
  treat: () => { noise(.04, { vol: .3, f0: 1800 }); noise(.04, { vol: .25, f0: 1500, at: .07 }); tone([[0, 700], [.08, 1000]], .1, { type: 'triangle', vol: .2 }); },
  heal: () => arp(['C5', 'E5', 'G5', 'C6'], .06, { type: 'triangle', vol: .26 }),
  tickle: () => { for (let i = 0; i < 5; i++) tone([[0, 1100 + (i % 2) * 260], [.04, 1300 + (i % 2) * 260]], .05, { type: 'sine', vol: .2, at: i * .05 }); },
  dizzy: () => tone([[0, 500], [.08, 760], [.16, 460], [.24, 680], [.32, 400]], .34, { type: 'triangle', vol: .24 }),
  sleepy: () => tone([[0, 520], [.3, 260]], .34, { type: 'sine', vol: .28 }),
  buff: () => arp(['D5', 'F#5', 'A5'], .05, { vol: .14 }),
  zoom: (z = 1) => tone([[0, 300 + z * 70], [.05, 360 + z * 80]], .07, { type: 'triangle', vol: .2 }),
  zoomies: () => { arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], .055, { vol: .26, dur: .12 }); for (let i = 0; i < 14; i++) noise(.035, { vol: .5, f0: 320 + (i % 2) * 130, at: .05 + i * .055, q: 2 }); bork(1.25, .42); bork(1.35, .56); },
  nap: () => { tone([[0, 640], [.45, 200]], .5, { type: 'triangle', vol: .3 }); noise(.35, { vol: .12, f0: 200, f1: 420, q: 5, at: .4 }); noise(.4, { vol: .1, f0: 420, f1: 160, q: 5, at: .75 }); },
  splat: () => { noise(.16, { vol: .4, f0: 700, f1: 160, q: 1 }); tone([[0, 200], [.1, 90]], .12, { type: 'sine', vol: .4 }); },
  up: () => arp(['G5', 'B5', 'D6', 'G6', 'B6'], .05, { type: 'triangle', vol: .22, dur: .2 }),
  toy: () => { FX.squeak(1.1); arp(['E6', 'A6'], .08, { at: .2, vol: .1 }); },
  turn: () => arp(['E5', 'A5'], .07, { vol: .1 }),
  tick: (n = 5) => { noise(.03, { vol: .32, f0: n <= 3 ? 2600 : 1900, q: 6 }); tone([[0, n <= 3 ? 1250 : 980]], .04, { type: 'sine', vol: .14 }); },
  timeup: () => { arp(['E6', 'C6', 'E6', 'C6'], .2, { type: 'triangle', vol: .26, dur: .17 }); bork(1.15, .85, .9); },
  chest: () => { noise(.2, { vol: .2, f0: 300, f1: 900 }); arp(['C5', 'F5', 'A5', 'C6', 'F6'], .08, { at: .12, vol: .16, dur: .25 }); },
  win: () => { arp(['G4', 'C5', 'E5', 'G5'], .09, { vol: .18, dur: .2 }); arp(['E5', 'G5', 'C6'], 0, { at: .4, vol: .13, dur: .6 }); bork(1.1, .62); bork(1.2, .8); },
  champion: () => { ['C5 E5 G5', 'C5 E5 G5', 'C5 E5 G5', 'F5 A5 C6', 'G5 B5 D6', 'C6 E6 G6'].forEach((c, i) => c.split(' ').forEach(n => tone([[0, hz(n)]], i === 5 ? 1.2 : .16, { vol: .1, at: [0, .15, .3, .48, .72, .96][i] }))); for (let i = 0; i < 4; i++) bork(.9 + i * .15, 1.3 + i * .17); },
  lose: () => { ['G4', 'F#4', 'F4'].forEach((n, i) => tone([[0, hz(n)]], .26, { type: 'triangle', vol: .34, at: i * .26 })); tone([[0, hz('E4')], [.8, hz('D#4')]], .9, { type: 'triangle', vol: .36, at: .78 }); },
};

// Songs: one token per eighth note. "." rests, "-" holds.
const SONGS = {
  title: { bpm: 126, ch: 'C Am F G C Am F C', lead: 'E5 . G5 . E5 G5 C6 . A5 . G5 E5 . C5 D5 . F5 . A5 . F5 A5 C6 . B5 . A5 G5 . D5 E5 . E5 . G5 . E5 G5 C6 . A5 C6 . A5 G5 . E5 . F5 A5 . F5 G5 B5 . G5 C6 - G5 . C5 - . .' },
  battle: { bpm: 148, ch: 'Am Am F G Am Am F E', lead: 'A4 C5 E5 A5 . E5 . C5 D5 . C5 B4 . A4 B4 C5 F5 . F5 E5 . C5 A4 . G4 B4 D5 G5 . F5 D5 B4 A4 C5 E5 A5 . B5 . C6 B5 . A5 E5 . C5 D5 E5 F5 E5 F5 A5 G5 F5 G5 B5 E5 - G#5 . B5 - E5 .' },
  boss: { bpm: 162, ch: 'Dm Dm A# C Dm Dm A# A', lead: 'D5 . D5 F5 . D5 A5 . G5 F5 . D5 . C5 D5 . A#4 . D5 F5 . A#5 . A5 G5 . E5 C5 . E5 G5 . D5 . D5 F5 . D5 A5 . C6 A5 . F5 . A5 D6 . A#5 A5 G5 F5 G5 A5 A#5 D6 C#6 - A5 . E5 . C#5 .' },
  cozy: { bpm: 98, ch: 'F Dm A# C F Dm A# F', soft: true, lead: 'A4 . C5 . F5 - E5 . D5 - . C5 A4 - . . A#4 . D5 . F5 - D5 . C5 - - . G4 - . . A4 . C5 . F5 - G5 . A5 - . F5 D5 - . . A#4 . D5 . C5 . E5 . F5 - - - . . . .' },
};
const CH = { C: ['C', 'E', 'G'], Am: ['A', 'C', 'E'], F: ['F', 'A', 'C'], G: ['G', 'B', 'D'], E: ['E', 'G#', 'B'], Dm: ['D', 'F', 'A'], 'A#': ['A#', 'D', 'F'], A: ['A', 'C#', 'E'] };
function tick() {
  if (!ac || !song) return; const s = SONGS[song], len = 60 / s.bpm / 2;
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .25) {
    const at = next - ac.currentTime, L = s.L || (s.L = s.lead.split(' ')), i = step % L.length, beat = i % 8, ch = CH[(s.C || (s.C = s.ch.split(' ')))[Math.floor(i / 8)]];
    const loop = Math.floor(step / L.length), n = L[i], o = { bus: musBus, at };
    if (n !== '.' && n !== '-') { let d = 1; while (L[i + d] === '-') d++; tone([[0, hz(n)]], len * d * .95, { ...o, type: s.soft ? 'triangle' : 'square', vol: s.soft ? .5 : .2 }); if (loop % 2 && !s.soft) tone([[0, hz(n) / 2]], len * d * .9, { ...o, vol: .1 }); }
    const bass = { 0: 0, 2: 0, 4: 2, 6: 0, 7: s.soft ? null : 1 }[beat]; if (bass != null) tone([[0, hz(ch[bass] + '2') * (ch[bass] < 'C' ? .5 : 1) * 2]], len * 1.1, { ...o, type: 'triangle', vol: .55 });
    for (let k = 0; k < 2; k++) tone([[0, hz(ch[(i * 2 + k) % 3] + '4')]], len * .45, { ...o, at: at + k * len / 2, vol: s.soft ? .04 : .06 });
    if (!s.soft || loop % 2) {
      if (beat % 4 === 0) tone([[0, 150], [.1, 45]], .13, { ...o, type: 'sine', vol: s.soft ? .4 : .9 });
      if (beat % 4 === 2) noise(.1, { bus: musBus, at, vol: s.soft ? .1 : .35, f0: 1800, f1: 900 });
      noise(.03, { bus: musBus, at, vol: beat % 2 ? .14 : .08, type: 'highpass', f0: 7000 });
    }
    next += len; step++;
  }
}
function play(name, force) {
  if (song === name && !force) return; song = name; step = 0;
  if (!ac) return; next = ac.currentTime + .08; if (!timer) timer = setInterval(tick, 60);
}
const ramp = (bus, v) => { if (bus) bus.gain.setTargetAtTime(v, ac.currentTime, .03); };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
globalThis.AUDIO = {
  boot, play, on,
  set(k, v) { on[k] = v; ramp(k === 'snd' ? sfxBus : musBus, v ? (k === 'snd' ? .5 : .13) : 0); },
  fx(n, ...a) { if (!ac || !on.snd || ac.state !== 'running') return; try { FX[n](...a); } catch (e) { console.warn('sound', n, e); } },
};
})();

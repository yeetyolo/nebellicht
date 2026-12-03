const BUILD = '__BUILD__';
'use strict';
/* ============ NEBELLICHT – core utilities ============ */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = {
  inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1,
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
};
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const now = () => performance.now() / 1000;
const store = {
  get(k, d) { try { const v = localStorage.getItem('nl_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('nl_' + k, JSON.stringify(v)); } catch (e) { } }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);

// Value noise (for terrain / textures)
const Noise = (() => {
  const p = new Uint8Array(512); const g = [];
  for (let i = 0; i < 256; i++) { p[i] = i; g[i] = Math.random(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const s = t => t * t * (3 - 2 * t);
  function n2(x, y) {
    const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255, xf = x - Math.floor(x), yf = y - Math.floor(y);
    const a = g[p[p[xi] + yi]], b = g[p[p[xi + 1] + yi]], c = g[p[p[xi] + yi + 1]], d = g[p[p[xi + 1] + yi + 1]];
    const u = s(xf), v = s(yf); return lerp(lerp(a, b, u), lerp(c, d, u), v);
  }
  function fbm(x, y, o = 4) { let t = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { t += n2(x * f, y * f) * a; n += a; a *= .5; f *= 2; } return t / n; }
  return { n2, fbm };
})();

// Colors
function hsl(h, s, l, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; }
const PCOL = [ // player colors (hue, name)
  { h: 6, name: 'Korallrot' }, { h: 205, name: 'Lagunenblau' }, { h: 48, name: 'Sonnengelb' }, { h: 140, name: 'Seetanggrün' },
  { h: 285, name: 'Muschellila' }, { h: 24, name: 'Bernstein' }, { h: 178, name: 'Türkis' }, { h: 330, name: 'Hibiskus' }
];
const pc = (i, l = 55, s = 80, a = 1) => hsl(PCOL[i % 8].h, s, l, a);

// Offscreen canvas helper
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ============ Audio: synthesized SFX + ambient music ============ */
const Audio = (() => {
  let musicLP = null, ac = null, master, musicGain, sfxGain, ambGain, started = false, musicTimer = null, mood = 'day';
  let muted = store.get('muted', false); const ch = Object.assign({ m: true, a: true, s: true }, store.get('snd', {}));
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = muted ? 0 : .7; const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 7000; soft.Q.value = .5; master.connect(soft); soft.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 3.5; comp.attack.value = .01; comp.release.value = .25; comp.connect(master);
    sfxGain = ac.createGain(); sfxGain.gain.value = ch.s ? .55 : 0; sfxGain.connect(comp);
    musicGain = ac.createGain(); musicGain.gain.value = ch.m ? .42 : 0; musicGain.connect(comp);
    ambGain = ac.createGain(); ambGain.gain.value = .0; ambGain.connect(comp);
    // city ambience: low traffic rumble + distant hiss, slow swell
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const lfo = ac.createOscillator(); lfo.frequency.value = .07; const lg = ac.createGain(); lg.gain.value = .3;
    const wg = ac.createGain(); wg.gain.value = .7; lfo.connect(lg); lg.connect(wg.gain);
    src.connect(f); f.connect(wg); wg.connect(ambGain); src.start(); lfo.start();
    // music lowpass (radio warmth)
    musicLP = ac.createBiquadFilter(); musicLP.type = 'lowpass'; musicLP.frequency.value = 2600; musicLP.connect(musicGain);
    started = true;
  }
  function env(g, t, a, d, peak = 1, sus = 0) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(.0001, sus || .0001), t + a + d); }
  function tone(freq, dur = .2, type = 'sine', vol = .5, when = 0, slide = 0, dest) {
    if (!ac) return; const t = ac.currentTime + when; const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    env(g, t, .008, dur, vol); o.connect(g); g.connect(dest || sfxGain); o.start(t); o.stop(t + dur + .05);
  }
  function noise(dur = .3, vol = .4, fq = 1200, type = 'bandpass', when = 0, q = 1) {
    if (!ac) return; const t = ac.currentTime + when; const len = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = fq; f.Q.value = q;
    const g = ac.createGain(); env(g, t, .005, dur, vol); s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const sfx = {
    hop() { tone(rnd(520, 600), .09, 'triangle', .25, 0, 1.6); },
    coin() { tone(N(84), .08, 'square', .12); tone(N(91), .22, 'square', .12, .07); },
    bad() { tone(N(60), .18, 'sawtooth', .15, 0, .7); tone(N(55), .3, 'sawtooth', .15, .15, .6); },
    dice() { for (let i = 0; i < 4; i++) noise(.05, .25, 2500 + i * 400, 'bandpass', i * .05, 6); },
    rattle() { let w = 0; for (let i = 0; i < 14; i++) { w += .035 + i * i * .0022; noise(.035, .3 * (1 - i / 18), rnd(1800, 3600), 'bandpass', w, 5); if (i % 3 === 0) tone(rnd(180, 260), .05, 'triangle', .12 * (1 - i / 16), w); } },
    diceStop() { tone(N(76), .1, 'triangle', .35); tone(N(83), .3, 'triangle', .35, .08); },
    whoosh() { noise(.7, .35, 500, 'bandpass', 0, .7); },
    splat() { noise(.2, .4, 400, 'lowpass'); tone(rnd(140, 200), .15, 'sine', .3, 0, .4); },
    boom() { noise(.9, .9, 160, 'lowpass'); tone(70, .6, 'sine', .6, 0, .3); },
    pop() { tone(rnd(700, 900), .07, 'sine', .3, 0, 2.2); },
    click() { tone(1200, .03, 'square', .08); },
    buzz() { tone(110, .35, 'sawtooth', .3); },
    ding() { tone(N(88), .5, 'sine', .35); tone(N(95), .6, 'sine', .2, .02); },
    card() { noise(.12, .3, 3000, 'highpass'); tone(N(79), .1, 'triangle', .2, .05); },
    star() { [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(N(72 + s), .25, 'triangle', .2, i * .06)); },
    fanfare() { [[72, 0], [76, .12], [79, .24], [84, .36], [79, .6], [84, .72]].forEach(([n, w]) => { tone(N(n), .3, 'square', .1, w); tone(N(n - 12), .3, 'triangle', .15, w); }); },
    lose() { [67, 66, 65, 64].forEach((n, i) => tone(N(n), .35, 'triangle', .2, i * .22, .97)); },
    tick() { tone(1800, .02, 'square', .06); },
    count() { tone(N(81), .15, 'square', .14); },
    go() { tone(N(93), .45, 'square', .16); tone(N(81), .45, 'square', .1); },
    thunder() { noise(2.2, .8, 120, 'lowpass', 0, .5); noise(.4, .5, 900, 'bandpass', .05); },
    splash() { noise(.5, .5, 900, 'bandpass', 0, .8); tone(300, .25, 'sine', .2, 0, .3); },
    row() { noise(.15, .25, 700, 'bandpass', 0, 2); },
    whale() { tone(220, 1.4, 'sine', .25, 0, .55); },
    gull() { tone(1500, .18, 'sine', .08, 0, .7); tone(1400, .22, 'sine', .08, .2, .65); },
    crash() { noise(.5, .7, 900, 'bandpass', 0, .6); noise(.25, .5, 3500, 'highpass', .03); tone(90, .3, 'square', .25, 0, .4); },
    fall() { tone(900, .9, 'sine', .2, 0, .15); },
    swing() { noise(.14, .3, 1400, 'bandpass', 0, 1.5); },
    punch() { noise(.08, .6, 500, 'lowpass'); tone(120, .12, 'sine', .55, 0, .4); },
    ko() { tone(N(72), .1, 'square', .15); tone(N(60), .5, 'square', .15, .1, .5); noise(.4, .5, 300, 'lowpass'); },
    boost() { tone(200, .5, 'sawtooth', .14, 0, 4); noise(.5, .2, 2000, 'bandpass', 0, 2); },
    glass() { for (let i = 0; i < 6; i++) tone(rnd(2400, 5200), .25, 'sine', .08, i * .025, .9); noise(.2, .3, 5000, 'highpass'); },
    bump() { tone(rnd(80, 110), .12, 'sine', .4, 0, .5); },
    spray() { noise(.25, .25, 5500, 'highpass', 0, .7); },
    cannon() { noise(.5, .8, 220, 'lowpass'); tone(55, .35, 'sine', .7, 0, .4); },
    flap() { for (let i = 0; i < 3; i++) noise(.06, .2, 900, 'bandpass', i * .07, 2); },
    train() { [0, .22, .5, .72].forEach(w => noise(.08, .3, 600, 'bandpass', w, 3)); tone(N(64), .9, 'triangle', .08, 0); tone(N(68), .9, 'triangle', .08, 0); },
    tram() { tone(N(88), .5, 'triangle', .2); tone(N(88), .5, 'triangle', .2, .18); },
    heli() { for (let i = 0; i < 10; i++) noise(.05, .22, 180, 'lowpass', i * .075); },
    honk() { tone(N(65), .3, 'square', .12); tone(N(69), .3, 'square', .1); },
    radio() { noise(.25, .08, 1600, 'bandpass', 0, .8); tone(N(81), .08, 'sine', .15, .35); tone(N(86), .1, 'sine', .15, .45); },
    power() { [0, 7, 12, 19].forEach((n, i) => tone(N(67 + n), .14, 'square', .1, i * .05)); },
    flash() { noise(.08, .5, 6000, 'highpass'); tone(N(100), .2, 'sine', .15, 0, .5); },
    siren() { for (let i = 0; i < 3; i++) { tone(N(76), .3, 'triangle', .14, i * .6, 1.12); tone(N(78), .3, 'triangle', .14, i * .6 + .3, .9); } },
  };
  // Hit-Radio lo-fi: swung drums, jazzy 7th chords, Rhodes-ish keys, crackle. Moods: day/chill/night/party/tense
  const CH = { chill: [[0, 4, 7, 11, 14], [-3, 0, 4, 7, 10], [2, 5, 9, 12, 16], [-5, -1, 2, 5, 9]], day: [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 0, 4, 7], [7, 11, 14, 17]], night: [[0, 3, 7, 10, 14], [-4, 0, 3, 7], [-7, -3, 0, 3, 7], [-2, 2, 5, 9]], party: [[0, 3, 7, 10], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 10]], tense: [[0, 3, 6, 10], [1, 4, 8], [0, 3, 6, 10], [-1, 3, 6]] };
  let step = 0, root = 57;
  function key(n, dur, vol, when) { const t = ac.currentTime + when; for (const [m, ty, v] of [[1, 'sine', 1], [2, 'triangle', .25], [3.01, 'sine', .08]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = N(n) * m; o.detune.value = rnd(-8, 8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(musicLP); o.start(t); o.stop(t + dur + .05); } }
  function drum(kind, when, vol = 1) {
    const t = ac.currentTime + when;
    if (kind === 'k') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.9 * vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g); g.connect(musicLP); o.start(t); o.stop(t + .35); return; }
    const len = Math.ceil(ac.sampleRate * (kind === 's' ? .2 : .05)), b = ac.createBuffer(1, len, ac.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < len; i++) dd[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = kind === 's' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 's' ? 1700 : 7000; f.Q.value = kind === 's' ? .8 : 1; const g = ac.createGain(); g.gain.setValueAtTime((kind === 's' ? .5 : .16) * vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + (kind === 's' ? .18 : .04)); s.connect(f); f.connect(g); g.connect(musicLP); s.start(t);
  }
  function musicTick() {
    if (!ac || muted) { musicTimer = setTimeout(musicTick, 500); return; }
    const m = mood === 'day' ? 'day' : mood; const bpm = { chill: 78, day: 88, night: 70, party: 112, tense: 128 }[m] || 80;
    const s16 = 60 / bpm / 4, sw = (step % 2) ? s16 * .28 : 0; // swing
    const bar = Math.floor(step / 16), b = step % 16, chord = (CH[m] || CH.chill)[bar % 4];
    if (b === 0) { chord.forEach((n, i) => key(root + n, s16 * 15, .09, i * .018)); key(root + chord[0] - 24, s16 * 8, .32, 0); }
    if (b === 8 && m !== 'night') key(root + chord[0] - 24 + (bar % 2 ? 7 : 0), s16 * 6, .26, 0);
    if (m !== 'night' || bar % 2) {
      if (b === 0 || b === 10 || (m === 'party' && b % 4 === 0) || (m === 'tense' && b % 2 === 0)) drum('k', sw);
      if (b === 4 || b === 12) drum('s', sw, m === 'chill' || m === 'night' ? .6 : 1);
      if (b % 2 === 0 || m === 'tense') drum('h', sw, b % 4 === 2 ? 1 : .6);
    }
    // sparse melody
    if ((b === 6 || b === 14 || (b === 3 && bar % 2)) && Math.random() < .7) { const n = chord[irnd(1, chord.length - 1)] + 12; key(root + n, s16 * 4, .07, sw); }
    step++; musicTimer = setTimeout(musicTick, s16 * 1000);
  }
  return {
    init, sfx: new Proxy(sfx, { get: (o, k) => () => { try { if (ac && !muted) o[k](); } catch (e) { } } }),
    music(m) { mood = m; if (!ac) return; if (!musicTimer) musicTick(); },
    amb(v) { this._amb = v; if (ambGain) ambGain.gain.setTargetAtTime(muted || !ch.a ? 0 : v * .28, ac.currentTime, .5); },
    ch, setCh(k, on) { ch[k] = on; store.set('snd', ch); if (!ac) return; if (k === 's') sfxGain.gain.value = on ? .55 : 0; if (k === 'm') musicGain.gain.value = on ? .42 : 0; if (k === 'a') this.amb(this._amb ?? .5); },
    toggleMute() { muted = !muted; store.set('muted', muted); if (master) master.gain.value = muted ? 0 : .7; return muted; },
    get muted() { return muted; }, get started() { return started; }
  };
})();

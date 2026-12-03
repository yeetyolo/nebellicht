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
  let ac = null, master, musicGain, sfxGain, ambGain, started = false, musicTimer = null, mood = 'day';
  let muted = store.get('muted', false);
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = muted ? 0 : .8; master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.connect(master);
    sfxGain = ac.createGain(); sfxGain.gain.value = .55; sfxGain.connect(comp);
    musicGain = ac.createGain(); musicGain.gain.value = .16; musicGain.connect(comp);
    ambGain = ac.createGain(); ambGain.gain.value = .0; ambGain.connect(comp);
    // ocean ambience: filtered noise with slow LFO
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
    const lfo = ac.createOscillator(); lfo.frequency.value = .12; const lg = ac.createGain(); lg.gain.value = .5;
    const wg = ac.createGain(); wg.gain.value = .6; lfo.connect(lg); lg.connect(wg.gain);
    src.connect(f); f.connect(wg); wg.connect(ambGain); src.start(); lfo.start();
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
    whale() { tone(220, 1.4, 'sine', .25, 0, .55); tone(330, 1.2, 'sine', .12, .3, .6); },
    gull() { tone(1500, .18, 'sine', .08, 0, .7); tone(1400, .22, 'sine', .08, .2, .65); }
  };
  // Generative music: pentatonic arpeggios with bass, mood-dependent
  const scales = { day: [0, 2, 4, 7, 9], night: [0, 3, 5, 7, 10], tense: [0, 1, 5, 7, 8], party: [0, 2, 4, 7, 9, 12] };
  let step = 0, root = 60;
  function musicTick() {
    if (!ac || muted) return;
    const sc = scales[mood] || scales.day; const bpm = mood === 'tense' ? 150 : mood === 'party' ? 132 : mood === 'night' ? 84 : 104;
    const spb = 60 / bpm / 2;
    const chordRoots = mood === 'night' ? [0, -4, -2, -5] : [0, 5, -3, 7];
    const cr = chordRoots[Math.floor(step / 16) % 4];
    if (step % 8 === 0) tone(N(root - 24 + cr), spb * 6, 'triangle', .5, 0, 0, musicGain);
    if (step % 2 === 0 || mood === 'party' || mood === 'tense') {
      const deg = sc[(step * 3 + Math.floor(step / 4)) % sc.length]; const oct = (step % 16 > 11) ? 12 : 0;
      tone(N(root + cr + deg + oct), spb * 1.6, mood === 'night' ? 'sine' : 'triangle', mood === 'night' ? .28 : .22, 0, 0, musicGain);
    }
    if ((mood === 'party' || mood === 'tense') && step % 4 === 2) noise(.05, .12, 6000, 'highpass');
    if ((mood === 'party' || mood === 'tense') && step % 8 === 0) tone(60, .15, 'sine', .5, 0, .5, musicGain);
    step++;
    musicTimer = setTimeout(musicTick, spb * 1000);
  }
  return {
    init, sfx: new Proxy(sfx, { get: (o, k) => () => { try { if (ac && !muted) o[k](); } catch (e) { } } }),
    music(m) { mood = m; if (!ac) return; if (!musicTimer) musicTick(); },
    amb(v) { if (ambGain) ambGain.gain.setTargetAtTime(muted ? 0 : v, ac.currentTime, .5); },
    toggleMute() { muted = !muted; store.set('muted', muted); if (master) master.gain.value = muted ? 0 : .8; return muted; },
    get muted() { return muted; }, get started() { return started; }
  };
})();

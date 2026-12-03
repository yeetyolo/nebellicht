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
    ref(hz, dur = 1.6) { const t = ac.currentTime; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .05); g.gain.setValueAtTime(.3, t + dur - .2); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + .05); },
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
  // Hit-Radio 66,6: ONE theme ("Hit the Town") played in rotating styles, with radio static, jingles and a squeaky synth DJ between them.
  const PROG = [[0, 3, 7], [-4, 0, 3, 7], [3, 7, 10], [-2, 2, 5, 9]]; // Am F C G
  const THEME = [[0, 7, 2], [2, 10, 2], [4, 12, 3], [8, 10, 2], [10, 7, 2], [12, 5, 4], [16, 3, 2], [18, 5, 2], [20, 7, 4], [26, 5, 2], [28, 3, 4],
    [32, 7, 2], [34, 10, 2], [36, 12, 2], [38, 15, 3], [42, 12, 2], [44, 10, 4], [48, 7, 3], [52, 5, 2], [54, 3, 2], [56, 2, 4], [60, -2, 2], [62, 0, 2]];
  const STY = {
    hiphop: { bpm: 88, swing: .3, lead: 'keys', chords: 'rhodes', bass: 'sine', kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], name: 'Boom-Bap' },
    rock: { bpm: 132, swing: 0, lead: 'square', chords: 'power', bass: 'saw', kick: [0, 6, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], name: 'Garagenrock' },
    pop: { bpm: 116, swing: 0, lead: 'pluck', chords: 'stab', bass: 'tri', kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], name: 'Synthpop' },
    lofi: { bpm: 72, swing: .35, lead: 'keys', chords: 'rhodes', bass: 'sine', kick: [0, 10], snare: [8], hat: [0, 4, 8, 12], name: 'Nacht-Lofi', half: true }
  };
  const POOL = { day: ['pop', 'hiphop', 'rock'], chill: ['hiphop', 'pop', 'rock'], night: ['lofi', 'hiphop'], party: ['pop', 'rock', 'hiphop'], tense: ['rock'] };
  const DJ = ['Hit-Radio 66,6. Der einzige Sender, den die Tauben freiwillig hören.', 'Verkehr: Stau auf der Neonmeile. Grund: Leute, die stehen bleiben, um Graffiti zu fotografieren.', 'Wetter: grau. Aber nicht mehr lange, wenn ihr so weitermacht.',
    'Ein Hörer fragt: Ist Sprühen Kunst? Wir sagen: Ist Grau eine Farbe?', 'Gleich: dasselbe Lied. Nur anders. Wie jeder Montag.', 'Grüße an die Ratte vom Ordnungsamt. Wir wissen, dass du zuhörst.', 'Werbung: Hitmarkt. Kasse 3 öffnet gleich. Versprochen.', 'Unser Musikredakteur hat nur ein Lied. Aber er hat viele Hüte.'];
  let step = 0, root = 57, style = 'hiphop', styleBars = 0, pause = 0, djI = 0, shaper = null;
  const dst = () => musicLP;
  function voice(n, dur, vol, when, kind) {
    const t = ac.currentTime + when; const f = N(n);
    const mk = (ty, mul, v, det = 0) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f * mul; o.detune.value = det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + (kind === 'pad' ? .05 : .008)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); return [o, g]; };
    let parts;
    if (kind === 'keys') parts = [mk('sine', 1, 1, rnd(-6, 6)), mk('triangle', 2, .22), mk('sine', 3.01, .06)];
    else if (kind === 'square') parts = [mk('square', 1, .55, -7), mk('square', 1, .55, 7)];
    else if (kind === 'pluck') parts = [mk('sawtooth', 1, .5, -5), mk('triangle', 2, .35)];
    else if (kind === 'saw') parts = [mk('sawtooth', 1, .7)];
    else if (kind === 'tri') parts = [mk('triangle', 1, 1)];
    else parts = [mk('sine', 1, 1)];
    for (const [o, g] of parts) {
      if (kind === 'square' || kind === 'saw') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'saw' ? 700 : 2200; g.connect(lp); lp.connect(kind === 'saw' ? dst() : shaper); }
      else if (kind === 'pluck') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3500, t); lp.frequency.exponentialRampToValueAtTime(500, t + dur); g.connect(lp); lp.connect(dst()); }
      else g.connect(dst());
      o.start(t); o.stop(t + dur + .05);
    }
  }
  function power(n, dur, vol, when) { for (const s of [0, 7, 12]) { const t = ac.currentTime + when; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = N(n + s); o.detune.value = rnd(-10, 10); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(shaper); o.start(t); o.stop(t + dur + .05); } }
  function drum(kind, when, vol = 1) {
    const t = ac.currentTime + when;
    if (kind === 'k') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); g.gain.setValueAtTime(.95 * vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g); g.connect(musicLP); o.start(t); o.stop(t + .35); return; }
    const len = Math.ceil(ac.sampleRate * (kind === 's' ? .2 : .05)), b = ac.createBuffer(1, len, ac.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < len; i++) dd[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = kind === 's' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 's' ? 1700 : 7000; f.Q.value = kind === 's' ? .8 : 1; const g = ac.createGain(); g.gain.setValueAtTime((kind === 's' ? .5 : .14) * vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + (kind === 's' ? .18 : .04)); s.connect(f); f.connect(g); g.connect(musicLP); s.start(t);
  }
  // radio between songs: static sweep, jingle, squeaky DJ
  function staticSweep(when, dur = 1.1) {
    const t = ac.currentTime + when; const len = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .02 ? 3 : 1);
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(4500, t + dur * .6); f.frequency.exponentialRampToValueAtTime(900, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .08); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(musicGain); s.start(t);
    const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(400, t + dur); og.gain.setValueAtTime(.03, t); og.gain.linearRampToValueAtTime(0, t + dur); o.connect(og); og.connect(musicGain); o.start(t); o.stop(t + dur);
  }
  function jingle(when) { [[81, 0, .22], [86, .2, .22], [93, .4, .5]].forEach(([n, w, d]) => { voice(n - 12, d + .3, .16, when + w, 'keys'); voice(n, d, .07, when + w, 'pluck'); }); voice(57 - 12, 1, .3, when, 'sine'); }
  function djVoice(when, syll = 14) {
    let w = when; const base = rnd(520, 700);
    for (let i = 0; i < syll; i++) {
      const t = ac.currentTime + w, d = rnd(.06, .12); const o = ac.createOscillator(); o.type = 'sawtooth';
      const p0 = base * (1 + Math.sin(i * 1.7) * .18) * (i === syll - 1 ? 1.35 : 1); o.frequency.setValueAtTime(p0, t); o.frequency.linearRampToValueAtTime(p0 * rnd(.85, 1.2), t + d);
      const [f1, f2] = pick([[800, 1200], [400, 2000], [300, 2400], [600, 1000], [350, 900]]);
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .012); g.gain.linearRampToValueAtTime(0, t + d);
      for (const ff of [f1 * 1.6, f2 * 1.6]) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = 6; o.connect(bp); bp.connect(g); }
      g.connect(musicGain); o.start(t); o.stop(t + d + .02); w += d + (Math.random() < .2 ? .09 : .015);
    }
    return w - when;
  }
  function changeStyle() {
    const pool = POOL[mood] || POOL.chill; const opts = pool.filter(s => s !== style); style = opts.length ? pick(opts) : pool[0]; styleBars = 0;
    staticSweep(0); jingle(.9); let len = 2.2;
    if (Math.random() < .7) { const txt = DJ[djI++ % DJ.length]; len += djVoice(2.1, Math.min(22, 8 + Math.round(txt.length / 9))) + .2; try { api.onDj && api.onDj(txt, STY[style].name); } catch (e) { } }
    pause = len;
  }
  function musicTick() {
    if (!ac || muted) { musicTimer = setTimeout(musicTick, 500); return; }
    if (!shaper) { shaper = ac.createWaveShaper(); const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 4) * .5; } shaper.curve = c; const g = ac.createGain(); g.gain.value = .55; shaper.connect(g); g.connect(musicLP); }
    if (pause > 0) { const p = pause; pause = 0; step = 0; musicTimer = setTimeout(musicTick, p * 1000); return; }
    const S = STY[style] || STY.hiphop; const bpm = S.bpm * (mood === 'tense' ? 1.1 : 1);
    const s16 = 60 / bpm / 4, sw = (step % 2) ? s16 * S.swing : 0;
    const st = step % 64, bar = Math.floor(st / 16), b = st % 16, chord = PROG[bar];
    // chords
    if (S.chords === 'rhodes' && b === 0) chord.forEach((n, i) => voice(root + n, s16 * 15, .075, i * .02, 'keys'));
    if (S.chords === 'power' && b % 2 === 0) power(root + chord[0] - 12, s16 * 1.8, b % 8 === 0 ? .11 : .08, 0);
    if (S.chords === 'stab' && (b === 2 || b === 6 || b === 10 || b === 14)) chord.forEach(n => voice(root + n + 12, s16 * 1.6, .045, sw, 'pluck'));
    // bass
    if (S.bass === 'sine' && (b === 0 || b === 10)) voice(root + chord[0] - 24, s16 * 6, .3, sw, 'sine');
    if (S.bass === 'saw' && b % 2 === 0) voice(root + chord[0] - 24, s16 * 1.8, .22, 0, 'saw');
    if (S.bass === 'tri' && b % 2 === 0) voice(root + chord[0] - 24 + (b % 4 === 2 ? 12 : 0), s16 * 1.5, .3, 0, 'tri');
    // drums
    if (!S.half || Math.floor(step / 16) % 2) {
      if (S.kick.includes(b)) drum('k', sw); if (S.snare.includes(b)) drum('s', sw, S.lead === 'keys' ? .7 : 1); if (S.hat.includes(b)) drum('h', sw, b % 4 === 2 ? 1 : .6);
      if (style === 'rock' && b === 15 && bar === 3) { drum('s', 0, .8); drum('s', s16 * .5, .9); }
    }
    // the theme (every other pass an octave up / sparser in lofi)
    const pass = Math.floor(step / 64);
    for (const [s, n, l] of THEME) if (s === st && !(S.half && pass % 2 === 0 && Math.random() < .4)) voice(root + 12 + n + (S.lead === 'pluck' && pass % 2 ? 12 : 0), s16 * l * (S.lead === 'square' ? .9 : 1.2), S.lead === 'keys' ? .09 : S.lead === 'square' ? .05 : .06, sw, S.lead);
    step++; if (step % 16 === 0) { styleBars++; if (styleBars >= 8) { changeStyle(); } }
    musicTimer = setTimeout(musicTick, s16 * 1000);
  }
  const api = {
    init, sfx: new Proxy(sfx, { get: (o, k) => (...a) => { try { if (ac && !muted) o[k](...a); } catch (e) { } } }),
    music(m) { const ch = m !== mood; mood = m; if (!ac) return; if (ch && !(POOL[m] || POOL.chill).includes(style) && musicTimer && ac && !muted) changeStyle(); if (!musicTimer) musicTick(); },
    amb(v) { this._amb = v; if (ambGain) ambGain.gain.setTargetAtTime(muted || !ch.a ? 0 : v * .28, ac.currentTime, .5); },
    ch, setCh(k, on) { ch[k] = on; store.set('snd', ch); if (!ac) return; if (k === 's') sfxGain.gain.value = on ? .55 : 0; if (k === 'm') musicGain.gain.value = on ? .42 : 0; if (k === 'a') this.amb(this._amb ?? .5); },
    toggleMute() { muted = !muted; store.set('muted', muted); if (master) master.gain.value = muted ? 0 : .7; return muted; },
    get muted() { return muted; }, get started() { return started; }, get style() { return style; }, set style(v) { style = v; }, nextStyle() { changeStyle(); }, onDj: null
  };
  return api;
})();

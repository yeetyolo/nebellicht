/* ============ MODELS: humanized street animals, vehicles, props (procedural clay meshes) ============ */
function hslRGB(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l); const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0), f(8), f(4)]; }
const pRGB = (i, l = 60, s = 85) => hslRGB(PCOL[i % 8].h, s, l);

const AV = {
  SPECIES: [
    { id: 'rat', name: 'Ratte', head: 11, top: 62, earH: 70 }, { id: 'pigeon', name: 'Taube', head: 10, top: 61, wings: true },
    { id: 'cat', name: 'Katze', head: 11.5, top: 63, earH: 72 }, { id: 'raccoon', name: 'Waschbär', head: 12, top: 63, earH: 72 },
    { id: 'pug', name: 'Mops', head: 12.5, top: 64 }, { id: 'fox', name: 'Fuchs', head: 11.5, top: 63, earH: 75 },
    { id: 'milli', name: 'Tausendfüßler', head: 10.5, top: 62, extraArms: true }, { id: 'frog', name: 'Kröte', head: 13, top: 61 }
  ],
  OPTS: {
    sp: ['Ratte', 'Taube', 'Katze', 'Waschbär', 'Mops', 'Fuchs', 'Tausendfüßler', 'Kröte'],
    fur: ['Schnee', 'Asche', 'Beton', 'Ruß', 'Nacht'],
    top: ['Hoodie', 'Bomberjacke', 'Trainingsanzug', 'Trenchcoat', 'Unterhemd'],
    shade: ['Weiß', 'Hellgrau', 'Grau', 'Anthrazit', 'Schwarz'],
    hat: ['Nichts', 'Cap', 'Cap verkehrt', 'Beanie', 'Fischerhut', 'Kopfhörer', 'Kapuze auf', 'Pappkrone'],
    acc: ['Nichts', 'Goldkette', 'Sonnenbrille', 'Rucksack', 'Kaffee to go', 'Skateboard', 'Ghettoblaster']
  },
  FUR: [.95, .8, .62, .4, .22], SHADE: [.94, .78, .58, .34, .16],
  PRESETS: [
    { name: 'Ratzo', sp: 0, fur: 2, top: 0, shade: 3, hat: 2, acc: 1 }, { name: 'Gurrnhard', sp: 1, fur: 1, top: 1, shade: 4, hat: 5, acc: 0 },
    { name: 'Mieze Miez', sp: 2, fur: 4, top: 3, shade: 1, hat: 0, acc: 2 }, { name: 'Bandit', sp: 3, fur: 1, top: 2, shade: 4, hat: 3, acc: 3 },
    { name: 'Möpse', sp: 4, fur: 0, top: 4, shade: 0, hat: 7, acc: 6 }, { name: 'Vossi', sp: 5, fur: 0, top: 1, shade: 2, hat: 4, acc: 4 },
    { name: 'Tausi', sp: 6, fur: 3, top: 0, shade: 1, hat: 1, acc: 5 }, { name: 'Kröti', sp: 7, fur: 1, top: 2, shade: 3, hat: 0, acc: 1 }
  ],
  M: {},
  sanitize(a) { const o = { name: String(a && a.name || 'Gast').replace(/[<>]/g, '').slice(0, 14) || 'Gast' }; for (const k of Object.keys(this.OPTS)) { const n = this.OPTS[k].length; o[k] = clamp(Math.floor(+(a && a[k]) || 0), 0, n - 1); } return o; },
  random() { const o = { name: pick(['Kalle', 'Jacky', 'Bobo', 'Lulu', 'Ziggy', 'Moe', 'Fritzi', 'Krümel', 'Tex', 'Pupsi']) }; for (const k of Object.keys(this.OPTS)) o[k] = irnd(0, this.OPTS[k].length - 1); return o; },
  speciesName(a) { return this.OPTS.sp[a.sp] || 'Tier'; },
  /* ---- build all meshes once (needs R3) ---- */
  build() {
    const M = this.M, mk = f => { const g = new GB(); f(g); return R3.mesh(g); };
    const W = .95, DK = .1;
    // legs (pivot at hip, extend down 15)
    M.leg = mk(g => { g.gray(1); g.cyl(0, -14, 0, 3.6, 14, 8, { r2: 4.2, cap: true }); });
    M.shoe = mk(g => { g.gray(W); g.cbox(0, -17, 1.6, 7, 4.2, 10, 1.4); g.gray(.2); g.box(0, -17.2, 1.6, 7.2, .8, 10.2, { faces: 'nsew' }); });
    M.shoeAcc = mk(g => { g.gray(1); g.box(0, -15.2, 6.7, 4, 1, .4, { faces: 's' }); g.box(3.65, -15.8, 1.6, .3, .8, 7, { faces: 'e' }); g.box(-3.65, -15.8, 1.6, .3, .8, 7, { faces: 'w' }); });
    // torsos (pivot at hip y=0), each with an accent mesh drawn in player color
    M.top = []; M.topAcc = [];
    M.top[0] = mk(g => { g.gray(1); g.cbox(0, -1, 0, 21, 25, 15, 4.5); g.box(0, 3, 7.6, 13, 6, 1.4); g.sphere(0, 26, -6, 9, 6, 6, 10, 6); g.gray(.85); g.cyl(-3, 15, 7.8, .5, 8, 4); g.cyl(3, 15, 7.8, .5, 8, 4); });
    M.topAcc[0] = mk(g => { g.gray(1); g.box(0, -1.2, 0, 21.4, 2.6, 15.4, { faces: 'nsew' }); });
    M.top[1] = mk(g => { g.gray(1); g.cbox(0, 0, 0, 22, 24, 16, 5); g.gray(.25); g.cyl(0, 22.5, 0, 8.5, 3.5, 12); g.cyl(0, -.5, 0, 11.2, 3, 12, { r2: 11.2 }); });
    M.topAcc[1] = mk(g => { g.gray(1); g.box(0, 2, 8.1, 1.2, 20, .6, { faces: 's' }); g.box(-11.2, 10, 0, .4, 2, 8, { faces: 'w' }); });
    M.top[2] = mk(g => { g.gray(1); g.cbox(0, -1, 0, 20, 25, 14, 4); g.gray(.95); g.cyl(0, 22, 0, 7.5, 3, 10); });
    M.topAcc[2] = mk(g => { g.gray(1); g.box(-10.2, 2, 0, .5, 20, 2.4, { faces: 'w' }); g.box(10.2, 2, 0, .5, 20, 2.4, { faces: 'e' }); g.box(0, 1, 7.2, 1.2, 22, .4, { faces: 's' }); });
    M.top[3] = mk(g => { g.gray(1); g.cbox(0, -8, 0, 23, 33, 16, 4); g.gray(.9); g.box(-4.5, 17, 8, 6, 8, 1.6); g.box(4.5, 17, 8, 6, 8, 1.6); g.gray(.3); g.box(0, 3, 0, 23.6, 2.6, 16.6, { faces: 'nsew' }); });
    M.topAcc[3] = mk(g => { g.gray(1); g.box(0, 2.6, 8.35, 3.4, 3.4, .5, { faces: 's' }); });
    M.top[4] = mk(g => { g.gray(1); g.cbox(0, -1, 0, 18, 23, 13, 3.5); });
    M.topAcc[4] = mk(g => { g.gray(1); g.box(0, 12, 6.6, 7, 4, .4, { faces: 's' }); });
    M.pants = mk(g => { g.gray(1); g.cbox(0, -4, 0, 18, 6, 13, 2); });
    // arms (pivot at shoulder, extend down)
    M.sleeve = mk(g => { g.gray(1); g.cyl(0, -13, 0, 3.6, 14, 8, { r2: 3.9, bottom: true }); });
    M.hand = mk(g => { g.gray(1); g.sphere(0, -15, 0, 3.6, 3.4, 3.6, 8, 6); });
    M.wing = mk(g => { g.gray(1); g.sphere(0, -9, -1, 3, 11, 7, 8, 6); g.gray(.75); g.sphere(0, -17, -2, 2.4, 5, 5, 6, 4); });
    // tails (pivot at lower back)
    M.tail = {};
    M.tail.rat = mk(g => { g.gray(.9); let x = 0, y = 0, z = 0, a = 0; for (let i = 0; i < 9; i++) { const r = 1.8 - i * .14; g.sphere(x, y, z, r, r, r, 6, 4); a += .22; z -= 2.6 * Math.cos(a); y += 1.8 * Math.sin(a) - .6; x += Math.sin(i) * .6; } });
    M.tail.cat = mk(g => { g.gray(1); let y = 0, z = 0, a = 0; for (let i = 0; i < 10; i++) { g.sphere(0, y, z, 2.4, 2.4, 2.4, 6, 4); a += .17; z -= 2.2 * Math.cos(a); y += 2.4 * Math.sin(a); } });
    M.tail.raccoon = mk(g => { let y = 0, z = 0; for (let i = 0; i < 6; i++) { g.gray(i % 2 ? .3 : 1); g.sphere(0, y, z, 4.4 - i * .2, 4.4 - i * .2, 3.6, 8, 6); z -= 3.2; y += 1.6; } });
    M.tail.fox = mk(g => { g.gray(1); g.sphere(0, 4, -8, 5.5, 5, 10, 10, 8); g.gray(.97, .15); g.sphere(0, 6.5, -17, 3.4, 3.4, 4, 8, 6); });
    M.tail.pug = mk(g => { g.gray(1); for (let i = 0; i < 9; i++) { const a = i / 8 * TAU * .9; g.sphere(Math.cos(a) * 3, 3 + Math.sin(a) * 3, -2, 1.8, 1.8, 1.8, 6, 4); } });
    M.tail.pigeon = mk(g => { g.gray(.7); g.cbox(0, -2, -6, 9, 1.6, 9, .6); });
    // heads (pivot = head center), fur-tinted; eyes black w/ glint
    const eye = (g, x, y, z, r = 1.9) => { g.gray(.05); g.sphere(x, y, z, r, r, r * .8, 8, 6); g.gray(1, 1); g.sphere(x + r * .35, y + r * .4, z + r * .55, r * .3, r * .3, r * .3, 4, 3); };
    const tri = (g, x, y, z, w, h, d, ry = 0, tilt = 0) => { const m = M4.trs(new Float32Array(16), x, y, z, ry, tilt, 0); g.mat(m); g.cyl(0, 0, 0, w, h, 4, { r2: 0, smooth: false }); g.mat(null); };
    M.head = {};
    M.head.rat = mk(g => { g.gray(1); g.sphere(0, 0, 0, 9.5, 9, 10, 12, 10); g.mat(M4.trs(new Float32Array(16), 0, -1.5, 7, 0, Math.PI / 2, 0)); g.cyl(0, 0, 0, 6, 9, 10, { r2: 1.6 }); g.mat(null); g.gray(.15); g.sphere(0, -1.5, 16.2, 1.8, 1.6, 1.6, 6, 4);
      for (const s of [-1, 1]) { g.gray(1); g.sphere(s * 8, 8, -1, 6, 6, 1.8, 10, 6); g.gray(.75); g.sphere(s * 8, 8, -.4, 4, 4, 1.4, 8, 6); eye(g, s * 4.5, 2.5, 7.6); g.gray(.9); g.box(s * 7, -2, 11, 7, .3, .3); } });
    M.head.pigeon = mk(g => { g.gray(1); g.sphere(0, 0, 0, 8.5, 9, 9, 12, 10); g.gray(.85); tri(g, 0, -1, 9, 2.2, 7, 0, 0, Math.PI / 2); g.gray(.95); g.sphere(0, .5, 8.4, 2.2, 1.6, 1.6, 6, 4); for (const s of [-1, 1]) { g.gray(.95); g.sphere(s * 5.6, 2.6, 5.4, 2.8, 2.8, 2.2, 8, 6); eye(g, s * 6, 2.8, 6.4, 1.5); } g.gray(.7, .3); g.cyl(0, -10, -1, 7.4, 3.5, 12, { r2: 8 }); });
    M.head.cat = mk(g => { g.gray(1); g.sphere(0, 0, 0, 11, 9.5, 9.5, 12, 10); g.gray(.95); g.sphere(0, -3, 7.4, 5, 3.4, 3, 8, 6); g.gray(.15); tri(g, 0, -.6, 9.6, 1.4, 1.4, 0, 0, Math.PI); for (const s of [-1, 1]) { g.gray(1); tri(g, s * 6, 7, -1, 4.4, 8, 0, s * .3); eye(g, s * 4.3, 1.8, 7.8); g.gray(.85); g.box(s * 9, -3, 9, 8, .3, .3); g.box(s * 9, -4.5, 9, 7, .3, .3); } });
    M.head.raccoon = mk(g => { g.gray(1); g.sphere(0, 0, 0, 11.5, 10, 10, 12, 10); g.gray(.2); g.sphere(0, 2, 5.2, 10, 3.6, 5.5, 12, 6); g.gray(.95); g.mat(M4.trs(new Float32Array(16), 0, -2.8, 7, 0, Math.PI / 2, 0)); g.cyl(0, 0, 0, 4.5, 6, 8, { r2: 1.6 }); g.mat(null); g.gray(.1); g.sphere(0, -2.8, 13.4, 1.6, 1.4, 1.4, 6, 4);
      for (const s of [-1, 1]) { g.gray(1); g.sphere(s * 8, 8, -1, 4.4, 5, 2.2, 8, 6); g.gray(.2); g.sphere(s * 8, 8, -.2, 2.6, 3, 1.6, 6, 4); g.gray(.05); g.sphere(s * 4.2, 2.4, 9.8, 2, 2, 1.4, 8, 6); g.gray(1, 1); g.sphere(s * 4.2 + .7, 3.2, 11, .6, .6, .6, 4, 3); } });
    M.head.pug = mk(g => { g.gray(1); g.sphere(0, 0, 0, 12, 10.5, 10, 12, 10); g.gray(.25); g.sphere(0, -2.4, 7.2, 7, 5.5, 4, 10, 8); g.gray(.08); g.sphere(0, -.4, 10.8, 2.8, 1.8, 1.4, 6, 4); g.gray(.5); g.box(0, 5.2, 9.2, 8, .5, .8); g.box(0, 6.6, 8.6, 6, .5, .8);
      for (const s of [-1, 1]) { g.gray(.25); g.mat(M4.trs(new Float32Array(16), s * 9.5, 5, 0, 0, 0, s * .9)); g.sphere(0, 0, 0, 5, 2, 4.6, 8, 6); g.mat(null); g.gray(.05); g.sphere(s * 5, 2.6, 8.6, 2.6, 2.6, 2.2, 8, 6); g.gray(1, 1); g.sphere(s * 5 + .8, 3.6, 10.4, .7, .7, .7, 4, 3); } });
    M.head.fox = mk(g => { g.gray(1); g.sphere(0, 0, 0, 10.5, 9, 9.5, 12, 10); g.gray(.97, .1); g.sphere(0, -3.6, 4, 8.4, 4.6, 7, 10, 6); g.gray(1); g.mat(M4.trs(new Float32Array(16), 0, -2.6, 6.5, 0, Math.PI / 2, 0)); g.cyl(0, 0, 0, 5.2, 9, 8, { r2: 1.2 }); g.mat(null); g.gray(.08); g.sphere(0, -2.6, 15.7, 1.6, 1.4, 1.4, 6, 4);
      for (const s of [-1, 1]) { g.gray(1); tri(g, s * 6, 7, -1, 5, 11, 0, s * .25); g.gray(.15); tri(g, s * 6, 7.5, .8, 2.6, 7, 0, s * .25); eye(g, s * 4.3, 2.4, 7.4, 1.7); } });
    M.head.milli = mk(g => { g.gray(1); g.sphere(0, 0, 0, 9.5, 9, 10, 12, 10); g.gray(.3); g.sphere(0, 4, -1, 9.8, 4, 9, 10, 6, { hemi: true });
      for (const s of [-1, 1]) { eye(g, s * 4, 1.6, 8, 2.3); g.gray(.85); g.mat(M4.trs(new Float32Array(16), s * 3, 7, 3, 0, -.5, s * -.5)); g.cyl(0, 0, 0, .55, 12, 4); g.sphere(0, 12, 0, 1.4, 1.4, 1.4, 6, 4); g.mat(null); g.gray(.35); g.mat(M4.trs(new Float32Array(16), s * 2.6, -5, 8, s * .6, 1.2, 0)); g.cyl(0, 0, 0, .9, 4, 4, { r2: .2 }); g.mat(null); } });
    M.head.frog = mk(g => { g.gray(1); g.sphere(0, 0, 0, 12.5, 8.4, 10.5, 12, 10); g.gray(.15); g.box(0, -2.4, 9.6, 14, .6, .8, { faces: 'stn' });
      for (const s of [-1, 1]) { g.gray(1); g.sphere(s * 6.4, 6.4, 3.8, 4.4, 4.4, 4.4, 10, 8); g.gray(.05); g.sphere(s * 6.4, 6.8, 7.4, 2.4, 2.4, 1.4, 8, 6); g.gray(1, 1); g.sphere(s * 6.4 + .8, 7.6, 8.6, .7, .7, .7, 4, 3); } });
    // hats (pivot head center, scaled by head size / 11)
    M.hat = [null];
    M.hat[1] = mk(g => { g.gray(1); g.sphere(0, 4, -.5, 10.6, 8, 10.6, 12, 6, { hemi: true }); g.box(0, 4, 10, 15, 1, 9); });
    M.hat[2] = mk(g => { g.gray(1); g.sphere(0, 4, .5, 10.6, 8, 10.6, 12, 6, { hemi: true }); g.box(0, 4, -10, 15, 1, 8); });
    M.hat[3] = mk(g => { g.gray(1); g.sphere(0, 4.5, 0, 10.8, 10, 10.8, 12, 6, { hemi: true }); g.cyl(0, 2.5, 0, 11.2, 4, 14); g.sphere(0, 15, 0, 3, 3, 3, 8, 6); });
    M.hat[4] = mk(g => { g.gray(1); g.cyl(0, 5, 0, 11, 7, 14, { r2: 9.5 }); g.cyl(0, 4.4, 0, 16, 1.2, 16, { r2: 12 }); });
    M.hat[5] = mk(g => { g.gray(.15); for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; g.box(Math.cos(a) * 12.5, Math.sin(a) * 12.5, 0, 2.8, 2.8, 3.6); } g.gray(.9); for (const s of [-1, 1]) g.mat(M4.trs(new Float32Array(16), s * 12.4, -1, 0, 0, 0, Math.PI / 2)).cyl(0, -2, 0, 4.6, 4, 12).mat(null); });
    M.hat[6] = mk(g => { g.gray(1); g.sphere(0, 1, -1.5, 13.6, 12.6, 13.6, 14, 10); });
    M.hat[7] = mk(g => { g.gray(.95, .25); const n = 7; for (let i = 0; i < n; i++) { const a = i / n * TAU; g.box(Math.cos(a) * 8.5, 7, Math.sin(a) * 8.5, 4.4, 5, 1.6); g.mat(M4.trs(new Float32Array(16), Math.cos(a) * 8.5, 11.5, Math.sin(a) * 8.5, -a + Math.PI / 2)); g.cyl(0, 0, 0, 2.2, 4.5, 4, { r2: 0, smooth: false }); g.mat(null); } });
    M.hatAcc = [null, null, null, null, null, mk(g => { g.gray(1); for (const s of [-1, 1]) g.mat(M4.trs(new Float32Array(16), s * 14.6, -1, 0, 0, 0, Math.PI / 2)).cyl(0, 0, 0, 3.4, .6, 10).mat(null); }), null, null];
    // accessories
    M.acc = [null];
    M.acc[1] = mk(g => { g.gray(.95, .35); for (let i = 0; i < 16; i++) { const a = Math.PI * .15 + i / 15 * Math.PI * .7; g.sphere(Math.cos(a) * 9, 22 - Math.sin(a) * 9, 7.6, 1.2, 1.2, 1.2, 4, 3); } g.cbox(0, 11, 8, 4, 5, 1.4, .5); });
    M.acc[2] = mk(g => { g.gray(.04); g.box(0, 1.2, 0, 16, 3.6, 2, { faces: 'tsnew' }); g.gray(.04); g.box(0, 3, 0, 18, .8, 2.2); });
    M.acc[3] = mk(g => { g.gray(.5); g.cbox(0, 3, -10.5, 15, 17, 7, 3); g.gray(.3); g.cbox(0, 4, -14.4, 10, 7, 2, 1); });
    M.acc[4] = mk(g => { g.gray(.95); g.cyl(0, -2, 0, 2.6, 7, 10, { r2: 3.2 }); g.gray(.2); g.cyl(0, 5, 0, 3.4, 1.4, 10, { r2: 2.8 }); g.gray(.55); g.cyl(0, 0, 0, 3, 2.5, 10); });
    M.acc[5] = mk(g => { g.gray(.25); g.cbox(0, 0, 0, 8, 1.4, 30, .6); g.gray(.9); for (const z of [-10, 10]) for (const x of [-3.5, 3.5]) g.mat(M4.trs(new Float32Array(16), x, -1.2, z, 0, 0, Math.PI / 2)).cyl(0, -1.2, 0, 1.6, 2.4, 8).mat(null); });
    M.acc[6] = mk(g => { g.gray(.3); g.cbox(0, -6, 0, 22, 12, 7, 1.4); g.gray(.08); for (const x of [-6, 6]) g.mat(M4.trs(new Float32Array(16), x, 0, 3.6, 0, Math.PI / 2, 0)).cyl(0, 0, 0, 4, .4, 12).mat(null); g.gray(.6); g.box(0, 6, 0, 16, 1.2, 1.2); });
    M.accGlow = mk(g => { g.gray(1); for (const x of [-6, 6]) g.mat(M4.trs(new Float32Array(16), x, 0, 3.9, 0, Math.PI / 2, 0)).cyl(0, 0, 0, 1.8, .3, 8).mat(null); });
    // extra arm pair for millipede
  },
  rgb(i) { return pRGB(i); },
  // st: {t, ry, mood, ph, col (player index), anchor:[x,z], s}
  draw(a, x, y, z, s = 1, st = {}) {
    const M = this.M; if (!M.leg) return; const sp = this.SPECIES[a.sp] || this.SPECIES[0]; const t = st.t || 0, mood = st.mood || 'idle';
    const fur = this.FUR[a.fur] ?? .8, cl = this.SHADE[a.shade] ?? .5; const pcI = st.col ?? -1; const acc = pcI >= 0 ? pRGB(pcI, 62, 90) : [1, .85, .5];
    const anc = st.anchor || [x, z]; const O = (tint, extra) => Object.assign({ tint: [tint, tint, tint, st.alpha ?? 1], anchor: anc, bend: st.bend, noCast: st.noCast, emis: st.lum ? [tint * st.lum, tint * st.lum, tint * st.lum] : undefined }, extra || {});
    const OA = { tint: [acc[0], acc[1], acc[2], st.alpha ?? 1], emis: [acc[0] * .6, acc[1] * .6, acc[2] * .6], anchor: anc, bend: st.bend };
    const seed = st.seed || 0; let bob = 0, legA = 0, armA = 0, armOut = .12, armF = 0, headTilt = 0, lean = 0, jump = 0, armL = null, armR = null, armUp = 0;
    const ph = st.ph ?? t * 9;
    if (mood === 'walk' || mood === 'run') { const k = mood === 'run' ? 1 : .6; legA = Math.sin(ph) * .7 * k; armA = -Math.sin(ph) * .6 * k; bob = Math.abs(Math.cos(ph)) * 2 * k; lean = mood === 'run' ? .18 : .05; }
    else if (mood === 'cheer') { armUp = 1; bob = Math.abs(Math.sin(t * 8 + seed)) * 6; armOut = .5 + Math.sin(t * 12) * .15; headTilt = -.15; }
    else if (mood === 'sad') { headTilt = .35; armOut = .05; lean = .12; }
    else if (mood === 'dance') { bob = Math.abs(Math.sin(t * 7 + seed)) * 4; armA = Math.sin(t * 7 + seed) * .9; legA = Math.sin(t * 7 + seed) * .3; headTilt = Math.sin(t * 3.5 + seed) * .2; }
    else if (mood === 'jump') { jump = Math.max(0, Math.sin(t * 6 + seed)) * 14; armUp = .6; }
    else if (mood === 'punch') { armR = -1.5; armL = .4; lean = .15; }
    else if (mood === 'sit') { legA = 0; }
    else if (mood === 'phone') { armR = -1.35; headTilt = .25; }
    else { bob = Math.sin(t * 2 + seed) * .8; armA = Math.sin(t * 1.7 + seed) * .06; headTilt = Math.sin(t * .9 + seed) * .06; }
    MS.reset(); MS.push(x, y + bob + jump, z, st.ry || 0, 0, 0, s);
    const hipY = 17;
    // legs
    for (const sd of [-1, 1]) {
      const la = mood === 'sit' ? -1.4 : legA * sd; MS.push(sd * 5, hipY, 0, 0, la);
      R3.draw(M.leg, MS.top(), O(Math.max(.12, cl * .45 + .05))); R3.draw(M.shoe, MS.top(), O(.95)); if (!st.lod) R3.draw(M.shoeAcc, MS.top(), OA); MS.pop();
    }
    MS.push(0, hipY, 0, 0, lean);
    R3.draw(M.pants, MS.top(), O(Math.max(.12, cl * .45 + .05)));
    const ti = a.top; R3.draw(M.top[ti], MS.top(), O(cl)); R3.draw(M.topAcc[ti], MS.top(), OA);
    if (a.acc === 1) R3.draw(M.acc[1], MS.top(), O(1, { emis: [.25, .22, .12] }));
    if (a.acc === 3) R3.draw(M.acc[3], MS.top(), O(.6));
    if (a.acc === 5 && mood !== 'punch') { MS.push(0, 12, -11, 0, .2); R3.draw(M.acc[5], MS.top(), O(.8)); MS.pop(); }
    const tail = M.tail[sp.id]; if (tail && !st.lod) { MS.push(0, 2, -7, Math.sin(t * 3 + seed) * .25, 0); R3.draw(tail, MS.top(), O(fur)); MS.pop(); }
    // arms
    const sleeveT = ti === 4 ? fur : cl;
    const arm = (sd, rot, extraY = 0, scale = 1) => {
      const sideOut = armUp ? (2.6 * armUp) : armOut; let rx = rot;
      MS.push(sd * 11.5, 21 + extraY, 0, 0, rx, sd * sideOut, scale);
      if (sp.wings) { R3.draw(M.wing, MS.top(), O(fur)); }
      else { R3.draw(M.sleeve, MS.top(), O(sleeveT)); if (!st.lod) R3.draw(M.hand, MS.top(), O(fur)); }
      return true;
    };
    const rArm = armR != null ? armR : armA; const lArm = armL != null ? armL : -armA;
    arm(1, rArm); if (a.acc === 4 && mood !== 'cheer') { MS.push(0, -17, 2.5, 0, -rArm); R3.draw(M.acc[4], MS.top(), O(1)); MS.pop(); } if (st.holding) st.holding(MS.at(0, -17, 2)); MS.pop();
    arm(-1, lArm); if (a.acc === 6) { MS.push(0, -19, 2, 0, -lArm); R3.draw(M.acc[6], MS.top(), O(.4)); R3.draw(M.accGlow, MS.top(), OA); MS.pop(); } MS.pop();
    if (sp.extraArms) { arm(1, -rArm * .7, -7, .85); MS.pop(); arm(-1, -lArm * .7, -7, .85); MS.pop(); }
    // head
    const hs = sp.head / 11; MS.push(0, 25 + sp.head * .95, 0, (mood === 'idle' ? Math.sin(t * .7 + seed) * .25 : 0), headTilt, 0, 1);
    R3.draw(M.head[sp.id], MS.top(), O(fur));
    if (a.hat) { MS.push(0, 0, 0, 0, 0, 0, hs * (a.hat === 6 ? 1 : 1)); const ht = a.hat === 5 ? .85 : a.hat === 7 ? 1 : cl; R3.draw(M.hat[a.hat], MS.top(), a.hat === 7 ? O(1, { emis: [.3, .25, .1] }) : O(a.hat === 6 ? cl : ht)); if (M.hatAcc[a.hat]) R3.draw(M.hatAcc[a.hat], MS.top(), OA); MS.pop(); }
    if (a.acc === 2) { MS.push(0, 2.5, sp.head * .78); R3.draw(M.acc[2], MS.top(), O(1)); MS.pop(); }
    MS.pop(); MS.pop();
  }
};

/* ---------- props & vehicles ---------- */
const PROPS = {
  M: {},
  G: {},
  build() {
    const M = this.M, mk = f => { const g = new GB(); f(g); const m = R3.mesh(g); m.g = g; return m; };
    M.lamp = mk(g => { g.gray(.35); g.cyl(0, 0, 0, 3, 3, 8); g.cyl(0, 0, 0, 1.6, 92, 8); g.box(5, 90, 0, 12, 2, 2.4); g.gray(.25); g.cbox(11, 84, 0, 10, 6, 8, 1.5); });
    M.lampBulb = mk(g => { g.gray(1, 1); g.box(11, 83.4, 0, 7, .8, 5, { faces: 'b' }); g.sphere(11, 84, 0, 3, 1.5, 2.5, 8, 4); });
    M.cone = mk(g => { g.color(1, .92, .72, .55); g.cyl(0, 0, 0, 46, 82, 16, { r2: 4, cap: false, smooth: true }); });
    M.traffic = mk(g => { g.gray(.3); g.cyl(0, 0, 0, 1.5, 50, 8); g.gray(.18); g.cbox(0, 48, 0, 8, 22, 6, 1.4); });
    M.tlamp = mk(g => { g.gray(1, 1); g.sphere(0, 0, 3.2, 2.4, 2.4, 1, 8, 4); });
    M.bin = mk(g => { g.gray(.6); g.cyl(0, 0, 0, 6, 18, 10, { r2: 6.6 }); g.gray(.3); g.cyl(0, 18, 0, 7, 2, 10); });
    M.dumpster = mk(g => { g.gray(.45); g.cbox(0, 4, 0, 40, 22, 22, 2); g.gray(.3); g.box(0, 26, -2, 41, 2, 24); for (const x of [-15, 15]) for (const z of [-8, 8]) g.cyl(x, 0, z, 2.5, 4, 6); });
    M.bench = mk(g => { g.gray(.55); g.box(0, 10, 0, 40, 2, 10); g.box(0, 14, -5, 40, 10, 1.6); g.gray(.3); for (const x of [-16, 16]) g.box(x, 0, 0, 2, 10, 8); });
    M.hydrant = mk(g => { g.gray(.7); g.cyl(0, 0, 0, 4, 14, 10); g.sphere(0, 14, 0, 4, 3, 4, 8, 4); g.cyl(-5, 8, 0, 1.6, 3, 6); });
    M.tree = mk(g => { g.gray(.35); g.cyl(0, 0, 0, 3, 34, 6, { r2: 2 }); g.gray(.92); g.sphere(0, 48, 0, 22, 20, 22, 7, 5); g.sphere(9, 40, 6, 13, 12, 13, 6, 4); g.sphere(-8, 42, -6, 14, 12, 14, 6, 4); });
    M.bollard = mk(g => { g.gray(.6); g.cyl(0, 0, 0, 2.4, 12, 8); g.gray(1, .6); g.cyl(0, 9, 0, 2.6, 1.4, 8); });
    M.cart = mk(g => { g.gray(.75); g.box(0, 10, 0, 16, 1, 24); for (const z of [-12, 12]) g.box(0, 10, z, 16, 12, .8, { faces: 'ns' }); for (const x of [-8, 8]) g.box(x, 10, 0, .8, 12, 24, { faces: 'ew' }); g.box(0, 22, -14, 16, 1.4, 1.4); for (const x of [-7, 7]) for (const z of [-10, 10]) g.cyl(x, 0, z, 2, 2, 6); });
    M.mattress = mk(g => { g.gray(.85); g.cbox(0, 0, 0, 34, 6, 50, 2.5); g.gray(.6); g.box(5, 6.1, 8, 10, .2, 9, { faces: 't' }); });
    M.trashbag = mk(g => { g.gray(.12); g.sphere(0, 7, 0, 8, 7, 7, 8, 6); g.sphere(0, 15, 0, 2, 3, 2, 6, 4); });
    M.cone2 = mk(g => { g.gray(.95); g.box(0, 0, 0, 10, 1.4, 10); g.cyl(0, 1.4, 0, 4, 14, 8, { r2: .8 }); g.gray(.2); g.cyl(0, 6, 0, 3.1, 3, 8, { r2: 2.5 }); });
    M.goal = mk(g => { g.gray(.95); g.box(0, 0, -30, 2, 26, 2); g.box(0, 0, 30, 2, 26, 2); g.box(0, 26, 0, 2, 2, 62); g.gray(.7); for (let i = -28; i <= 28; i += 8) g.box(-8, 0, i, .4, 26, .4); });
    M.hoop = mk(g => { g.gray(.4); g.cyl(0, 0, 0, 2, 70, 6); g.gray(.95); g.box(0, 66, 6, 30, 20, 1.6); g.gray(.95, .6); g.cyl(0, 62, 14, 6, 1, 10, { cap: false }); });
    M.ball = mk(g => { g.gray(1); g.sphere(0, 0, 0, 3.5, 3.5, 3.5, 8, 6); g.gray(.1); g.box(0, 0, 0, 7.2, .5, .5); });
    M.fence = mk(g => { g.gray(.5); for (let i = 0; i <= 10; i++) g.box(-50 + i * 10, 0, 0, 1, 24, 1); g.box(0, 22, 0, 100, 1.2, 1); g.box(0, 6, 0, 100, .8, .8); });
    M.crane = mk(g => { g.gray(.85); for (const x of [-14, 14]) for (const z of [-14, 14]) g.box(x, 0, z, 3, 60, 3); g.box(0, 60, 0, 34, 4, 34); g.box(0, 64, 0, 10, 140, 10); g.box(-30, 204, 0, 180, 8, 8); g.gray(.3); g.cbox(-6, 196, 0, 18, 14, 14, 2); });
    M.container = mk(g => { g.gray(1); const uv = ATLAS.uv('container'); g.box(0, 0, 0, 60, 26, 26, { faces: 'tb', }); g.box(0, 0, 0, 60, 26, 26, { faces: 'nsew', uvS: uv, uvN: uv }); });
    M.rail = mk(g => { g.gray(.45); g.box(0, 0, -6, 200, 1.6, 1.6); g.box(0, 0, 6, 200, 1.6, 1.6); g.gray(.3); for (let i = -95; i <= 95; i += 10) g.box(i, -.6, 0, 3, 1, 18); });
    M.wagon = mk(g => { g.gray(.6); g.cbox(0, 6, 0, 90, 28, 22, 2); g.gray(.25); for (const x of [-30, 30]) for (const z of [-9, 9]) g.mat(M4.trs(new Float32Array(16), x, 4, z, 0, 0, Math.PI / 2)).cyl(0, -1, 0, 4, 2, 8).mat(null); });
    M.loco = mk(g => { g.gray(.85); g.cbox(0, 6, 0, 70, 30, 24, 3); g.gray(.25); g.box(25, 30, 0, 18, 10, 20); for (const x of [-20, 20]) for (const z of [-10, 10]) g.mat(M4.trs(new Float32Array(16), x, 4, z, 0, 0, Math.PI / 2)).cyl(0, -1, 0, 4.5, 2, 8).mat(null); });
    M.locoLight = mk(g => { g.gray(1, 1); g.box(35.5, 18, 0, .6, 6, 16, { faces: 'e' }); });
    M.billboard = mk(g => { g.gray(.35); g.box(0, 0, 0, 3, 50, 3); g.box(0, 48, 0, 82, 54, 4); });
    M.busstop = mk(g => { g.gray(.4); g.box(-26, 0, -8, 2, 34, 2); g.box(26, 0, -8, 2, 34, 2); g.gray(.9); g.box(0, 34, 0, 58, 2, 20); g.gray(.55); g.box(0, 8, -8, 50, .6, 2); });
    M.kiosk = mk(g => { g.gray(.85); g.cbox(0, 0, 0, 50, 36, 40, 2); g.gray(.3); g.box(0, 36, 2, 56, 3, 46); });
    M.bike = mk(g => { g.gray(.15); for (const z of [-9, 9]) g.mat(M4.trs(new Float32Array(16), 0, 7, z, 0, 0, Math.PI / 2)).cyl(0, -.6, 0, 7, 1.2, 12, { cap: false }).mat(null); g.gray(.6); g.box(0, 10, 0, 1.2, 1.2, 18); g.box(0, 13, -2, 1, 6, 1); g.box(0, 16, 7, 6, 1, 1); });
    M.disc = mk(g => { g.gray(1); g.cyl(0, 0, 0, 1, 1, 24); });
    M.ring = mk(g => { g.gray(1, 1); for (let i = 0; i < 32; i++) { const a0 = i / 32 * TAU, a1 = (i + 1) / 32 * TAU; const r0 = .86, r1 = 1; g.quad([Math.cos(a0) * r1, 0, Math.sin(a0) * r1], [Math.cos(a0) * r0, 0, Math.sin(a0) * r0], [Math.cos(a1) * r0, 0, Math.sin(a1) * r0], [Math.cos(a1) * r1, 0, Math.sin(a1) * r1], [0, 1, 0]); } });
    M.cube = mk(g => { g.gray(1); g.box(0, -.5, 0, 1, 1, 1); });
    M.cubeC = mk(g => { g.gray(1); g.cbox(0, -.5, 0, 1, 1, 1, .12); });
    M.sphere = mk(g => { g.gray(1); g.sphere(0, 0, 0, 1, 1, 1, 14, 10); });
    M.cyl = mk(g => { g.gray(1); g.cyl(0, 0, 0, 1, 1, 16, { bottom: true }); });
    M.glowDisc = mk(g => { for (let i = 0; i < 24; i++) { const a0 = i / 24 * TAU, a1 = (i + 1) / 24 * TAU; const c = [1, 1, 1, 0], o = [1, 1, 1, 1]; const i0 = g.vtx(0, 0, 0, 0, 1, 0, -1, -1, o), i1 = g.vtx(Math.cos(a0), 0, Math.sin(a0), 0, 1, 0, -1, -1, c), i2 = g.vtx(Math.cos(a1), 0, Math.sin(a1), 0, 1, 0, -1, -1, c); g.i.push(i0, i2, i1); } });
    M.beam = mk(g => { const seg = 20; for (let k = 0; k < seg; k++) { const a0 = k / seg * TAU, a1 = (k + 1) / seg * TAU; const top = [1, 1, 1, .5], bot = [1, 1, 1, 0]; const p0 = g.vtx(Math.cos(a0) * .25, 1, Math.sin(a0) * .25, 0, 1, 0, -1, -1, top), p1 = g.vtx(Math.cos(a1) * .25, 1, Math.sin(a1) * .25, 0, 1, 0, -1, -1, top), p2 = g.vtx(Math.cos(a1), 0, Math.sin(a1), 0, 1, 0, -1, -1, bot), p3 = g.vtx(Math.cos(a0), 0, Math.sin(a0), 0, 1, 0, -1, -1, bot); g.i.push(p0, p1, p2, p0, p2, p3); } });
    M.star = mk(g => { const n = 5, r1 = 1, r2 = .45, d = .25; const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } g.gray(1, .6); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; g.orientTri([0, 0, d], [a[0], a[1], 0], [b[0], b[1], 0], [0, 0, 1]); g.orientTri([0, 0, -d], [b[0], b[1], 0], [a[0], a[1], 0], [0, 0, -1]); } });
    // vehicles
    M.car = []; M.carGlow = mk(g => { g.color(1, .97, .85, 1); g.box(-6, 6, 21.6, 5, 3, .6, { faces: 's' }); g.box(6, 6, 21.6, 5, 3, .6, { faces: 's' }); });
    M.carTail = mk(g => { g.color(1, .25, .2, 1); g.box(-7, 7, -21.6, 5, 2.4, .6, { faces: 'n' }); g.box(7, 7, -21.6, 5, 2.4, .6, { faces: 'n' }); });
    const wheels = (g, z1, z2, w = 9.2) => { g.gray(.12); for (const z of [z1, z2]) for (const x of [-w, w]) g.mat(M4.trs(new Float32Array(16), x, 4, z, 0, 0, Math.PI / 2)).cyl(0, -1.8, 0, 4.2, 3.6, 10).mat(null); };
    M.car[0] = mk(g => { g.gray(1); g.cbox(0, 3, 0, 20, 9, 43, 2.5); g.cbox(0, 11.5, -3, 17, 7, 22, 2.5); g.gray(.15); g.box(0, 12.5, 8.2, 15.6, 5, .5, { faces: 's' }); g.box(0, 12.5, -14.2, 15.6, 5, .5, { faces: 'n' }); for (const s of [-1, 1]) g.box(s * 8.55, 12.5, -3, .4, 5, 18, { faces: s > 0 ? 'e' : 'w' }); wheels(g, -13, 13); });
    M.car[1] = mk(g => { g.gray(1); g.cbox(0, 3, 0, 20, 10, 38, 3); g.cbox(0, 12, -4, 18, 8, 26, 3); g.gray(.15); g.box(0, 13, 9.1, 16, 6, .5, { faces: 's' }); for (const s of [-1, 1]) g.box(s * 9.05, 13.5, -4, .4, 5, 22, { faces: s > 0 ? 'e' : 'w' }); wheels(g, -12, 12); });
    M.car[2] = mk(g => { g.gray(1); g.cbox(0, 3, -2, 22, 22, 46, 2); g.gray(.15); g.box(0, 15, 21.1, 18, 7, .5, { faces: 's' }); for (const s of [-1, 1]) g.box(s * 11.05, 16, 12, .4, 6, 12, { faces: s > 0 ? 'e' : 'w' }); wheels(g, -15, 14, 10); });
    M.taxiSign = mk(g => { g.color(1, .9, .5, 1); g.cbox(0, 18.5, -2, 8, 3, 4, .6); });
    M.siren = mk(g => { g.color(1, 1, 1, 1); g.cbox(0, 18.5, -3, 10, 2.4, 3.4, .6); });
    M.carShadow = M.glowDisc;
    for (const k in M) if (M[k] && M[k].g) this.G[k] = M[k].g;
    this.G.containerT = tone => { const g = new GB(); const src = M.container.g; g.merge(src); for (let i = 0; i < g.c.length; i += 4) { g.c[i] *= tone; g.c[i + 1] *= tone; g.c[i + 2] *= tone; } return g; };
  },
  car(type, x, z, ry, o = {}) {
    const M = this.M; const m = M4.trs(new Float32Array(16), x, o.y || 0, z, ry, o.rx || 0, o.rz || 0, o.s || 1);
    const tint = o.tint ?? .9; const anc = o.anchor; R3.draw(M.car[type % 3], m, { tint: Array.isArray(tint) ? [tint[0], tint[1], tint[2], 1] : [tint, tint, tint, 1], anchor: anc, bend: o.bend });
    if (o.taxi) R3.draw(M.taxiSign, m, { anchor: anc, emis: [.5, .4, .1] });
    if (o.police) R3.draw(M.siren, m, { anchor: anc, emis: Math.sin(performance.now() / 90) > 0 ? [.1, .3, 1] : [1, .1, .2] });
    if (o.lights !== false) { R3.draw(M.carGlow, m, { anchor: anc }); R3.draw(M.carTail, m, { anchor: anc }); }
    return m;
  }
};
